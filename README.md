# 🛡️ Конструктор Саркофагов — MVP v1.0

**Статус:** Production Release — MVP Complete  
**Принцип:** «Руль у пользователя»  
**Основная точка входа:** `index.html`

## 📋 Release Notes

### Security & Reliability Hardening (PR 5) — COMPLETE
- **Commit:** `10764a2`
- **Scope:** Strict import validation, XSS protection, LocalStorage error handling
- **Status:** ✅ ACCEPTED SCOPE
- **Details:** Added comprehensive JSON import validation, XSS escaping in SVG graph rendering, and graceful LocalStorage failure handling

### Smart Presets Library (PR 6) — COMPLETE
- **Commit:** `515d5f3`
- **Scope:** UX enhancement with categorized knowledge snippets
- **Status:** ✅ ACCEPTED SCOPE
- **Details:** Added "📚 Выбрать из базы" buttons for Philosophy/Architecture/CriticalNotes fields with preset modal and insertion logic

### Test Results
- **Automated Tests:** 57/57 passed ✅
- **Static Analysis:** Passed ✅
- **V3 Functionality Tests:** 8/8 passed ✅

---

## 🎉 MVP v1.0 Release Notes

**Release Date:** 2026-11-28  
**Version:** 1.0.0  
**Status:** ✅ COMPLETE

### What's New in MVP v1.0

The Sarcophagus Constructor Wizard is now fully implemented with all 4 PRs complete:

- **PR 1: Simplified Wizard Flow** — User-friendly interface with plain Russian language, clear progress indication, and intuitive navigation
- **PR 2: Validation and Error Handling** — Robust validation preventing invalid inputs, inline error messages, and graceful error handling
- **PR 3: Export and Download UX** — Premium export experience with smart file naming, preview modals, and improved copy/download UX
- **PR 4: Help and Onboarding** — First-time onboarding modal, contextual tooltips, help FAQ, and empty state guidance

### Test Results

- **Unit Tests:** 47/47 passed ✅
- **Static Analysis:** Passed ✅
- **V3 Functionality Tests:** 8/8 passed ✅

### Deferred Items for Phase 3

The following features are planned for future phases:

- **Revision Entity** — Full version history and revision tracking system
- **Knowledge Graph Enhancements** — Advanced relationship visualization and graph interactions
- **Knowledge OS Integration** — Deep integration with the Knowledge OS runtime
- **Advanced Export Formats** — Additional export formats beyond JSON and Markdown
- **Collaboration Features** — Multi-user support and shared workspaces

---

## Что это

Конструктор помогает структурировать знания о проекте и сформировать два переносимых документа:
- **SHORT CAPSULE** — краткий контекст для быстрого старта нового AI-сеанса.
- **FULL SARCOPHAGUS** — подробный документ с архитектурой, модулями, решениями, рисками и правилами продолжения.

Это не подключённый AI-агент: диагностический режим использует локальные эвристики и ключевые слова. Он предлагает стартовую гипотезу, а не анализирует проект автоматически и не обращается к внешней модели.

## Быстрый запуск

**Самый простой вариант:** открой `index.html` в современном браузере.

**Через локальный сервер (рекомендуется для Clipboard API):**
```bash
npm start
```
Открой `http://127.0.0.1:4173`.

Node.js 18+; внешние npm-зависимости не нужны.

## Версии

| Версия | Назначение |
|---|---|
| `docs-app/index.html` | Основная версия v2.4.0 (Production MVP) |
| `docs-app/universal-constructor.html` | Universal Constructor — Beta-эксперимент |
| `web/v3/index.html` | Knowledge OS v3.0 — Архивный runtime |
| `web/index.html` | Классическая v1.4 — сохранена для совместимости |

Корневая `index.html` содержит выбор версии. Исходная v1.4 не удалялась и не переписывалась.

## Что усилено в v2.2

- Исправлена связка диагностических рекомендаций с реальными ID модулей библиотеки `M01–M30`.
- Исправлена потеря шага при применении диагностического результата.
- Добавлена нормализация структуры черновика и совместимое чтение старого формата localStorage.
- Автосохранение теперь хранит версию схемы, время и текущий этап.
- Добавлены экспорт и импорт проекта в JSON с проверкой типа и лимита размера.
- Добавлено копирование SHORT/FULL; скачивание использует отложенное освобождение Blob URL.
- Добавлена пользовательская памятка AI вместо фиктивного текста `[Своя памятка]`.
- Экранирование пользовательского содержимого перед вставкой в HTML-шаблоны.
- Подключены изображения модулей из общего каталога без дублирования бинарных файлов.
- Адаптивность, клавиатурный фокус, статусы локального сохранения.
- Добавлены статические проверки и автоматические тесты без сторонних зависимостей.

## Что нового в MVP v1.0

### PR 1: Simplified Wizard Flow
- User-friendly interface with plain Russian language
- Clear progress indication with step names
- Intuitive navigation buttons
- Template-based quick start

### PR 2: Validation and Error Handling
- Robust validation preventing invalid inputs
- Inline error messages with actionable guidance
- Character limits and format validation
- Graceful error handling for exports

### PR 3: Export and Download UX
- Smart file naming with project metadata
- Preview modals before download
- Improved copy/download UX with toast notifications
- Visual polish with Export Center cards

### PR 4: Help and Onboarding
- First-time onboarding modal
- Contextual tooltips for complex terms
- Help button with comprehensive FAQ
- Empty state guidance for new users

## Данные и приватность

- Черновик хранится в `localStorage` браузера на текущем устройстве и в текущем профиле браузера.
- Сервер не нужен; при запуске через локальный сервер он только раздаёт статические файлы.
- Автоматической синхронизации между устройствами нет.
- JSON-экспорт — рекомендуемый способ резервного копирования и переноса проекта.
- Очистка данных сайта/браузера может удалить локальный черновик. Экспортируй JSON перед очисткой.

## Проверка

```bash
npm test
npm run check
```

Тесты проверяют синтаксис JS, состав и уникальность библиотеки модулей, диагностические ID, комплектность ассетов и ключевые элементы импорта/экспорта. Это статическая проверка, а не полноценный браузерный E2E-тест.

## Структура

- `docs-app/` — рекомендуемый интерфейс и логика v2.4.0 (MVP v1.0)
- `web/` — классическая версия v1.4
- `src/prompts/` — системные промпты
- `src/templates/` — шаблоны и библиотека модулей
- `src/examples/` — примеры саркофагов
- `docs/` — аудит, архитектура, контроль качества
- `scripts/` — локальный статический сервер и проверки
- `tests/` — тесты Node.js built-in test runner

## Важное различие двух режимов

- Браузерная версия создаёт документ по полям и библиотеке из 30 модулей.
- Системный промпт — отдельный сценарий интервью с AI и более подробными ветками A/B/C/D.
- Эти два сценария пока не имеют общего runtime-контракта: не предполагай, что выбор модуля в браузере автоматически выполняет все вопросы системного промпта.

## Ограничения

1. Диагност не является LLM и может ошибаться в классификации.
2. Содержимое пользовательских полей не проверяется на фактическую истинность.
3. Ссылки и статусы проекта пользователь должен подтверждать самостоятельно.
4. Импорт JSON заменяет текущий черновик только после подтверждения.
5. Не вводи секреты, пароли, приватные ключи и персональные данные в экспортируемые документы.

**Решение и ответственность всегда остаются у пользователя.**


### Фирменный стиль v2.2
Основной знак расположен в `web/assets/sarcophagus-logo.webp`; PNG-версия и favicon находятся рядом. В интерфейсе логотип используется в шапке приложения, на стартовой странице и как favicon. Контекстная помощь восстановлена из оригинальной версии v1.4.


## Production Hardening v2.4.0

The current hardened release validates imported JSON before replacing the draft, normalizes imported values against the known schema and module IDs, improves help-dialog keyboard accessibility, and labels Diagnostic mode honestly as a local keyword heuristic. See `docs/RELEASE_NOTES_v2.4.0.md` and `docs/PRODUCTION_HARDENING_REPORT_v2.4.0.md`.

**Data safety note:** drafts are stored in this browser profile using `localStorage`; they are not synced to another device and can be lost if browser site data is cleared. Export a JSON backup before major edits, browser cleanup, or moving to another computer.

## 💎 Поддержать проект
Проект развивается как open-source инструмент под лицензией MIT. Если Конструктор Саркофагов сэкономил вам время, вы можете:
- Следить за развитием проекта на GitHub
- Сообщать о багах и предлагать улучшения
- Поддерживать проект после публикации подтверждённых способов поддержки

Canonical Runtime: docs-app/index.html (Production MVP). Universal Constructor — Beta-эксперимент. Web v3 — Архивный runtime.

*Добровольное пожертвование. Услуги не оказываются.*
