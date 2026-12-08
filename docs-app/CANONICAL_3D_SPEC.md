# CANONICAL 3D SPEC — «ГЛУБИНА САРКОФАГА» (V5.2)

> **Гранитное положение.** Этот документ — каноническая спецификация визуального
> слоя V5.2. Любое изменение сцены, дверей, подсказок «Двери требований» или их
> связей должно соответствовать этому контракту. Изменения — только через
> обновление спецификации и регрессионный аудит `audit-v52.js`.

## 1. Архитектура

| Слой | Файл | Ответственность |
|---|---|---|
| Данные подсказок | `docs-app/hints.js` | Декларативный контракт `HINTS`, реестр `DOOR_REGISTRY`, `getHint()`, `validateHintsData()` |
| 3D-движок | `docs-app/scene3d.js` | `Scene3D.init(container, options)` — CSS 3D transforms, без внешних зависимостей |
| Клей UI | `docs-app/constructor-v2.js` | Состояние дверей, навигация по ветвям, popup-слой, видимость сцен |
| Стили | `docs-app/styles.css` | `.scene-*`, `.doors-hint-*`, состояния, fallback, responsive, reduced-motion |
| Разметка | `docs-app/index.html` | `#sceneConstruction`, `#sceneResult`, порядок `<script>` |

Классические скрипты (без `import`/`export`). Порядок загрузки:
`library-v2.js → hints.js → scene3d.js → readiness.js → constructor-v2.js`.

## 2. Двери (Doors)

- **4 двери** = 4 класса саркофагов = типы проектов A/B/C/D.
- `door-id`: `door-A`, `door-B`, `door-C`, `door-D` (реестры `DOOR_REGISTRY` в hints.js и `Scene3D.DOORS` в scene3d.js **обязаны совпадать** — проверяет `tests/hints.test.mjs`).
- **Construction Mode**: двери — `<button>`, клик = выбор ветви (`selectDoorType`): устанавливает `state.data.type`, сбрасывает `typeSpecific`, сохраняет черновик, переходит к этапу 1 (если был этап 0) или перерисовывает текущий этап.
- **Result Mode**: двери — `<div aria-hidden>`, контейнер `role="img"` + `aria-label`. Никаких интерактивных элементов внутри.
- **Состояния** (`available` / `requires-input` / `ready`) вычисляются `getDoorStates()` из `state.data`: выбранный тип + заполненные `name/status/philosophy/purpose` → `ready`; выбранный тип без них → `requires-input`; остальные → `available`.
- **Клавиатура**: двери — нативные `<button>` (Tab/Enter). Popup подсказки — `role="dialog"`, `aria-modal="false"`, `aria-live="polite"`, Tab доходит до кнопки «Подсветить дверь».

## 3. 3D-сцена

- CSS `transform-style: preserve-3d` + `perspective`. Никаких WebGL/Three.js.
- Композиция: центральный саркофаг (`.scene-core`), 3 окна этапов (`.scene-window`, глубины z = −160/−220), 4 двери дугой с разной глубиной.
- Параллакс: `mousemove` → `rotateX/rotateY` (±7°), lerp в `requestAnimationFrame`, idle-осцилляция ±5°.
- `prefers-reduced-motion: reduce` → статичная сцена без rAF.
- **Fallback**: если `CSS.supports('transform-style','preserve-3d')` ложь или `forceFlat: true` → `.scene-flat` (2D-ряд). Двери остаются функциональными кнопками.
- `ResizeObserver` пересчитывает геометрию; `destroy()` очищает rAF/слушатели.

## 4. Doors of Requirements (подсказки)

- **Триггеры**: фокус на поле с hint-данными (`focusin`-делегат на `#wizard`) ИЛИ клик по кнопке 🚪 (`.doors-hint-btn` в `.field-guide-title`).
- **Содержимое popup**: описание → «Максимальный результат» (2–5 примеров, только подтверждённые возможности) → `nextDoor` → кнопка «Подсветить дверь» → «Закрыть».
- **Не блокирует ввод**: popup — отдельный элемент, фокус остаётся в поле; `aria-modal="false"`.
- **Закрытие**: `Escape`, клик вне popup/поля, смена этапа (`renderStage`), повторный вызов по тому же полю (toggle).
- **nextDoor**: подсвечивает дверь в сцене (`highlightDoor`, пульс 2.4с). Подсветка — не навигация: тип проекта не меняется.
- `field` в `HINTS` ∈ `FIELD_META` keys ∪ `MODULE_LIBRARY` ids. `nextDoor` ∈ `DOOR_REGISTRY` ids или `null`.

## 5. Регрессия

- `tests/hints.test.mjs` — валидация данных (поля, двери, примеры, покрытие).
- `audit-v52.js` (вне репозитория, `%TEMP%\v3verify\`) — браузерный аудит: сцены, двери, popup, fallback, 480px, **экспорт SHORT/FULL/JSON идентичен baseline**.
- `npm test`, `npm run check` — обязательны перед коммитом.

## 6. Запрещено

- WebGL/Three.js/CDN для сцены.
- Изменение экспортируемого markdown/JSON (V5.1 карта и V5.2 сцена — read-only над `state.data`).
- `role="img"` на интерактивной сцене Construction.
- Автозакрытие popup при вводе текста (только Escape/внешний клик/смена этапа).
