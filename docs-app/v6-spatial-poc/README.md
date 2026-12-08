# V6.1 Spatial Shell — Knowledge OS (Data Binding & UX)

Изолированный визуальный прототип «Spatial Knowledge OS». **Read-only проекция
канонических данных** Sarcophagus Constructor — без записи, без сети, без AI.

## Запуск

Нужен любой статический сервер из корня репозитория (ES-модули + classic scripts):

```
python -m http.server 4173
# → http://127.0.0.1:4173/docs-app/v6-spatial-poc/index.html
```

## Источники данных (read-only)

| Источник | Файл | Что берётся |
|---|---|---|
| `DOOR_REGISTRY` | `docs-app/hints.js` | 4 двери (id, type, title, short) |
| `HINTS` / `HINT_BY_FIELD` | `docs-app/hints.js` | подсказки полей и модулей (description, examples, nextDoor) |
| `MODULE_LIBRARY` | `docs-app/library-v2.js` | 30 модулей, `meta.required_modules`, `meta.conditional_required`, `project_types` |

Загрузка — classic `<script src="../hints.js">` + `<script src="../library-v2.js">`,
мост в `window.__CANON` (inline, внутри sandbox). Адаптер — `src/data-adapter.js`.
Canonical Runtime **не импортируется и не инициализируется**.

## Связи (Relationship Integrity)

- **Модуль → Дверь**: ТОЛЬКО из явного `module.type[]` (буквы A–D) → `door.type`.
  79 связей `applies`, все трассируются к metadata. Синтетических связей нет.
- **Классы обязательности**: `required` (3: M01, M02, M15 — `module.required`/`meta.required_modules`),
  `conditional` (1: M06 — `meta.conditional_required`/`conditional_required_for`),
  `optional` (26). Визуально различаются: required — яркие сплошные рёбра,
  conditional — средние, optional — тусклые пунктирные.
- **Unassigned**: модули без явной связи попадают в группу UNASSIGNED
  (в текущих данных — 0; код и UI поддерживают случай появления).
- **Core** — визуальный навигационный якорь, НЕ каноническая сущность, без рёбер.

## UX

- **Прогрессивное раскрытие**: старт — Core + 4 двери. Клик по двери раскрывает
  её модули (scale-in анимация). «Показать все» / «Только двери» / «Сбросить вид».
- **Поиск**: по ID (`M06`), имени, описанию, полям, источникам, тексту подсказок.
  Выбор скрытого модуля раскрывает родительские двери и фокусирует камеру.
- **Sidebar**: фильтры all/door/module/required/conditional/optional (dim, не скрытие).
- **Детали узла**: реальные поля записи + класс обязательности с указанием
  источника метаданных; недоступные поля помечены `unavailable`.
- **SVG fallback**: тот же граф, клик/двойной клик, поиск, детали — функциональный паритет.
- **Панели**: drag за header (Pointer Events), стекло `blur(16px)`, золотая рамка,
  serif-заголовки, лёгкий 3D-tilt за мышью, параллакс фона.

## Read-only контракт

- Никаких записей в localStorage/IndexedDB/файлы/канонические источники
  (daily note и quick capture — только in-memory).
- Никаких сетевых запросов, AI-вызовов, внешних зависимостей.
- Three.js r160 + OrbitControls — vendored, не модифицированы.

## Структура

```
index.html          — shell + canonical script tags + import map
styles.css          — тема, панели, responsive, reduced-motion
src/main.js         — сцена, disclosure, поиск, SVG fallback, виджеты
src/data-adapter.js — read-only адаптер DOOR_REGISTRY/MODULE_LIBRARY/HINTS
src/graph-layout.js — детерминированный 3D-layout
vendor/             — three.module.js r160, OrbitControls.js (не трогать)
```
