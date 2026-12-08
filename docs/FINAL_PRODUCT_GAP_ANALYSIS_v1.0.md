# Sarcophagus Constructor — Final Product Gap Analysis v1.0

**Phase:** 0 — repository and architecture audit only  
**Date:** 2026-11-25  
**Target:** `E:\sarcophagus-constructor\docs-app`  
**Audit result:** Product is a working legacy document constructor plus a separate, partially integrated Knowledge OS. It is not yet a universal knowledge system or production-complete against the requested definition of done.

No application, test, package, configuration, or existing report file was modified during this audit. This gap analysis is the only file created in Phase 0. No migration or revision implementation was started.

## 1. Repository state and audit method

- Branch: `master`
- HEAD: `21f643ea642f1c4131c20d8bd6694a03c5b173ab`
- The working tree contained modified and untracked files before this audit, including `docs-app/constructor-v2.js`, `docs-app/index.html`, `docs-app/styles.css`, `scripts/check.mjs`, `tests/project.test.mjs`, `docs-app/knowledge-os.js`, `docs-app/knowledge-os.css`, `docs-app/vendor/`, `web/v3/`, and prior reports. They were left in place.
- No `AGENTS.md` was found.
- The visual-reference directory exists separately at `E:\Sarcophagus_Constructor_v3.0_Obsidian_Gold`. It was not treated as the application workspace or as proof that any reference schema or prototype is integrated into `docs-app`.
- Inspected the primary runtime, module catalogs, templates, local storage/import/export paths, tests, checks, project docs and the prior Phase 2B.3 browser report. The current audit independently reran the repository's Node test and static-check commands.

## 2. Current architecture

`docs-app/index.html` loads the vendored JSZip bundle, `library-v2.js`, `constructor-v2.js`, and `knowledge-os.js`. The Wizard and Diagnost share the legacy runtime. Knowledge OS is a third mode with its own `KO` functions, `.ko-` classes, markup and storage key.

The two data stores are separate:

- Legacy Wizard: `sarcophagus_draft_v2`, with a schema-version-2 draft envelope and project data (`docs-app/constructor-v2.js:1,607-640`).
- Knowledge OS: `sarcophagus-knowledge-os`, with `meta`, `project`, `modules`, `knowledge`, and `evidence` properties (`docs-app/knowledge-os.js:7,46-69`).

There is no shared runtime domain model or adapter between them. Knowledge OS does not read/write the Wizard's internal `state`; the two stores do not currently form one project source of truth. The browser mode wiring itself was fixed and verified in Phase 2B.3; the earlier failed owner-acceptance report predates that fix.

The project also contains `src/templates/` prompt, Markdown template, example and module-catalog files. These are not imported by the running `docs-app` runtime. `docs-app/library-v2.js` is the actual Wizard module catalog.

## 3. Implementation inventory

Statuses use the requested vocabulary. “Verified” below means supported by the current automated run and/or the cited recent browser evidence; it does not mean every end-to-end scenario in the master prompt has passed.

| Capability | Status | Concrete evidence and limit |
|---|---|---|
| Legacy Wizard profiles and staged flow | **IMPLEMENTED_AND_VERIFIED** | `constructor-v2.js` defines five stages, A/B/C/D project types, profile-filtered module rendering and stage validation (`:4-36,643-799,956-1001`). Automated tests pass; the Phase 2B.3 browser report verifies a Wizard round trip and preserved stage/module selection. Full per-profile manual acceptance is still required. |
| Legacy module registry | **IMPLEMENTED_AND_VERIFIED** | `library-v2.js` contains 30 unique IDs and four project profiles; `src/templates/module-library.json` has the same 30 IDs in the same order. Existing tests verify count, uniqueness and type coverage. The library itself was not changed in this audit. |
| Required/optional and conditional module behavior | **IMPLEMENTED_BUT_UNVERIFIED** | Registry defines required modules and conditional rules (`library-v2.js:8-18`); Wizard filters and renders modules by profile (`constructor-v2.js:781-839`). The current suite has static and function-level checks but does not exercise every profile/rule combination in a browser. |
| Legacy templates | **IMPLEMENTED_BUT_UNVERIFIED** | Four runtime templates exist: `tax_shield`, `golden_investor`, `sos_universal`, and `blank` (`constructor-v2.js:40-102`). Template-by-template fact provenance and clean-blank behavior are not acceptance-tested. |
| Legacy draft autosave, restore and JSON import/export | **IMPLEMENTED_AND_VERIFIED** | `saveDraft`, `loadDraft`, `normalizeProjectData`, and `validateImportedProject` (`constructor-v2.js:542-640,1148-1178`). Tests cover supported envelopes, unknown JSON field retention, bounded known text, restore, and generation. This is legacy JSON behavior, not Knowledge OS archive import. |
| Diagnost | **IMPLEMENTED_AND_VERIFIED** | `analyzeDiagnost` is a local keyword heuristic (`constructor-v2.js:482+`); tests explicitly verify it is not represented as AI. The Phase 2B.3 browser report verifies a Diagnost round trip with result retention. It is not an evidence or contradiction engine. |
| Knowledge OS navigation and basic persistence | **IMPLEMENTED_AND_VERIFIED** | Local JSZip and three modes load from `index.html`; `KOinit` has an initialization guard and `KOloadData`/`KOpersist` use the isolated key (`knowledge-os.js:7,75-92,496-507`). Phase 2B.3 reports mode-switch, storage-isolation and persistence browser passes. Persistence remains unvalidated localStorage JSON with no recovery workflow for corrupt data or quota failure. |
| Knowledge OS project, knowledge and evidence capture | **PARTIALLY_IMPLEMENTED** | Project fields, append-only knowledge records and evidence records exist (`knowledge-os.js:46-69,147-195`). Records have basic IDs/timestamps, but no complete lifecycle, edit/delete, status/verification contract, author/origin, confidence, or explicit evidence-to-knowledge links. |
| Epistemic types | **PARTIALLY_IMPLEMENTED** | Nine labels are represented in the UI and graph colors (`knowledge-os.js:261-280`, `index.html` Knowledge form). The value is an unchecked `kind` string; there is no schema validation or lifecycle that prevents an unverified claim from being presented as a fact. |
| Knowledge OS graph | **PARTIALLY_IMPLEMENTED** | `KOrenderGraph` builds an empty state and SVG from current records (`knowledge-os.js:219-370`). It groups records by type, renders at most three item nodes per type, and draws inferred project/type/item and project/evidence edges. There is no persisted relationship model, node/edge detail, filtering, orphan detection, contradiction view or navigation to source records. |
| Completion indicator | **PARTIALLY_IMPLEMENTED** | `KOrefreshUI` reports the proportion of eight project text fields that are nonempty (`knowledge-os.js:375-385`). It is not a knowledge quality, correctness, evidence or readiness score, and the UI does not explain that distinction or expose a rule breakdown. |
| Knowledge OS Markdown and ZIP export | **IMPLEMENTED_AND_VERIFIED** | `KOgenerateMarkdown` and the four ZIP entries are in `knowledge-os.js:419-474,586-618`; JSZip 3.10.1 is local. Phase 2B.3 verified a real downloaded archive, four names and parseable JSON in a temporary browser context. The JSON is the raw current object without a schema validation pass; README is a one-line generic notice, not a recovery guide. SHORT/FULL omit several mission-critical structures because those structures are not modeled. |
| Knowledge OS import | **PARTIALLY_IMPLEMENTED** | UI accepts a JSON file; handler parses it, checks only truthy `project`/`meta`, assigns it to `KOdata`, writes over the current key and reloads (`knowledge-os.js:633-656`). There is no schema validation, size limit, preview, duplicate/conflict report, backup, merge, unknown-field warning or rollback. No ZIP import exists. |
| Module registry for Knowledge OS | **PARTIALLY_IMPLEMENTED** | `KO_MODULES` separately lists 30 IDs (`knowledge-os.js:12-44`). IDs match the legacy catalog, but a normalized comparison found **29 of 30 names differ**. For example, KO M02 is “Цели и метрики” while legacy M02 is “Архитектура и Стек”; KO M03 is “Архитектура системы” while legacy M03 is “Git Baseline & Доказательства”. The two catalogs therefore assign different meanings to shared IDs. Do not resolve this by blindly swapping in `library-v2.js`; a reviewed catalog contract and compatibility mapping are needed. |
| Universal knowledge core and domain independence | **NOT_IMPLEMENTED** | Current stores remain mode-specific; there is no shared schema, entity/relationship contract, validation boundary, migration/adapter, or verified non-A/B/C/D domain scenario in the primary runtime. A `UNIVERSAL` option in the Knowledge OS project selector is not proof of universal representational or runtime extensibility. |
| Provenance, evidence links and verification state | **NOT_IMPLEMENTED** | Evidence has free-text `claim/type/source/result` but no `knowledgeId` link or verification authority/state (`knowledge-os.js:180-195`). Knowledge records do not record who asserted them or whether a human or external source verified them. |
| Explicit relationship engine | **NOT_IMPLEMENTED** | No relationship entity or relationship editor exists in the Knowledge OS model. Current graph edges are generated grouping/containment, not user-authored project relationships. |
| Quality/consistency engine | **NOT_IMPLEMENTED** | No rules detect unsupported facts, contradictions, orphan evidence, missing dependencies or unresolved critical questions. The eight-field completion percentage is a separate UI calculation, not a quality engine. |
| Revision/history | **BLOCKED_BY_ARCHITECTURAL_DECISION** | Knowledge OS records only `createdAt`/`updatedAt` metadata (`knowledge-os.js:49-53`); the History page displays those timestamps. The prior architecture documents explicitly defer Revision semantics. Per owner instruction, propose snapshots/events, retention and rollback semantics first; do not implement history until approved. |
| Security for imported/rendered data | **PARTIALLY_IMPLEMENTED** | `KOescapeHtml` is used for selected text fields, but project and knowledge-kind labels are interpolated into SVG/HTML built with `innerHTML` (`knowledge-os.js:110-114,219-220,237-243,350-367,393-399`). Imported JSON is untrusted and minimally checked. This is a source-level injection risk; a dedicated isolated-browser XSS test has not been run. |
| Offline and storage reliability | **PARTIALLY_IMPLEMENTED** | UI assets and JSZip are local; both modes use browser localStorage. Wizard catches save errors and displays a status, but Knowledge OS persistence writes without a try/catch (`knowledge-os.js:88-92`). Corrupt Knowledge OS JSON falls back to a fresh model (`:75-85`); the original bad value is not backed up or offered for recovery before subsequent writes. |
| AI handover and portability | **PARTIALLY_IMPLEMENTED** | Wizard produces SHORT/FULL Markdown and an AI memo (`constructor-v2.js:1003-1063`); Knowledge OS produces separate Markdown. No single shared source generates both, and no independent reconstruction test verifies verified facts, assumptions, unknowns, decisions, relationships, provenance and recovery instructions. |
| Accessibility/responsive product quality | **IMPLEMENTED_BUT_UNVERIFIED** | Responsive styles and a tested accessible Wizard help dialog exist (`styles.css`, `tests/project.test.mjs`). There is no complete accessibility/browser matrix for all three modes, graph semantics, statuses, error states or keyboard flows. |

No capability is marked **DEPRECATED_WITH_OWNER_APPROVAL** because no such approval was found in the current workspace evidence.

## 4. Current verification evidence

This audit ran:

- `npm.cmd test` — **PASS**, 26 Node test-runner tests, 26 passed, 0 failed. Seven are Knowledge OS unit/harness tests; existing project tests and a V3 test-file entry account for the rest. The V3 file also prints eight internal source-structure assertions; those are not eight additional Node test-runner tests.
- `npm.cmd run check` — **PASS**, four JavaScript files parsed, 30 unique modules, v2 icon path validated.
- Read-only registry comparison — **PASS for IDs/count**: 30 unique IDs in runtime and source JSON, identical ordered ID lists; **FAIL for shared meaning**: 29/30 KO display names differ from the legacy registry after case normalization.
- Recent browser evidence is in `docs-app/KNOWLEDGE_OS_PHASE_2B3_FIX_REPORT_v1.0.md`: temporary-context mode switching, storage separation, persistence, graph, real local JSZip ZIP download, five switching cycles and missing-local-library handling are recorded as passing. The earlier `OWNER_BROWSER_ACCEPTANCE_REPORT_v1.0.md` records the defect before the Phase 2B.3 fix. Browser tests were not rerun as part of Phase 0.

These checks do not prove universal domain extensibility, secure import, data recovery after corruption/quota failure, safe ZIP import, or independent AI reconstruction.

## 5. Missing capabilities and principal risks

### Data integrity and recovery

1. Knowledge OS falls back to a fresh object after a parse failure. A later save can replace the corrupt value without an export/restore choice.
2. Knowledge OS import replaces the full stored object after only a shallow check. A malformed but truthy `project`/`meta` shape can break rendering or overwrite the current project.
3. Knowledge OS saves are not guarded against unavailable storage/quota failures, unlike the Wizard's `saveDraft` path.
4. There is no stable cross-store project identity, adapter or documented compatibility contract. `schemaVersion` formats also differ: Wizard JSON uses numeric schema 2, while Knowledge OS metadata stores string `"1.0"`.
5. Knowledge OS and legacy catalogs reuse the same M01–M30 IDs for different module meanings. This risks semantic corruption if records or exports are mapped by ID.

### Epistemic integrity and security

1. Nine UI choices do not by themselves establish a validated epistemic model. There is no separate verification state, author/provenance, confidence contract or evidence link.
2. The current graph cannot represent contradiction or evidence support; its aggregate edges must not be interpreted as verified relationships.
3. Dynamic SVG/HTML interpolation and permissive KO import create a potential stored markup/script injection path. Audit with an inert, isolated browser fixture before any implementation claim.
4. No model validation or field-size policy protects Knowledge OS persistence/export from malformed or oversized input.

### Portability and product completeness

1. The four-file archive is real, but import is JSON-only and non-previewing. There is no safe archive round-trip, duplicate handling, compatibility report or rollback.
2. FULL and SHORT are separate mode-specific renderers, not complementary views of a single validated universal core. They omit relationships, provenance, decision rationale, history and recovery because these are not modeled.
3. No explainable quality engine, adaptive knowledge-gap engine, conflict handling, search/filter workflow or domain extension contract exists.
4. No Revision model is implemented. This is intentionally gated on a formal owner-approved decision, not an invitation to add a superficial history screen.

## 6. Decisions required before design is frozen

1. **Canonical model ownership:** whether the future universal core becomes the only source of truth with a compatibility adapter, or whether the two stores remain separate with explicit export mapping. Recommendation: decide on an additive adapter and preserve both existing stores until verified round-trip migration is approved.
2. **Module IDs and registry meaning:** whether KO modules are actually knowledge domains or the legacy M01–M30 registry. The current shared IDs and 29 name mismatches are ambiguous. Define a namespace/ID mapping; do not silently rename or reinterpret records.
3. **Knowledge/evidence contract:** define status vs epistemic kind, provenance origin, human verification, evidence support/challenge links, deletion/invalidation behavior, and stable-ID ownership.
4. **Relationship semantics:** define allowed endpoint types and relationship types before building graph features; only stored relationships should create domain edges.
5. **Quality indicator:** approve an explicit, explainable completeness/readiness model and keep it separate from truth/verification.
6. **Import policy:** define whether Knowledge OS imports one JSON core, four-file ZIPs, or both, with preview, duplicate/conflict behavior and rollback. Keep current legacy import behavior separately protected.
7. **Revision model:** deliver a proposal comparing immutable snapshots and append-only events, retention, restore and storage-full behavior. No implementation until owner approval.

## 7. Recommended implementation sequence and change inventory

All file names below are a planning estimate based on inspected gaps, not approval to begin Phase 1. Reconcile the final list after the owner approves the model. Do not modify `library-v2.js`, `web/v3/**`, or pre-existing unrelated changes.

| Stage | Scope | Expected files | Tests required before stage exit |
|---|---|---|---|
| 0. Gap analysis | This report only. **Complete.** | `docs/FINAL_PRODUCT_GAP_ANALYSIS_v1.0.md` | Existing tests/check run; no source edits. |
| 1. Core contract and decision records | Resolve ownership, stable IDs, types, provenance, relations and schema version. Define validation and unknown-field rules before runtime changes. | New `docs/UNIVERSAL_KNOWLEDGE_CORE_SPEC_v1.0.md`; new `docs/KNOWLEDGE_OS_IMPORT_EXPORT_FORMAT_v1.0.md`; new versioned ADR(s) in `docs/decisions/`; if approved, new `docs-app/knowledge-core.schema.json`. | Schema fixtures for valid/invalid records; all nine kinds; stable-ID uniqueness; unknown fields; invalid evidence refs; compatibility fixture review. No migration test may write to owner storage. |
| 2. Core runtime and safe persistence | Implement an additive core and adapter while preserving Wizard and KO keys until explicitly migrated. | New `docs-app/knowledge-core.js`; new `docs-app/knowledge-adapter.js`; likely `docs-app/knowledge-os.js` and `docs-app/index.html` for integration; new `tests/knowledge-core.test.mjs`, `tests/knowledge-adapter.test.mjs`, `tests/knowledge-storage.test.mjs`. | Unit/schema tests; legacy-to-core-to-legacy round trip; preserve unknown fields and IDs; failure/quota/corrupt-storage recovery; prove no write to legacy key during KO-only operations. |
| 3. Knowledge, evidence, relationships and graph | Add explicit record lifecycle, provenance links and only user-authored/validated graph edges. Keep core as source of truth. | `docs-app/knowledge-os.js`, `docs-app/index.html`, `docs-app/knowledge-os.css`; possibly new `docs-app/knowledge-graph.js`; new `tests/knowledge-relationships.test.mjs`, `tests/knowledge-graph.test.mjs`. | Nine-kind lifecycle; evidence supports/challenges linked records; invalidation changes verification presentation; empty graph; exact node/edge counts; no fabricated edges; filters/details/navigation; contradiction fixtures. |
| 4. Explainable quality and document generation | Calculate explainable structural checks and generate SHORT/FULL from the same core. Preserve existing legacy generator output. | Core/KO renderer files above; new `docs/QUALITY_RULES_v1.0.md`; new `tests/knowledge-quality.test.mjs`, `tests/document-generation.test.mjs`. | Incomplete vs complete structure; unverified facts; contradictions; orphan evidence; missing recovery; deterministic findings; SHORT/FULL consistency; no false truth score. |
| 5. Safe portability | Validate archive, preview, detect duplicates/conflicts, preserve unknown fields and permit rollback. | `docs-app/knowledge-os.js` or new `docs-app/knowledge-import.js`; potentially `docs-app/knowledge-export.js`; new `docs/KNOWLEDGE_OS_RECOVERY_GUIDE_v1.0.md`; new `tests/knowledge-import.test.mjs`, `tests/knowledge-archive.test.mjs`. | Round trip; IDs/types/links/provenance preserved; malformed JSON; missing files; oversized files; unknown fields; duplicate/conflict; abort leaves existing state unchanged; real browser ZIP parse/download. |
| 6. Revision proposal — approval gate | Write semantics only first. Stop for owner decision. | New `docs/REVISION_MODEL_PROPOSAL_v1.0.md`; new decision record only after approval. No runtime file before approval. | Before approval: proposal review only. After approval: snapshot/event, diff, restore, retention and interrupted-write tests matching chosen semantics. |
| 7. Product hardening and acceptance | Address rendering safety, accessibility, offline/storage states and independent handover procedure. | `docs-app/knowledge-os.js`, `docs-app/index.html`, `docs-app/knowledge-os.css`; test/browser harness files; `docs/FINAL_PRODUCT_ACCEPTANCE_REPORT_v1.0.md`. | Isolated XSS fixtures; keyboard/screen-reader semantics; all A/B/C/D and universal flows; reload and error states; browser acceptance; independent archive reconstruction; full regression and protected-file hashes. |

## 8. Protected files and boundaries

- Preserve all current Wizard and Diagnost business logic in `docs-app/constructor-v2.js` unless an owner-approved contract change is needed. A future adapter should be additive and tested before any legacy behavior is redirected.
- Preserve all 30 existing IDs and definitions in `docs-app/library-v2.js`; do not use it as a new API without a compatibility review.
- Keep `web/v3/**` read-only.
- Do not treat the Obsidian Gold reference directory as a second production workspace.
- Preserve `sarcophagus_draft_v2` and `sarcophagus-knowledge-os` until an owner-approved migration includes backup, validation, rollback and explicit confirmation.
- Do not implement Revision/history before its semantics are approved.
- Do not claim universal extensibility, verified truth, safe import or production security from a visible screen or static test alone.

## 9. Phase 0 conclusion and approval gate

What already works: the legacy A/B/C/D constructor, its 30-ID library, local draft and JSON flow, local heuristic Diagnost, separate Knowledge OS mode/storage, basic capture, graph rendering, and a real four-entry ZIP export. Existing automated checks pass; the latest browser report verifies the Phase 2B.3 mode and ZIP fixes.

What is incomplete or missing: a shared universal core, canonical module identity, provenance and evidence links, explicit relationships, safe validated Knowledge OS recovery/import, explainable quality checks, safe fully equivalent SHORT/FULL documents, and history semantics. A source-level dynamic-markup risk remains to be security-tested and addressed.

The next action is owner review of the decisions in section 6 and approval of a Phase 1 scope. **Phase 0 is complete. Stop here; no Phase 1 implementation has begun.**
