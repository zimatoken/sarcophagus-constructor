# Unified Product UX Architecture Audit v1.0

**Scope:** Read-only repository audit of a proposed unified Constructor v2.4 / Knowledge OS v3.0 product in `docs-app`  
**Disposition:** Architecture findings and implementation plan only; no implementation authorized or performed  
**Decision status:** All new product and data-contract choices remain subject to owner approval

## 1. Executive summary

The proposal is directionally feasible as a single product experience, but the repository does not currently contain one unified project model or one shared import/export contract. The `docs-app/index.html` shell runs two separate experiences: Constructor v2.4 Wizard/Diagnost and a Knowledge OS v3.0 interface. They keep independent data in `localStorage`, under `sarcophagus_draft_v2` and `sarcophagus-knowledge-os`. The first stores an A/B/C/D project draft and Wizard position; the second stores a different project passport, selected module IDs, knowledge entries, and evidence. The interfaces are co-located, but their project identity, fields, persistence, and imports are not connected.

There is also a third and materially different runtime: `docs-app/universal-constructor.html` and its ES module use `src/universal-core/`, IndexedDB, a multi-project workspace, a canonical `sarcophagus.knowledge-core` schema, and a validated four-file ZIP import/export. This surface is linked from the docs-app sidebar. It is not the same data model as the localStorage Knowledge OS v3.0. The workspace also has `web/v3/`, which the task marks read-only; this audit did not change it.

Consequently, “Knowledge OS becomes primary, Quick Start opens Constructor, Advanced opens Knowledge OS, and import/export is shared” is a UX direction, not a drop-in architecture. Making it real requires an owner-approved compatibility boundary and a canonical project contract. Directly merging the current objects would either lose or invent semantics. The safest sequence is to preserve all three current persistence/export paths, first define reversible adapters and explicit data-loss reporting, then integrate navigation and modes only after compatibility has been demonstrated. Do not make migration implicit.

Critical current-state findings:

- The Wizard has **five numbered stages, 0 through 4**; its progress state is saved with the v2 draft. “5 stages” is numerically correct, but user-facing descriptions should not obscure the 0-based stage labels or equate them with Knowledge OS sections.
- Wizard templates and profile selection are Constructor state. Diagnost is a local keyword heuristic that proposes values/modules into that same Wizard state; it is not an AI or a separate project store.
- Knowledge OS has its own storage key and its own “History” page, but the page exposes created/updated timestamps and schema/version fields, not a revision timeline or recoverable revision records.
- Knowledge OS and Universal Constructor produce four-file ZIPs with the same four filenames, but their `KNOWLEDGE_CORE.json` payloads and Markdown contents are different. The v2 Wizard exports/imports a separate JSON draft format and does not create this ZIP. Matching filenames do not establish compatibility.
- The support panel is shared because it sits outside the Wizard and Knowledge OS mode sections. Its destinations include placeholders/test values; moving it to Settings would make a global action harder to find and would misrepresent unfinished payment routes as working.
- The current shell exposes nonfunctional “later” items for knowledge base, evidence, and history. Knowledge OS has its own working evidence and knowledge pages, but its sidebar is only visible inside that mode. The Universal Constructor has separate real evidence, relationships, decisions, quality, and portability views.
- An unsafe SVG rendering path in Knowledge OS inserts the project name into SVG markup without escaping. Its JSON importer checks only for top-level `project` and `meta` before replacing local data. These are concrete hardening items before any unified mode expands exposure to imported or stored data.

No tests were run. Existing test/build scripts and test files were inspected only. No application code, CSS, HTML, data, tests, configuration, or existing reports were modified.

## 2. Repository structure and application entry points

### 2.1 Observed entry points

| Entry point | Observed behavior | Role in this audit |
|---|---|---|
| Root `index.html` | Landing/version selection page; project README identifies it as the primary entry point. | Product landing page, not the Wizard runtime. |
| `docs-app/index.html` | Loads `styles.css`, `knowledge-os.css`, `library-v2.js`, `constructor-v2.js`, and `knowledge-os.js`; contains both v2 and KO views. | Main target shell for proposed unification. |
| `docs-app/universal-constructor.html` | Separate Universal Constructor SPA; loads its own CSS, bundled JSZip, and ES module `universal-constructor.js`. | Third, linked runtime; separate Universal Core implementation. |
| `web/index.html` and `web/constructor.js` | Legacy browser application surface. | Existing compatibility surface; no behavior changed. |
| `web/v3/index.html`, `web/v3/app.js`, `web/v3/styles.css` | Separate v3 reference/prototype surface. | Read-only per task; not modified. |

`README.md` names root `index.html` as the primary entry point and describes `docs-app` as the enhanced constructor UI, while release and integration reports describe Knowledge OS as integrated into docs-app. The existence of multiple runnable surfaces means “primary product interface” should be an explicit owner decision and release/entry-point documentation should be reconciled during implementation.

### 2.2 Relevant architecture boundaries

- **Constructor v2.4:** global-script Vanilla JS in `docs-app/constructor-v2.js`, using `MODULE_LIBRARY` from the protected `docs-app/library-v2.js`. Its in-memory `state.data` is the v2 project draft.
- **Knowledge OS v3.0:** global-script module with `KO`-prefixed functions in `docs-app/knowledge-os.js`; HTML and pages are embedded in the same `docs-app/index.html`, but the JavaScript owns a separate object and storage key.
- **Universal Constructor / Universal Core:** ES module UI in `docs-app/universal-constructor.js`; domain model/services in `src/universal-core/`; `IndexedDbWorkspace` stores multiple records and backups. It is independent of the localStorage v2 and KO stores.
- **Legacy/reference catalogs:** `docs-app/library-v2.js` is the protected v2 catalog; `web/library.js` and the KO catalog are additional observed module representations. No catalog equivalence or drift analysis is claimed here.
- **Templates:** `SARCOFAG_TEMPLATES` is embedded in `constructor-v2.js`; domain packs/examples and portable Markdown templates also exist under `src/`. These are different sources and should not be silently substituted for Wizard templates.

## 3. Current v2.4 and v3.0 architecture

### 3.1 Constructor v2.4

`constructor-v2.js` initializes one in-memory project object with `type`, name/version/date/status, philosophy, purpose, architecture, `typeSpecific`, optional fields, AI memo, and critical notes. Its profile/type values are A/B/C/D. Module booleans and content are represented as `module_Mxx` and `input_Mxx` keys in `typeSpecific` and are read against `MODULE_LIBRARY`.

The Wizard draft key is `sarcophagus_draft_v2`. Saved data is wrapped with schema version 2, `savedAt`, `currentStage`, and `data`. Loading accepts the prior unwrapped form and normalizes imported fields; the current Wizard stage is clamped to 0–4. The v2 JSON export envelope uses `app: "Sarcophagus Constructor"`, numeric `schemaVersion: 2`, `exportedAt`, and `data`. Import accepts schema 1 or 2 (or a raw project object), limits file size, validates the outer shape, normalizes, confirms replacement, then resets the Wizard position to stage 0.

Templates (`tax_shield`, `golden_investor`, `sos_universal`, `blank`) seed the same project state, including type and Mxx content. Templates are a quick-start mechanism, not a separate data store.

### 3.2 Knowledge OS v3.0 in docs-app

KO data is held under `sarcophagus-knowledge-os`. Its fresh object has `meta` (`schemaVersion: "1.0"`, `constructorVersion: "3.0.0"`, timestamps), a project passport (`name`, `version`, `type`, `status`, `mission`, `principles`, `currentState`, `architecture`, `techStack`, `nextSteps`), `modules` as IDs, `knowledge` entries, and `evidence` entries. The HTML pages are overview, passport, modules, knowledge, evidence, history, export, and settings.

The KO “History” screen currently displays schema/version and created/updated timestamps; no append-only history or revision restoration flow appears in the inspected implementation. Its JSON import accepts any parsed object with `project` and `meta`, assigns it to `KOdata`, persists it, and reloads. That is not equivalent to the v2 import validator or Universal Core validation.

### 3.3 Universal Constructor / Universal Core

This third surface stores multiple projects and recovery backups in IndexedDB. Its canonical object uses `formatId: "sarcophagus.knowledge-core"` and string schema version `1.0.0`, with project, records, evidence, relationships, actions, extensions, and recovery fields. It uses explicit validation and import preview, rejects duplicate IDs by default, and requires confirmation plus a backup for replacement. Its ZIP import validates the exact four root file names and canonical JSON.

This implementation is evidence that a shared, typed knowledge core exists in the repository as a separate architecture. It is not evidence that current v2/KO data has already been migrated to it or that doing so is lossless. Phase 1A documents and the decision package report explicitly leave architecture decisions proposed and unapproved.

## 4. Exact support block findings

### Location and behavior

The block is `section.support-section` in `docs-app/index.html`, after the v2 result and KO mode sections and before script imports. It therefore persists visually across Wizard, Diagnost, and KO views. The related presentation is in `docs-app/styles.css` selectors `.support-section`, `.support-inner`, `.support-header`, `.support-grid`, `.support-item`, `.si-icon`, `.si-text`, `.si-label`, `.si-hint`, `.support-legal`, and payment-specific `.support-item.{sbp,tinkoff,evm,tron,bitcoin,solana}`. A 640px media query changes the grid to two columns. A later Obsidian Gold override at `.support-section` applies `--og-border` and `--og-raised`.

The panel offers:

- SBP copy action, whose handler copies a fixed phone number.
- T-Bank link to a literal `YOUR_TINKOFF_LINK` placeholder; click tracking only writes to console.
- EVM, Tron, Bitcoin, and Solana copy actions. Their handlers reject the visible placeholder values (zero/repeating addresses) and show a “not configured” toast, so these are not usable payment destinations.
- Legal note and a placeholder email.

README also documents the destinations as available in the interface, but the implementation contains unresolved placeholders. The panel should be treated as partly nonfunctional until payment ownership and real destinations are verified.

### Option evaluation

**Recommendation: Option B, retain the support block in the shared shell and adapt it to Obsidian Gold after its links/values are verified.** Its shared placement is discoverable without introducing a new page or burying support in Settings; it is a cross-product action rather than a project setting. No visual redesign is recommended by this audit. Keep the existing restrained card treatment, spacing, responsive grid, and focus-visible rules; align remaining colors to tokens only in an approved visual phase. Clearly disable or remove placeholder destinations only after owner confirms actual support destinations.

Option A is less suitable: support is not project configuration, and a dedicated Settings destination does not exist in the v2 shell. A footer could work, but would reduce visibility and alter common shell layout. If the product owner prefers a quieter treatment, a shared footer is a UX decision for approval, not an assumption.

The proposed CSS should not be copied as supplied without review. A generic selector such as `.support` risks collision; `!important` or broad selectors risk overriding global controls. Use namespaced selectors and existing `--og-*` tokens. Verify mobile widths, long localized text, keyboard focus, link target behavior, text contrast, and non-color affordances. Current `.support-item` is a full-width flex control with hover state; interactive focus is inherited from global focus-visible rules. The bank link uses `rel="noopener noreferrer nofollow"` with a new tab.

## 5. Exact navigation findings

The primary docs-app sidebar is a mixture of route links, view-toggle buttons, and disabled-looking noninteractive `div`s. The shell has no URL router: `data-shell-click` buttons change views in place; KO has its own `data-ko-page` buttons and `KOgo()`; Universal Constructor is a full document link to `universal-constructor.html`. The Wizard itself switches stage content in place.

| Proposed item | Current implementation/action | Status and duplication | Recommended placement |
|---|---|---|---|
| Overview | KO `home` page is active and renders project completion, graph, quick note, recent entries; Universal Constructor dashboard lists projects. | Functional in two different stores; these are not the same overview. | Product-level Overview only after project scope/store is decided. |
| Projects | Universal Constructor dashboard manages multiple projects; v2/KO each currently hold a single current project/dataset. | Functional only in the separate Universal workspace; absent for v2/KO. | Primary workspace navigation once the canonical project registry is approved. |
| Current Project / Passport | v2 Wizard fields and KO `project` passport; Universal `project` view. | Similar purpose, incompatible fields and persistence. | Contextual current-project navigation; choose one authoritative model first. |
| Modules | Wizard stage 2 chooses profile-specific Mxx flags and inputs; KO `modules` page selects M01–M30 IDs; Universal domain classifications are not the same module feature. | Functional but semantically different; do not merge labels/IDs by appearance. | Under current project; retain legacy module meaning as its own section/adapter. |
| Knowledge | KO knowledge page adds typed text entries; Universal Knowledge page manages typed records with provenance/verification. | Functional in separate stores and schemas; no shared records. | Under current project after contract decision. |
| Evidence | KO evidence page adds claim/type/source/result; Universal evidence supports status/provenance and relationships. The outer shell “Evidence” entry is marked later and noninteractive. | Functional inside KO/Universal only; absent in v2 Wizard. | Project section in selected canonical runtime; expose current KO/Universal route rather than placeholder. |
| History | KO page displays metadata/timestamps; outer entry is a noninteractive “later” div. | Page exists, but revision history is not implemented. Universal recovery backups are not a user-facing event history. | Do not advertise as revision history; label metadata or defer until approved history model exists. |
| Settings | KO settings has local-storage explanation and destructive clear-project button. No top-level v2 settings route. Universal workspace contains import/export and storage behavior. | Partial and duplicated concerns. | Settings for app preferences/privacy; keep data operations in contextual Import & Export. |
| Import & Export | v2 header anchor `#importExport` exposes v2 JSON import/export; KO export page creates Markdown/JSON/ZIP and imports KO JSON; Universal portability page imports/exports canonical files and workspace backup. | Three implementations, not shared. | Project-level portability action with explicit detected format and preview; app-level backup can remain separate. |
| Knowledge Base | Outer shell marks it “later”; KO knowledge entries are current-project items, not a browsable cross-project knowledge base. Universal Knowledge is per project. | Proposed cross-project destination absent. | Do not expose until scope and data model exist. |
| Support | Shared shell support section, detailed above. | Exists, but destinations have placeholders. | Shared shell/footer action, not project navigation or Settings. |
| Diagnost | Button opens keyword heuristic surface within the Wizard state. | Functional; not a project mode with separate data. | Contextual Quick Start assist, with honest heuristic label. |
| Universal Constructor | Link opens a separate page with its own navigation and storage. | Functional as a distinct runtime; duplicate project/knowledge concepts. | Treat as a separate product surface until explicit integration plan; do not quietly relabel as Advanced. |

### Recommended hierarchy

1. **Primary product navigation:** Overview, Projects (when project registry is approved), Settings/help. Do not include unsupported “Knowledge Base” or “History” destinations.
2. **Current project navigation:** Passport, Legacy Modules, Knowledge, Evidence, Decisions/Actions only where the chosen runtime supports them. Hide or clearly mark capabilities that do not exist in the selected project/schema.
3. **Contextual actions:** Quick Start, Continue editing, Diagnost assistance, Import/Export, archive/restore. Keep import/export in a predictable project action area and show the active project identity.
4. **Shared shell:** support action and local-storage/privacy status.

Do not keep the two nested sidebars as peer navigation after a unified layout is approved. A single active-navigation model should define current page, project context, focus behavior, and browser-history behavior. The present view-switching is not URL-addressable, and `href="#wizard"` is only an anchor, not a route.

## 6. Wizard stages, profiles, templates, Diagnost, and draft

### Five numbered Wizard stages (actual order)

| Index | Current stage label | Content |
|---:|---|---|
| 0 | Project type | Choose A/B/C/D; open a starter template. |
| 1 | Required core | Project identity and required core fields. |
| 2 | Modules for selected type | Select/fill modules from the v2 module catalog for the selected profile. |
| 3 | Optional blocks | Enable/fill optional status, checklist, risks, changelog, and links. |
| 4 | Finalization | Review/finalization fields before generating SHORT and FULL documents. |

The code initializes `totalStages` to 5 and renders cases 0–4. Generation occurs from the final stage. Wizard position and project data are saved together in the v2 draft envelope. “5 stages” is accurate as a count; do not renumber or restructure stages without regression coverage and approval because saved `currentStage` values depend on them.

### Profiles and templates

Profiles are A/B/C/D, selected in stage 0 and used to filter module applicability and generate profile-specific material. Starter templates in `SARCOFAG_TEMPLATES` seed a type/profile, project values, and selected module content. The protected catalog contains 30 legacy IDs; neither IDs nor their meanings should be reassigned to KO kinds, Universal Core record kinds, or domain classifications.

### Diagnost

Diagnost is a separate view, not an independent project model. It classifies entered text using local keyword rules, displays a preliminary recommendation using text content, and on explicit apply writes candidate type/name/purpose/philosophy and module selections into the same `state.data`; it then returns to the Wizard. It does not call an LLM or establish facts. The mode switch changes visibility and active state but does not create a project identity or map to KO fields.

### Persistence and mode entry/exit

The v2 shell can switch among Wizard, Diagnost, and KO views. `currentMode` is runtime-only. The v2 `state` remains in memory and autosaves by Wizard events to its localStorage key; KO loads/persists separately to its own key. Leaving one mode does not serialize the other mode's data into a shared project. Browser reload retains each store separately, subject to localStorage availability. There is no verified conversion, project-ID link, or loss report between stores.

An integration must preserve active identity, draft payload, profile/type, Mxx flags/content, Wizard index, and KO payload independently until an explicit mapping has passed round-trip checks. A compatible design is a **single approved project/workspace service with a versioned canonical representation plus lossless legacy payloads/adapters**, where each view edits the same selected project through that service. If legacy payloads cannot be mapped losslessly, keep them as opaque attached data and disclose unsupported semantics. Do not let Quick Start and Advanced keep editable copies and “sync” opportunistically. The Universal Core service is a candidate boundary, not a pre-approved choice; its current schema does not directly represent all Wizard fields, template provenance, or Wizard progress.

Mode-switch UX should be contextual: label the current project, save/confirm pending edits as appropriate, retain selected profile and Wizard checkpoint, and restore focus to the invoking navigation control. Entry and exit should not reset Wizard position or overwrite KO data. New-project creation and project switching require explicit confirmation when a dirty draft would be displaced.

## 7. Import and export compatibility

| Surface | Current import/export behavior | Relationship |
|---|---|---|
| Constructor v2.4 | JSON draft envelope (`app`, numeric schema 2, timestamp, `data`); imports JSON/raw v1/v2 shape through validation/normalization. Exports generated SHORT/FULL as individual Markdown files. | No ZIP creation or KO/Universal conversion in this path. |
| Knowledge OS v3.0 | JSON export is raw KO data object; Markdown uses KO project/knowledge/evidence; four-file ZIP uses `SHORT_CAPSULE.md`, `FULL_SARCOPHAGUS.md`, `KNOWLEDGE_CORE.json`, `README.txt`. Import is JSON only and checks `project` plus `meta`. | Existing four-file ZIP is KO-specific. Same filenames as Universal format do not make JSON interchangeable. |
| Universal Constructor | Canonical `sarcophagus.knowledge-core` JSON and four-file ZIP with same root names; parser enforces exact entries and validates canonical JSON. Also exports/restores an IndexedDB workspace backup JSON. | A distinct, more strongly validated archive and separate workspace backup format. |

The four ZIP filenames are compatible at the **container-name level only**. They are not shown to have compatible canonical JSON payloads or Markdown semantics. KO uses a `meta`/`project`/`modules`/`knowledge`/`evidence` object; Universal Core expects `formatId`, `schemaVersion`, project, records, evidence, relationships, actions, extensions, and recovery. Therefore:

- Do not overwrite the established KO ZIP generation or change its payload while “sharing” a UI.
- Shared import/export UI can be a format-aware shell only after adding detection, validation, preview, warnings, and a reviewed adapter per format.
- Preserve the original archive and raw JSON as an immutable recovery source when converting. Show fields/records that cannot map; do not silently drop, invent verification/provenance, or conflate current history timestamps with revisions.
- Universal Core’s four-file export is a future target candidate, not proof the v2 or KO ZIP is already importable there.
- Existing Wizard JSON import replacing the current draft after confirmation, KO’s direct replacement import, and Universal Core’s preview-and-backup replacement have materially different safety behavior. A common UI must preserve or improve the relevant safeguards, not reduce all paths to the weakest importer.

## 8. Compatibility matrix

Compatibility refers to the proposed unified experience using the currently observed behavior; it does not imply a migration has been tested.

| Component | Current behavior | Proposed behavior | Compatibility | Risk |
|---|---|---|---|---|
| Constructor v2.4 | Single v2 draft Wizard, JSON import/export, generated Markdown. | Quick Start mode in unified product. | REQUIRES MANUAL REVIEW | High: no approved shared model/adapter; preserve v2 round trips. |
| Knowledge OS v3.0 | Separate KO pages and localStorage object. | Primary product / Advanced mode. | REQUIRES MANUAL REVIEW | High: data schema and navigation differ; no project identity bridge. |
| Wizard | Stages 0–4, saved stage and draft. | Five-stage Quick Start. | LOSSLESS only if unchanged or adapted with exact stage checkpoint | Medium: reordering/renumbering can resume at wrong content. |
| Diagnost | Local keyword suggestions applied into v2 state. | Quick Start assistance. | LOSSLESS if kept as an assist writing to the same v2 draft | Medium: mislabeling as AI/advanced analysis changes user expectations. |
| Profiles A/B/C/D | Profile selection and module filtering/generation in v2. | Keep profile in canonical project. | REQUIRES MANUAL REVIEW | High: KO/Universal schemas do not have equivalent profile semantics. |
| Legacy modules | M01–M30 in protected catalog with established meanings. | Share modules across modes. | LOSSLESS only when IDs/meanings and legacy payloads are preserved | High: KO’s duplicated catalog and Universal classifications are different concepts. |
| Templates | Embedded v2 template seeds. | Quick Start templates. | LOSSLESS if seed content and source IDs remain unchanged | Medium: template provenance and profile defaults could be lost on mapping. |
| Existing drafts | `sarcophagus_draft_v2` localStorage envelope with `data` and current stage. | Unified current project. | LOSSLESS if retained as raw v2 payload and stage preserved; conversion NOT ESTABLISHED | High: another store currently holds independent data. |
| Knowledge OS data | `sarcophagus-knowledge-os`; KO `meta`, project, modules, knowledge, evidence. | Advanced/shared project data. | LOSSLESS only as retained KO payload; semantic conversion REQUIRES MANUAL REVIEW | High: no v2 link, IDs, richer provenance, or shared record model. |
| ZIP export | KO produces four named files using KO payload; Universal produces same filenames using canonical Core payload. | One shared import/export. | REQUIRES MANUAL REVIEW | High: identical filenames conceal incompatible JSON contracts. |
| Navigation | Shell buttons/anchors, KO internal pages, separate Universal route; some “later” entries are inert. | One unified nav with projects/current project/settings. | REQUIRES MANUAL REVIEW | Medium/high: project registry and URL/focus behavior not common. |
| Support block | Shared in docs-app shell; some payment links/values are placeholders. | Settings/footer or retained Gold panel. | LOSSLESS if retained; destination readiness NOT ESTABLISHED | Medium: misleading placeholder endpoints and discoverability. |

## 9. Security and accessibility findings

### Security and untrusted content

1. **Knowledge OS SVG injection surface:** `KOrenderGraph()` constructs SVG strings and assigns `innerHTML`; the project name becomes an SVG `<text>` label without HTML/XML escaping. A malicious name loaded through KO JSON or localStorage can become markup. Render labels with `textContent`/DOM APIs, including SVG namespace APIs, and test hostile stored/imported names.
2. **KO import validation is shallow:** the importer only checks for truthy `project` and `meta`, then replaces `KOdata`. It does not validate nested field types, collection shapes/lengths, IDs, or schema compatibility. Later code assumes arrays and strings (`modules`, `knowledge`, `evidence`, project fields), creating crash and markup risk. Add versioned schema validation and a preview/replacement confirmation before accepting broader imports.
3. **KO text escaping is inconsistent by context:** knowledge/evidence list rendering uses `KOescapeHtml` for several fields, but kind values and graph labels are interpolated elsewhere. HTML escaping is not sufficient for SVG/XML or attribute contexts. Use DOM construction and safe text nodes, validate stored/imported values, and escape only when a string-template sink remains.
4. **Inline event handlers:** support actions use `onclick`, and the KO home action calls global `KOgo('project')`. They work in the current global-script architecture, but complicate CSP hardening and make behavior less auditable. Prefer registered listeners during an approved refactor; no new inline handlers should be added.
5. **Import/export trust boundaries differ:** Wizard validates and normalizes JSON and caps import size; KO only performs minimal shape checks; Universal Core has strict archive entry/path/size/format checks and previews imports. Unified UI should not make those paths appear equally validated unless they are.
6. **External support destination:** the target blank bank link includes the usual `noopener`/`noreferrer` protections; its URL is a placeholder. Do not expose it as a valid destination until verified.
7. **Persistence:** both localStorage applications accept locally persisted data as render input. Treat it as untrusted on every load; user-controlled text can survive an earlier import or manual storage edit.

### Accessibility and responsive behavior

- Docs-app shell buttons have `aria-pressed`; outer nav click code updates active state/`aria-current`, but KO page buttons do not expose `aria-current`/pressed state, and `KOgo()` changes only a CSS class. Add one consistent active-state announcement model.
- KO navigation is native button-based and therefore keyboard activatable, but there is no inspected focus movement or focus restoration on page changes. A single-page application should update the page heading/announcement and place focus predictably without trapping users.
- `#ko-quickNote` has no explicit associated `<label>` in the inspected markup; placeholder-only instruction is not an accessible name. Audit other fields for explicit labels and errors.
- The KO graph has `role="img"` and an accessible name, but does not convey individual node/edge details or provide an equivalent textual summary. Ensure graph content is supplemental to the records/evidence lists.
- `.ko-input`, `.ko-textarea`, and `.ko-select` set `outline: none` and rely on border color for `:focus`; the global focus-visible rules target general inputs/textareas/selects and may restore an outline depending on cascade order. Verify final cascade and visible focus in browser; do not claim conformance from source inspection alone.
- KO CSS collapses layout at 850px and uses a narrow mobile nav treatment. Shell CSS has additional breakpoints at 920px and 560px. A future single nav needs a tested mobile pattern, zoom/reflow, long labels, and keyboard access; avoid a horizontal overflow of nested navs.
- Obsidian Gold tokens exist in `styles.css` (`--og-bg`, `--og-surface`, `--og-raised`, `--og-border`, `--og-text`, `--og-muted`, `--og-gold`, `--og-focus`). KO styling still contains several direct color values. Visual unification should map them deliberately and measure contrast, not just replace the palette.
- Support cards are native buttons/anchor with visible text labels; they inherit global focus-visible outline. Payment state should be conveyed in text, not just hover/accent color.

## 10. Recommended unified architecture

Treat this as a **shared product shell with one selected project service**, not as two live project stores visually placed side by side.

1. Keep existing v2, KO, and Universal data handlers intact behind explicit format boundaries while owner decisions are pending.
2. Decide which runtime/data contract is canonical. The existing Universal Core can be evaluated, but it is not automatically canonical by virtue of being newer; verify that it can preserve all v2 fields, A/B/C/D, M01–M30 identities and content, KO types/evidence, template origin, and Wizard checkpoint, or define opaque legacy extensions.
3. Define adapters by source format. Each adapter must have a versioned input signature, deterministic output, a round-trip or explicit loss report, and fixtures from actual v2/KO data. Unknown fields remain recoverable as raw source data.
4. Separate **project content** from **editor workflow state**. Identity and content belong to the selected canonical project; the v2 Wizard stage/profile selection is workflow state that needs explicit persistence without changing the legacy draft contract until approved.
5. Provide one selected-project repository/service as the only writable source. Quick Start and Advanced become views over that same project. Each edit uses the service; no hidden two-way copy/sync.
6. Keep localStorage keys and formats available until the owner approves a migration plan, recovery policy, and rollback. If both old and new formats temporarily coexist, define write ownership and reconciliation rules before release.
7. Preserve independent KO and v2 exports as “legacy” compatibility exports until a shared format has passed validation. Show the format and project name before import, then preview conversion and field loss.
8. Preserve existing Universal workspace separately until a reviewed adapter/registry links its project IDs and backups to the shared project model.

## 11. Recommended Quick Start / Advanced integration

- **Quick Start:** retain the current five-step Wizard and template entry. Keep A/B/C/D selection and Mxx module selection semantics. Keep Diagnost as optional local heuristic assist that writes into the same current project draft only on explicit apply.
- **Advanced:** expose richer Knowledge OS capabilities for the same selected project only after adapter-backed shared service exists. “Advanced” must not mean the separate Universal Constructor unless owner chooses that route and resolves its IndexedDB project registry and schema.
- **Project continuity:** show a stable selected project identity in both modes. Switching mode saves pending in-memory edits, retains the v2 stage checkpoint and profile, and reopens the same project. It must not create or silently replace a second localStorage object.
- **Recovery:** before any first conversion, offer a downloadable/original-format backup, show conversion preview (counts and unmapped fields), require confirmation, and retain rollback evidence. No automatic destructive migration.
- **Capability parity:** if one view cannot edit a field or record type, show it read-only/retained and explain the boundary. Do not silently drop Advanced data when returning to Quick Start.
- **User intent:** mode labels should describe task scope and complexity; do not call the Wizard a new project if it is continuing the current draft. Preserve existing navigation actions until replacements have equivalent behavior and regression evidence.

## 12. Recommended support solution

Retain the shared support panel in the common product shell (Option B). Keep its Obsidian Gold card styling and responsive grid, using existing design tokens for future refinements. Verify each payment destination with the owner before advertising it as live; in the present code, the bank URL, cryptocurrency values, and email contain placeholders, while crypto handlers explicitly refuse to copy placeholder addresses. The SBP handler copies a configured number, which also needs owner confirmation. No support CSS changes are part of this audit.

## 13. Risks and unresolved owner questions

1. Which runtime is the approved product entry point: docs-app shell, Universal Constructor, or a future shell? How should root `index.html` and README describe it?
2. Which project contract is canonical, and is `src/universal-core/` the selected candidate? What v2/KO fields must remain first-class versus opaque extensions?
3. Should current single-project v2/KO stores become a multi-project registry? If yes, what are project ID generation, duplicate-name/ID, archive, and conflict rules?
4. How should A/B/C/D map into a universal project, and where are their legacy meanings preserved if a project is represented outside the v2 Wizard?
5. Are KO `modules` IDs semantically the same 30 legacy modules? The source lists the same ID range, but no authoritative diff/equivalence was established in this audit.
6. What is the exact mapping for KO knowledge kinds/evidence to Universal `records`/`evidence`/`relationships`? What provenance or verification must remain unknown instead of being invented?
7. Is Wizard stage/profile selection stored with the canonical project, in an editor-session record, or only in the retained legacy draft? How should stale parallel drafts be resolved?
8. Should all three importers remain available, and what format detection/preview/recovery UX is required? Which existing archive is the compatibility baseline?
9. Does “History” mean metadata timestamps, backup recovery points, or user-visible revision history? Revision history implementation is explicitly outside this roadmap absent separate approval.
10. Which support destinations are real and approved, and should an incomplete method be hidden, disabled, or shown with a “not configured” label?
11. Which accessibly named mobile navigation pattern and browser history behavior are desired for a single shell?
12. Does the existing `docs-app` worktree content represent the intended baseline? At audit time several application files and many reports/artifacts were already modified or untracked. This report does not infer authorship or overwrite them.

## 14. Dependency-aware implementation roadmap

No phase below is authorized to start solely by this report. “Tests” are recommendations for a future approved implementation; none were executed for this audit.

| Phase | Scope and prerequisites | Expected files / dependencies | Tests and data risks | Regression risks / acceptance criteria / owner gate |
|---|---|---|---|---|
| 0. Verified baseline | Record current runtime/storage/export behavior; capture fixture copies from v2, KO, and Universal formats without writing to live browser data. Confirm protected files and current dirty worktree. | Audit/fixture docs only; depends on owner confirming baseline browser profiles and whether sanitized fixtures may be retained. | Read-only format characterization; tests must run against isolated fixtures. No live storage mutation. | Acceptance: documented source contracts and expected outputs; no unexplained data loss; owner approves baseline and fixture policy. |
| 1. Data contract and preservation | Decide canonical project contract, project identity, profile/Mxx semantics, workflow checkpoint, extension/raw payload rules, export baseline, and import conflict strategy. | Proposed contract/decision docs; likely `src/universal-core/` only after explicit approval. Depends on Phase 0 and decision register. | Adapter unit tests, old→new→old round trips, unknown fields, malformed/oversized input, duplicate IDs, import preview. Isolated IndexedDB/localStorage fixtures only. | Acceptance: each supported source has a deterministic adapter or explicit unsupported/loss report; original exports remain readable; recovery/rollback verified. Owner approves schema/migration design before implementation. |
| 2. Navigation and product shell | Decide entry point, primary vs project nav, URLs/history, active states, keyboard focus, responsive menu, unavailable capabilities. Keep every existing action reachable. | `docs-app/index.html`, `docs-app/styles.css`, `docs-app/knowledge-os.css`, possibly root `index.html` and docs. Depends on Phase 1 decisions, but can prototype shell only when no data behavior changes. | DOM/navigation tests, keyboard-only/focus tests, mobile/reflow checks, route refresh/back behavior. No data writes. | Acceptance: no inert destination presented as functional; each old action has an equivalent destination; one current-project identity is visible. Owner approves information architecture before UI implementation. |
| 3. Quick Start / Advanced mode service integration | Route both modes through the selected project service; preserve Wizard stages/profile/templates/Diagnost behavior and KO data. | `docs-app/constructor-v2.js`, `docs-app/knowledge-os.js`, adapters/services; maybe `src/universal-core/`; depends on Phases 1–2. | Regression tests for five Wizard stages, profiles A–D, M01–M30 flags/content, templates, Diagnost apply, mode switching with dirty state, draft resume, KO CRUD, independent-project isolation. Use disposable fixtures. | Acceptance: no competing editable sources; stage/profile and opaque legacy payload survive mode switches and reload; no data migration starts until separately approved. Owner gate before persistence writes or automatic conversion. |
| 4. Security and accessibility hardening | Fix KO SVG/text sinks, strict import schemas, focus/active-state semantics, labels, error announcements, keyboard and responsive behavior. | `docs-app/knowledge-os.js`, `docs-app/index.html`, CSS; depends on defined render contract. | Hostile project names/kinds/text and malformed imports; keyboard/AT review; visible focus/contrast and zoom checks. Isolate hostile fixtures. | Acceptance: untrusted data cannot create executable DOM; import preview/validation errors are understandable; keyboard users can navigate modes/pages. Owner approves any behavior change to import/reset. |
| 5. Visual consistency | Align shell, KO components, Universal-linked entry states, and support block to Obsidian Gold tokens without removing function. | CSS/HTML for approved shell; depends on nav/mode decisions. | Visual regression at desktop/tablet/mobile, contrast, long text, focus visibility. | Acceptance: one coherent visual system while preserving affordances and all fields/actions. Owner approves final visual direction; verify real payment destinations before support release. |
| 6. Regression and acceptance | Full cross-runtime behavior, supported browsers, export compatibility, privacy and recovery rehearsal. | Tests/evidence docs; depends on Phases 1–5. | Existing unit/check scripts plus isolated browser acceptance; do not use live user data. Compare all 3 export formats and round trips. | Acceptance: v2 JSON and legacy KO ZIP remain supported, canonical ZIP validates, all supported imports preserve/report fields, no regressions. Owner accepts release checklist. |
| 7. Future shared portability | Add format-aware import/export UI and any Universal Core adapter only after explicit contract approval. Revision history and destructive migration are excluded unless separately approved. | `docs-app/universal-constructor.js`, `src/universal-core/portable.mjs`, `archive.mjs`, adapters and docs, only if chosen. | Exact four-file package checks, hostile ZIP/path/size/CRC cases, JSON schema versions, duplicate identity, backup/rollback, deterministic Markdown projection. | Acceptance: archives self-identify canonical schema; old formats remain importable/exportable per policy; conversion preview and recovery are available. Separate owner approval required for data migration, changing export semantics, deleting legacy stores, or implementing revision history. |

### Owner approval gates

- **Gate A — Architecture:** choose product entry point, canonical store/schema, project identity, and preservation boundary.
- **Gate B — Data contracts:** approve adapters, non-lossless field handling, backups, conflict/replacement rules, and legacy format support.
- **Gate C — Navigation/modes:** approve IA, label semantics, “History” scope, and whether Universal Constructor is Advanced or remains separate.
- **Gate D — Persistence:** approve any write to a new store, automatic conversion, or change to localStorage keys.
- **Gate E — Release:** approve support destinations and release regression evidence.
- **Separate explicit gate:** destructive migration, deletion of old data, or user-visible revision-history implementation.

## 15. Validation and test status

Recommendations were checked against the inspected source structure, HTML navigation, view-switching code, v2 draft/import/export handlers, KO persistence/import/export handlers, Universal Core portable/archive and IndexedDB implementation, module catalog reference, and existing architecture reports. Proposed unsupported routes are identified rather than presented as functional. No module IDs are recommended for reinterpretation. No current data format or ZIP behavior is changed by this report.

The repository defines `npm test` (`node --test tests/*.test.mjs`) and `npm run check` (`node scripts/check.mjs`); test files include project, Knowledge OS, Universal Core, Universal workspace, and v3 functionality coverage. **No tests or checks were run** because this task is a read-only audit and did not authorize execution or application changes. Prior reports in the tree are not treated as tests run during this audit.

## 16. Exact files inspected

### Runtime and entry points

- `README.md`
- `package.json`
- `index.html`
- `docs-app/index.html`
- `docs-app/constructor-v2.js`
- `docs-app/library-v2.js` (read-only)
- `docs-app/knowledge-os.js`
- `docs-app/styles.css`
- `docs-app/knowledge-os.css`
- `docs-app/universal-constructor.html`
- `docs-app/universal-constructor.js`
- `docs-app/universal-constructor.css`
- `docs-app/vendor/jszip-3.10.1/jszip.min.js` (present; runtime dependency reference inspected)
- `web/index.html`
- `web/constructor.js`
- `web/library.js`
- `web/v3/index.html` (read-only)
- `web/v3/app.js` (read-only)
- `web/v3/styles.css` (read-only)
- `src/universal-core/index.mjs`
- `src/universal-core/core.mjs`
- `src/universal-core/indexeddb-adapter.mjs`
- `src/universal-core/portable.mjs`
- `src/universal-core/archive.mjs`
- `src/templates/module-library.json`
- `scripts/serve.mjs`
- `scripts/check.mjs`

### Tests and architecture references

- `tests/project.test.mjs`
- `tests/knowledge-os.test.mjs`
- `tests/universal-core.test.mjs`
- `tests/universal-workspace.test.mjs`
- `tests/v3-functionality.test.mjs`
- `docs/PHASE_1A_ARCHITECTURE_DECISION_PACKAGE_REPORT_v1.0.md`
- `docs/UNIFIED_PHASE1_DECISION_REGISTER_v1.0.md`
- `docs/UNIFIED_ARCHITECTURE_REVIEW_v1.0.md`
- `docs/UNIFIED_UI_INTEGRATION_SPEC_v1.0.md`
- `docs/UNIFIED_IMPLEMENTATION_ROADMAP_v1.0.md`
- `docs/KNOWLEDGE_OS_IMPORT_EXPORT_FORMAT_v1.0.md`
- `docs/KNOWLEDGE_OS_INTEGRATION_REPORT_v1.0.md`
- `docs/UNIVERSAL_KNOWLEDGE_CORE_SPEC_v1.0.md`
- `docs/MODULE_NAMESPACE_AND_COMPATIBILITY_SPEC_v1.0.md`
- `docs/USER_GUIDE_v1.0.md`

Other project files were listed to establish structure and working-tree state; they were not all opened or audited. Existing modified/untracked files were preserved. In particular, no protected source was edited.

## 17. Change confirmation

This audit creates only this report and the proposed decision register named below. No application code, HTML, CSS, tests, package/configuration, existing data, protected files, or existing reports were changed. No test/check command was executed. No commit, push, deployment, migration, or working-tree cleanup was performed.
