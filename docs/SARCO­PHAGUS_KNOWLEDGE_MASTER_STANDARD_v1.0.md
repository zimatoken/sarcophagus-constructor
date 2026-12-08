# Sarcophagus Knowledge Master Standard v1.0

**Document type:** Canonical product vision and architecture standard
**Status:** ACTIVE — documentation standard; does not authorize implementation
**Scope:** Three independent Sarcophagus runtimes within one intellectual ecosystem
**Supersedes:** Nothing. This document consolidates and references existing approved decisions; it does not reinterpret them.

---

## 1. Approved Product Vision

> "We must not force people to learn how Sarcophagus works internally before they can use Sarcophagus. The system should progressively reveal its capabilities as the user grows. Beginners see a clear Constructor. Experienced users see Knowledge OS. Specialists see Universal Constructor. All three work within one intellectual ecosystem."

**Owner-approved core principle:** progressive disclosure of capability across three product paths, unified by one intellectual ecosystem — not by one codebase, one store, or one forced workflow.

Each runtime serves a distinct user maturity level:

| Runtime | Audience | Canonical entry |
|---|---|---|
| **Constructor** | Beginners | `docs-app/index.html` |
| **Knowledge OS** | Experienced users | `docs-app/knowledge-os.js` / `docs-app/knowledge-os.css` (module of docs-app) |
| **Universal Constructor** | Specialists | `docs-app/universal-constructor.html` |
| **web/v3** | Archived | `web/v3` — read-only archive, no implementation or migration |

The three runtimes are **independent surfaces** (UOD-01 Option C, approved). They share a product vision, visual language direction, and Smart Input requirement — they do **not** share writable storage, automatic synchronization, or forced data migration.

---

## 2. Approved Architectural Facts

The following decisions are **APPROVED BY PROJECT OWNER** and are preserved verbatim in intent. This standard does not modify them.

| ID | Decision | Status |
|---|---|---|
| UOD-01 | **Option C** — three independent runtimes preserved; no shared writable store, no automatic synchronization, no data migration, no format unification; `web/v3` remains read-only | APPROVED |
| UOD-02 | **Option B** — `sarcophagus.knowledge-core` v1.0.0 approved as target contract; backend deferred behind an adapter; IndexedDB not automatically product-wide authority | APPROVED |
| UOD-12 | **Option A** — metadata-only History with truthful label; no event log or recovery claims; Revision has separate approval gate | APPROVED |
| UOD-13 | **Option B** — Support placement in footer; each runtime may have its own footer; no placeholder destinations advertised as operational | APPROVED |
| P1-02–P1-05 | Ownership determined by project collection membership; PROJECT is root; HAS_* not mandatory; no cardinality enforcement; no ownership migration | APPROVED operating rule (UOD-07 remains PROPOSED) |
| P1-06 | Deletion policy: RESTRICT — semantic relationships not deleted automatically | APPROVED operating rule |
| P1-07 | Evidence lifecycle: Withdraw/Invalidate retained; no hard-delete | APPROVED operating rule |
| P1-08 | Action lifecycle: DONE retained; no hard-delete | APPROVED operating rule |
| P1-09 | UOD-14 secure IDs: existing secure UUIDv4 (`createId`, fail-closed) recorded as de-facto technical state; UOD-14 itself remains PROPOSED | Recorded, not approved |

**Preserved proposed registers:** `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` (UOD-03–UOD-11, UOD-14 remain PROPOSED — OWNER APPROVAL REQUIRED) and `docs/UNIFIED_PRODUCT_UX_DECISION_REGISTER_v1.0.md` (UX-01–UX-14 all PROPOSED). This standard does not close, reinterpret, or silently approve any PROPOSED item.

---

## 3. Unified Architecture

### 3.1 Runtime definitions

**A. Constructor — Beginner-first experience**
- Canonical runtime: `docs-app/index.html` (+ `docs-app/constructor-v2.js`, `docs-app/styles.css`)
- Product priorities: human-first onboarding; understandable language; contextual explanations; practical hints and examples; progress tree; guided creation; Smart Input Experience; progressive disclosure of advanced functionality.
- Wizard stages 0–4, A/B/C/D profile selection, and M01–M30 module meanings remain stable (UX-04 proposed; current behavior preserved).
- Diagnost remains an optional local keyword-based assist that writes only on explicit user apply (UX-05 proposed; current behavior preserved).

**B. Knowledge OS — Visual and functional reference**
- Independent runtime and architecture preserved.
- Product priorities: Obsidian Black / Gold visual direction; 3D knowledge visualization; nodes and vectors; visual relationships; knowledge navigation; advanced knowledge interaction.
- Knowledge OS is the **visual reference** for the unified product language.

**C. Universal Constructor — Advanced experience**
- Canonical runtime: `docs-app/universal-constructor.html` (+ `docs-app/universal-constructor.js`, `docs-app/universal-constructor.css`, `src/universal-core/`)
- Product priorities: advanced technical controls; flexible structures; direct configuration; maximum functionality for experienced users; consistent visual language with the other runtimes.

**D. Archived runtime**
- `web/v3` remains archived. No implementation, no migration, no changes.

### 3.2 Architectural guardrails (binding)

- UOD-01 Option C: three independent runtimes — **no forced runtime merger**.
- UOD-02 Option B: `sarcophagus.knowledge-core` v1.0.0 target contract, backend behind adapter.
- **No shared global storage** introduced by this standard.
- **No automatic data migration.**
- **No breaking changes** to existing functionality.
- Existing storage keys (`sarcophagus_draft_v2`, `sarcophagus-knowledge-os`, Universal Core IndexedDB workspace) preserved unchanged.
- No changes to Wizard, Diagnost, or Knowledge OS internals as part of this documentation task.
- No changes to `web/v3`.
- Where a decision is not approved, it is explicitly labeled `PROPOSED — OWNER APPROVAL REQUIRED`.

---

## 4. UX Principles

1. **Progressive disclosure** — beginners see a clear Constructor; experienced users see Knowledge OS; specialists see Universal Constructor. Capability reveals as the user grows.
2. **Human-first language** — no requirement to understand internal mechanics before use.
3. **Contextual explanation** — every relevant input offers a human-readable question, explanation of choices, and practical examples.
4. **Honest capability labels** — no placeholder presented as functional; unsupported destinations are not shown as live (UX-10 proposed).
5. **Preserve distinctive strengths** — Constructor keeps its progress tree and beginner guidance; Knowledge OS keeps its visual/3D reference role; Universal Constructor keeps its advanced technical character.
6. **Consistent feedback** — unified error and success messaging across runtimes.
7. **User control** — user-created values are distinguishable, manageable, and deletable; nothing is silently promoted to a system standard.

---

## 5. Smart Input Memory Requirements

### 5.1 Unified Smart Input Experience (product requirement)

Each relevant input across the three runtimes should support:

1. Human-readable question.
2. Suggested predefined values.
3. Explanation of available choices.
4. Free-form "Other" input.
5. Contextual suggestions.
6. Validation and understandable error messages.
7. Ability to correct or remove user-created values.

Phase 1 of the Constructor runtime already implements the FIELD_META registry pattern (field metadata: question, options, hints, examples) in `docs-app/constructor-v2.js` — this is the reference implementation direction, not a mandate to replicate internals.

### 5.2 Smart Input Memory — OWNER REQUIREMENT

Any custom value entered through "Other" must be saved locally for future reuse.

**Requirements:**

- Store user-created values locally.
- Offer previously entered values as suggestions.
- Allow deletion of individual custom values.
- Distinguish user-created values from system-provided values.
- Do **not** silently promote custom values to global system standards.
- Do **not** delete existing domain objects when removing a saved suggestion.
- Preserve existing runtime storage contracts.
- Avoid cross-runtime synchronization unless separately approved.

### 5.3 Proposed technical design — `PROPOSED — OWNER APPROVAL REQUIRED`

The following is a **proposed design**, not implemented functionality:

- **Association:** custom values are associated with their input field identifier and relevant context (e.g., project type, module, stage). Suggested key shape: `{ fieldId, context, value, createdAt }`.
- **Deduplication:** avoid duplicate entries per field+context; case/whitespace normalization proposed.
- **Persistence:** confirmed entries persist locally within the owning runtime's existing storage boundary (localStorage or runtime-appropriate store). No new shared global store.
- **Suggestion surfacing:** previously entered values appear as suggestions alongside system-provided options, visually distinguished as user-created.
- **Deletion:** explicit per-value deletion control; removes only the saved suggestion — never the domain object or field content it may have populated.
- **Graceful degradation:** unavailable or failed persistence must not block input; the Smart Input remains fully usable without memory.
- **No promotion:** custom values never become system defaults automatically; promotion to FIELD_META/system options requires separate owner approval.
- **No cross-runtime sync:** each runtime maintains its own memory space unless a future approved decision introduces synchronization.

---

## 6. Unified Design System

Common visual principles across all three runtimes:

- **Obsidian Black foundation** — dark base surfaces.
- **Gold accent** — Obsidian Gold accent color for primary actions and highlights.
- **Consistent typography** — shared type scale and hierarchy.
- **Consistent spacing** — shared spacing rhythm.
- **Consistent cards and dialogs** — unified card/dialog anatomy (Knowledge OS provides the visual reference).
- **Consistent icon language** — shared icon semantics (module icons already versioned via `ICON_ASSET_VERSION`).
- **Consistent interaction states** — hover, focus, active, disabled, loading.
- **Consistent error and success feedback** — unified notice/toast patterns.
- **Unified Smart Input presentation** — consistent rendering of questions, options, hints, and "Other" across runtimes.

**Preservation clause:** each runtime retains its distinctive strengths — Knowledge OS is the visual reference; Constructor retains progress tree and beginner guidance; Universal Constructor retains advanced technical character. Unification is of principles and components, not of identity.

---

## 7. Implementation Roadmap

Each phase requires **explicit implementation authorization** before any code changes. Documentation of a phase does not authorize it.

### Phase 1 — Knowledge Foundation
- **Objective:** Establish the canonical knowledge/field metadata foundation and Smart Input contract.
- **Scope:** FIELD_META registry pattern, Smart Input requirements, storage-contract preservation rules.
- **Expected result:** Documented, test-covered field metadata and Smart Input behavior in Constructor.
- **Dependencies:** None beyond this standard.
- **Acceptance criteria:** FIELD_META covers all guided fields; options/hints/examples render consistently; tests pass.
- **Authorization required:** Yes — per-phase owner approval.

### Phase 2 — Unified Design System
- **Objective:** Define shared tokens (color, typography, spacing, components) referencing Knowledge OS visual language.
- **Scope:** Design tokens, card/dialog anatomy, icon language, interaction states, feedback patterns.
- **Expected result:** Approved design-token specification applicable to all three runtimes.
- **Dependencies:** Phase 1 Smart Input presentation requirements.
- **Acceptance criteria:** Token spec approved; no runtime visual regressions.
- **Authorization required:** Yes.

### Phase 3 — Constructor Experience
- **Objective:** Complete beginner-first Constructor experience per product priorities.
- **Scope:** Onboarding, progress tree, guided creation, Smart Input rollout, progressive disclosure.
- **Expected result:** Constructor fully expresses the beginner path of the vision.
- **Dependencies:** Phases 1–2.
- **Acceptance criteria:** All Smart Input fields functional; onboarding verified; no Wizard/Diagnost regressions.
- **Authorization required:** Yes.

### Phase 4 — Knowledge OS Alignment
- **Objective:** Align Knowledge OS with unified design language while preserving its visual/functional reference role.
- **Scope:** Visual tokens, Smart Input presentation where applicable, navigation consistency.
- **Expected result:** Knowledge OS visually unified without architectural change.
- **Dependencies:** Phase 2.
- **Acceptance criteria:** Obsidian Black/Gold direction preserved; 3D visualization intact; no storage/schema changes.
- **Authorization required:** Yes.

### Phase 5 — Universal Constructor Alignment
- **Objective:** Align Universal Constructor visual language while preserving advanced technical character.
- **Scope:** Design tokens, dialog/form consistency, Smart Input where applicable.
- **Expected result:** Universal Constructor visually consistent, functionally unchanged.
- **Dependencies:** Phase 2.
- **Acceptance criteria:** No functional regression; advanced controls preserved.
- **Authorization required:** Yes.

### Phase 6 — Integration and Acceptance
- **Objective:** Cross-runtime acceptance of the unified ecosystem.
- **Scope:** Verification that three runtimes deliver one intellectual ecosystem per the vision; honest-link/navigation review.
- **Expected result:** Accepted unified product experience.
- **Dependencies:** Phases 1–5.
- **Acceptance criteria:** All acceptance criteria of prior phases met; no unresolved blockers; owner sign-off.
- **Authorization required:** Yes — final acceptance gate.

---

## 8. Owner Decisions

Recorded approvals relevant to this standard:

- **UOD-01 Option C** — three independent runtimes preserved.
- **UOD-02 Option B** — Core schema target, backend behind adapter.
- **UOD-12 Option A** — metadata-only History.
- **UOD-13 Option B** — footer support placement.
- **P1-02–P1-09** — ownership, deletion, evidence/action lifecycle, secure-ID operating rules.
- **Product vision** — progressive disclosure across three paths (this document, Section 1).
- **Smart Input Memory** — owner requirement as stated in Section 5.2.

---

## 9. Pending Owner Decisions

The following remain **PROPOSED — OWNER APPROVAL REQUIRED** and are **not** resolved by this standard:

- UOD-03–UOD-11, UOD-14 (project identity, legacy stores, module namespace, epistemic mapping, relationship ownership closure, import/export transition, security foundation, quality policy, navigation/mode labels, secure IDs).
- UX-01–UX-14 (shared shell, canonical service, IA, mode labels, support destinations, hardening gates).
- Smart Input Memory technical design (Section 5.3) — proposed, awaiting approval.
- Unified Design System token specification — to be proposed in Phase 2.
- Any cross-runtime synchronization of Smart Input Memory — explicitly not approved.

---

## 10. Implementation Status

| Area | Status |
|---|---|
| Three independent runtimes | Operational (UOD-01 C) |
| Constructor FIELD_META / Smart Input foundation | Implemented (Phase 1 commit `d2feea9`) |
| Smart Input Memory | **PROPOSED — not implemented** |
| Unified Design System | **PROPOSED — not implemented** |
| Knowledge OS visual reference | Operational |
| Universal Constructor | Operational (Beta) |
| web/v3 | Archived — unchanged |
| Cross-runtime integration | Not authorized, not implemented |
| Spatial Structure map (V5.1, Canonical Result Mode) | Implemented — PASS; owner-approved and documented |
| 3D Scene «Глубина Саркофага» + Doors of Requirements (V5.2, Canonical Visual Layer) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved and documented; scope limited to Canonical Runtime, Construction/Result Mode, docs-app; does not authorize V5.3 |
| Spatial Shell Native Integration (V6.2, Canonical Runtime) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; scope limited to Spatial Shell in Canonical Runtime; No regressions detected in executed verification scope; WebGL reload not verified. |
| Universal Constructor Visual Alignment (V6.2+) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; UI/CSS scoped override only; zero business logic changes |
| Product & AI Interaction Contract (V6.3.0) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; documentation only; defines AI Rails |
| AI Advisor in Spatial Shell (V6.4) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; deterministic local AI; Human Authority preserved |
| AI Advisor Polish — Zero Warnings (V6.4.1) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; 5 targeted fixes; zero technical debt in scope |
| Spatial Shell UI Hotfix (V6.4.2) | Implemented — PASS (as reported by Cursor FINAL REPORT); owner-approved; sticky dismiss for close buttons |

---

## 11. Verification Evidence

- Phase 1 implementation: commit `d2feea95dc99a52e2bfd3b836298b6c70485e546` — `feat(ux): add guided field options and help experience` (261 insertions, 6 deletions across `docs-app/constructor-v2.js`, `docs-app/styles.css`, `tests/project.test.mjs`).
- Test suite: 122/122 passing at time of Phase 1 commit.
- Static check: `npm run check` passing.
- Decision registers: `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md`, `docs/UNIFIED_PRODUCT_UX_DECISION_REGISTER_v1.0.md`.
- V5.1 — «Пространственная структура»: необязательная read-only SVG-карта внутри Canonical Result Mode. Файлы реализации: docs-app/index.html, docs-app/constructor-v2.js, docs-app/styles.css. npm test: 122/122 PASS; npm run check: PASS; browser verification, fixtures A/B/C/D, re-entry E, responsive 480px — PASS (без горизонтального переполнения); accessibility — PASS: role="img", содержательный aria-label, ноль интерактивных элементов SVG — по предоставленному Cursor FINAL REPORT; console errors: 0; экспортные функции не изменялись, карта отсутствует в экспортируемом содержимом; Git HEAD d2feea95dc99a52e2bfd3b836298b6c70485e546 до и после; git status 84 entries до и после; commit/push не выполнялись. Evidence: %TEMP%\\v3verify\\v51\\ — A-minimal.png, B-modules.png, C-partial.png, D-missing-required.png, E-reentry.png, F-narrow-480.png и audit-v51.js; evidence находится во временном каталоге %TEMP%, не включено в репозиторий и не гарантировано к долговременному хранению.
- V5.2 — «Глубина Саркофага» (Canonical Visual Layer): CSS-3D сцена поверх существующего Canonical Runtime (preserve-3d; sarcophagus core + 3 stage windows + 4 doors A–D). Construction Mode: двери — семантические <button>, клик выбирает ветвь. Result Mode: сцена read-only, двери не навигируют, role="img" с содержательным aria-label. Doors of Requirements: popup на focus поля или 🚪, non-blocking, Escape / outside-click закрывают, aria-live="polite", nextDoor подсвечивает дверь. Декларативные hints: 46 записей (все поля FIELD_META + 30 модулей), DOOR_REGISTRY = 4 двери (типы проектов A–D). 2D .scene-flat fallback; prefers-reduced-motion поддержан. Changed files (V5.2): docs-app/index.html, docs-app/constructor-v2.js, docs-app/styles.css. New files (V5.2): docs-app/scene3d.js, docs-app/hints.js, docs-app/CANONICAL_3D_SPEC.md, tests/hints.test.mjs. Verification results — as reported by Cursor FINAL REPORT: npm test: 132/132 PASS (включая 11 новых tests в tests/hints.test.mjs); npm run check: PASS; browser audit (audit-v52.js): 27/27 PASS; export regression: SHORT / FULL / JSON byte-identical к pre-change baseline; mode separation: Construction интерактивный, Result read-only; accessibility: интерактивный контейнер сцены НЕ role="img"; Result-сцена — role="img" + aria-label; Escape закрывает popup; Tab даёт доступ к дверям и «Подсветить дверь»; 2D fallback функционален; responsive 480px: без горизонтального переполнения; console errors: 0. Git preservation evidence — as reported by Cursor FINAL REPORT: Branch/HEAD: HEAD not explicitly recorded in Cursor FINAL REPORT; Git status count not explicitly recorded in Cursor FINAL REPORT; commit/push status not explicitly recorded in Cursor FINAL REPORT. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\\v3verify\\v52\\ — G-scene-construction.png, H-hint-popup.png, I-scene-result.png, F-narrow-480.png; audit script %TEMP%\\v3verify\\audit-v52.js; evidence находится во временном каталоге %TEMP%, не включено в репозиторий, не гарантировано к долговременному хранению и не доступно другим пользователям. Granite note: docs-app/CANONICAL_3D_SPEC.md создан в рамках V5.2 как контракт для будущих ветвей; интеграция спеки в Master Standard — предмет отдельного owner-approved прохода; в этой задаче Master Standard этой спекой не расширяется.
- V6.2 — Spatial Shell Native Integration (Canonical Runtime): интеграция V6.1 Spatial Shell в docs-app/index.html как основной Construction Mode; single touch point — initV52Scenes() dynamic import с fallback на legacy Scene3D; Result Mode и V5.1 SVG-карта сохранены; новые файлы docs-app/spatial/* (main.js, data-adapter.js, graph-layout.js, spatial.css, vendor three.module.js + OrbitControls.js). Verification — as reported by Cursor FINAL REPORT: npm test 132/132 PASS; npm run check PASS; Export HARD GATE fixtures A–D SHORT/FULL/JSON — all 12 SHA256 byte-identical к pre-change baseline; browser audit 20/20 PASS; zero console/page errors; isolation verified. No regressions detected in the executed verification scope; full-page WebGL reload NOT VERIFIED (headless swiftshader teardown artifact; proven by WEBGL_lose_context unblocking navigation); engine-level destroy/re-init verified instead. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\v3verify\v6-final\ (v62-01…v62-07); audit scripts %TEMP%\v3verify\v6-poc\audit-v62*.js; evidence находится во временном каталоге %TEMP%, не включено в репозиторий и не гарантировано к долговременному хранению.
- V6.2+ — Universal Constructor Visual Alignment: единая дизайн-система (Obsidian Black / Antique Gold / Frosted Glass) применена к Universal Constructor; scoped override layer (~130 строк) добавлен в docs-app/universal-constructor.css; HTML/JS не изменялись; бизнес-логика, данные, импорт/экспорт не затронуты. Verification — as reported by Cursor FINAL REPORT: npm test 132/132 PASS; npm run check PASS; browser audit 12/12 PASS (desktop/tablet/mobile 480px, 0 console errors); git status 115 entries identical before/after (zero new/removed); HEAD d2feea95dc99a52e2bfd3b836298b6c70485e546 unchanged. No regressions detected in the executed audit scope. Isolation — as reported: hints.js, library-v2.js, readiness.js, constructor-v2.js, spatial/* untouched. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\v3verify\v6-uc-align\ (uc-desktop/tablet/mobile-480/modal/form); audit script %TEMP%\v3verify\v6-poc\audit-uc.js; evidence находится во временном каталоге %TEMP%, не включено в репозиторий и не гарантировано к долговременному хранению.
- V6.3.0 — Product & AI Interaction Contract: создан docs/PRODUCT_INTERACTION_CONTRACT_v1.0.md (10,280 bytes). Определяет 4 класса источников (CANONICAL_REGISTRY, RUNTIME_PROJECT_DATA, APPROVED_CONTRACTS, VERIFICATION_EVIDENCE) и 6 статусов доказательств (APPROVED/VERIFIED/REPORTED/PROPOSED/NOT VERIFIED/NOT IMPLEMENTED). Фиксирует AI Rails: границы мутабельности, семантическая целостность (применимость ≠ владение), ответственность за валидацию. Verification — as reported by Cursor FINAL REPORT: documentation only; zero code changes; git status 115→116. Evidence location — as reported: evidence находится во временном каталоге %TEMP%, не включено в репозиторий, долговременно не гарантировано.
- V6.4 — AI Advisor in Spatial Shell: создан docs-app/spatial/ai-advisor.js — локальный детерминированный движок рекомендаций (без внешних LLM/network); изменены docs-app/spatial/main.js и spatial.css — только presentation-интеграция. Источники: MODULE_LIBRARY metadata, HINT_BY_FIELD, read-only state.data. Human Authority: ноль Apply-кнопок, нет toggleModule(), нет мутаций state. Verification — as reported by Cursor FINAL REPORT: npm test 132/132 PASS; npm run check PASS; Export 12/12 SHA256 byte-identical; Browser audit 12/12 PASS; zero external requests; zero console errors. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\v3verify\v6-ai\; evidence находится во временном каталоге %TEMP%, не включено в репозиторий, долговременно не гарантировано.
- V6.4.1 — AI Advisor Polish (Zero Warnings): исправлены 5 замечаний независимого аудита (F1–F5): удалены мёртвые импорты, покрытие fill-input для required-модулей, корректное восстановление emissive выбранного узла после flash, точные формулировки optional-tip и module-context. Verification — as reported by Cursor FINAL REPORT: npm test 132/132 PASS; npm run check PASS; Export 12/12 SHA256 byte-identical; Browser audit 13/13 PASS; zero external requests; zero console errors. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\v3verify\v6-ai-polish\; evidence находится во временном каталоге %TEMP%, не включено в репозиторий, долговременно не гарантировано.
- V6.4.2 — Spatial Shell Close-Button Hotfix: root cause — advisor.onSelection() безусловно снимал hidden у панели при каждом событии выбора, включая null; исправление — добавлен флаг dismissed в ai-advisor.js (close → true, reopen → false). Verification — as reported by Cursor FINAL REPORT: npm test 132/132 PASS; npm run check PASS; Export 12/12 SHA256 byte-identical; Browser audit 17/17 PASS (details X, advisor X, sticky dismiss); 0 external requests; 0 console errors. Evidence location — as reported by Cursor FINAL REPORT: screenshots %TEMP%\v3verify\v6-close-fix\; evidence находится во временном каталоге %TEMP%, не включено в репозиторий, долговременно не гарантировано.
- This document creates no new verification evidence; it consolidates existing approved decisions.

---

## 12. Blockers and Risks

- **PROPOSED backlog:** UOD-03–UOD-11, UOD-14 and UX-01–UX-14 remain unapproved; any work depending on them is blocked pending owner decisions.
- **Smart Input Memory:** proposed design only; implementation requires approval and per-runtime storage-contract review.
- **Design System unification:** risk of visual regression if tokens applied without per-runtime acceptance; mitigated by phase gates.
- **Runtime divergence:** three independent runtimes may drift in UX quality; the roadmap phases 3–5 address alignment sequentially.
- **No shared storage:** Smart Input Memory and any future shared features must respect UOD-01 C; cross-runtime sync is a separate future decision.
- **web/v3:** archived; any accidental modification is out of scope and prohibited.

---

*End of Sarcophagus Knowledge Master Standard v1.0. This document establishes vision and guardrails only. No implementation is authorized by its existence.*
