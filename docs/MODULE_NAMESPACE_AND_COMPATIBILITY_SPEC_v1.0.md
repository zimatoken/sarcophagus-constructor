# Module Namespace and Compatibility v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**  
**Inventory source:** `docs-app/library-v2.js` and `docs-app/knowledge-os.js`; IDs were compared directly. Same IDs do not establish same meaning.

## 1. Exact catalog comparison

The two catalogs contain the same ordered ID strings M01–M30. Only M01's names are textually equivalent apart from capitalization; semantic equivalence is still not proven by ID. The other 29 labels differ. All mappings therefore remain `REQUIRES_MANUAL_REVIEW`; no record is automatically cross-mapped. “Potential overlap” is a review clue, not an equivalence claim.

| Legacy ID | Legacy name | KO ID | Knowledge OS name | Meanings match? / evidence | Recommended namespace | Mapping status |
|---|---|---|---|---|---|---|
| M01 | Философия и Принципы | M01 | Философия и принципы | Text labels differ only by case; semantic proof absent | `legacy:M01`; new `ko-domain:v1/<slug>` | REQUIRES_MANUAL_REVIEW |
| M02 | Архитектура и Стек | M02 | Цели и метрики | No; labels differ | `legacy:M02`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M03 | Git Baseline & Доказательства | M03 | Архитектура системы | No; labels differ | `legacy:M03`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M04 | Матрица ролей (RBAC) и Безопасность | M04 | Технологический стек | No; labels differ | `legacy:M04`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M05 | Стандарт модуля / API-контракт | M05 | Данные и модели | No; labels differ | `legacy:M05`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M06 | База типовых багов и фиксов | M06 | Функциональность | No; labels differ | `legacy:M06`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M07 | Open Questions (Нерешённое) | M07 | Интерфейс и UX | No; labels differ | `legacy:M07`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M08 | Чек-лист проверки (20+ пунктов) | M08 | API и интеграции | No; labels differ | `legacy:M08`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M09 | Стандарты UI/UX и темы | M09 | Безопасность | No; labels differ | `legacy:M09`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M10 | Дорожная карта (PHASE/Волны) | M10 | Тестирование и QA | No; labels differ | `legacy:M10`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M11 | Безопасный деплой (GitHub Pages) | M11 | Развёртывание | Possible overlap; different stated scope | `legacy:M11`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M12 | Ключи localStorage / Данные | M12 | Эксплуатация | No proof; different labels | `legacy:M12`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M13 | Философия продукта (Девиз) | M13 | Команда и роли | No; labels differ | `legacy:M13`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M14 | Геймификация (XP, стрики, достижения) | M14 | Процессы и регламенты | No; labels differ | `legacy:M14`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M15 | Инструкция для AI при сбросе контекста | M15 | Документация | No proof; different scope | `legacy:M15`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M16 | Мостики между проектами (Deep Links) | M16 | Риски и угрозы | No; labels differ | `legacy:M16`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M17 | Follow-up и проверка исходов | M17 | Решения и ADR | No; labels differ | `legacy:M17`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M18 | Психологическая грамотность | M18 | История и версии | No; labels differ | `legacy:M18`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M19 | Геймификация как философия | M19 | Производительность | No; labels differ | `legacy:M19`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M20 | Модуль SOS / Экстренная помощь | M20 | Монетизация | No; labels differ | `legacy:M20`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M21 | Модуль «Пожилые» / «Дети» | M21 | Юридические аспекты | No; labels differ | `legacy:M21`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M22 | Финансовое ядро | M22 | Маркетинг | No; labels differ | `legacy:M22`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M23 | P2P-обмен и мессенджер | M23 | Поддержка пользователей | No; labels differ | `legacy:M23`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M24 | Локализация (RU/EN) | M24 | Аналитика | No; labels differ | `legacy:M24`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M25 | Стандарт данных для энциклопедий | M25 | Международализация | No; labels differ | `legacy:M25`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M26 | Монетизация и продвижение | M26 | Доступность | No; labels differ | `legacy:M26`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M27 | Метрики и KPI | M27 | Экосистема | No; possible topic overlap with KO M02 metrics, not same ID | `legacy:M27`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M28 | Honest Wording & Trust System | M28 | Обучение | No; labels differ | `legacy:M28`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M29 | Stress Test & Monte Carlo | M29 | Качество кода | No; labels differ | `legacy:M29`; new namespaced ID | REQUIRES_MANUAL_REVIEW |
| M30 | Протокол передачи контекста (расширенный) | M30 | Инновации | No; labels differ | `legacy:M30`; new namespaced ID | REQUIRES_MANUAL_REVIEW |

Potential cross-ID topic overlap worth owner review: legacy M09 / KO M07 (UI/UX); legacy M24 / KO M25 (localization/internationalization); legacy M26 / KO M20 (monetization); legacy M27 / KO M02 (metrics). These are not approved mappings. KO M11 also has deployment wording but a narrower/different legacy scope.

## 2. Namespace and compatibility rules

Keep legacy IDs and definitions unchanged in `library-v2.js`; qualify their future identity as `legacy:Mxx` in the canonical format. Preserve existing KO module identifiers as raw strings under a KO legacy namespace; semantics stay unmapped until individually reviewed. New domain modules use `ko-domain:v1/<stable-slug>` (or an approved domain URI), never bare Mxx. Canonical module references are namespaced strings, not entity UUIDs. Never map because IDs match, labels partially overlap, or current catalog order matches.

## 3. Compatibility matrix

| Existing/future source → target | Status | Concrete handling / limit |
|---|---|---|
| Wizard `sarcophagus_draft_v2` → canonical project | REQUIRES_MANUAL_REVIEW | Preserve complete raw payload under `extensions.legacy.v2`; semantic mapping of A/B/C/D, fields and modules is not established. No destructive write. |
| Wizard draft raw JSON → legacy archive extension | LOSSLESS (raw payload only) | Preserve original JSON value/bytes; this does not establish canonical semantics. |
| Knowledge OS stored JSON → canonical project | REQUIRES_MANUAL_REVIEW | Raw KO object can be retained in a legacy extension; field-by-field semantics, verification and links are absent. Never synthesize them. |
| KO nine known kind strings → canonical kind | LOSSLESS for kind value | Exact strings preserved; this says nothing about verification/provenance. Unknown kinds remain opaque/manual review. |
| KO evidence type labels → canonical evidence type | NOT YET ESTABLISHED | Current select has no stable explicit option values; preserve submitted text. |
| Existing templates → canonical knowledge | UNSUPPORTED as migration | Templates seed drafts; preserve template identifier/source, but do not treat seed content as reviewed knowledge. |
| Legacy module registry → namespaced modules | REQUIRES_MANUAL_REVIEW | Keep all 30 IDs and meanings unchanged; no automatic module mapping. |
| KO module list → namespaced modules | REQUIRES_MANUAL_REVIEW | Preserve raw identifiers/names; 29/30 labels differ from legacy by direct comparison. |
| Existing four-file ZIP `KNOWLEDGE_CORE.json` → current KO payload | LOSSLESS for JSON payload only | Prior ZIP format contains current data JSON; full canonical semantics not present. |
| Existing Markdown → canonical data | LOSSY | Markdown omits fields and cannot reconstruct data absent from JSON. |
| Existing ZIP → future canonical archive | REQUIRES_MANUAL_REVIEW | Validate/stage and preserve originals; version-specific mapping required. |
| Future canonical archive → same schema/version | LOSSLESS if validator passes | Preserve IDs, references, provenance, evidence and unknown fields. |
| Future canonical archive → unknown major schema | UNSUPPORTED | Reject apply; preserve file for owner recovery. |

No project-wide lossless semantic mapping has been demonstrated. Future importer must make these statuses visible in preview, preserve original data and support rollback before any apply.

