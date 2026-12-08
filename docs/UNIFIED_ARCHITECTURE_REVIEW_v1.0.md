# Unified Architecture Review v1.0

**Date:** 2026-11-24  
**Phase:** 1 — architectural review only  
**Verdict:** APPROVED WITH CONDITIONS (architecture direction only; not implementation approval)

## Verdict

The projects can be unified safely if E:\sarcophagus-constructor remains the sole application and compatibility authority. Preserve its current multi-file vanilla JavaScript runtime and contracts, adapt the reference visual system, and introduce knowledge/evidence through an explicitly versioned extension and adapter. Do not replace the target runtime or import the prototype model directly.

This review is not approval to begin Phase 2. The target has pre-existing uncommitted changes; the model contracts conflict; and recovery, unknown-field handling, and module-catalog consistency need decisions.

## Evidence labels

- **VERIFIED** — directly observed in current files.
- **PARTIALLY_VERIFIED** — source indicates behavior; runtime/browser behavior was not exercised.
- **NOT_VERIFIED** — evidence absent or inspection insufficient.
- **PROPOSED** — future design, not implemented.
- **BLOCKED** — cannot establish from available evidence.

No tests, browser session, or migration was run.

## Phase 0 documents and repository state

Read all required source documents: UNIFIED_PROJECT_SOURCE_INVENTORY.md, UNIFIED_ARCHITECTURE_INTEGRATION_PLAN.md, UNIFIED_PROTECTED_FILES.md, and UNIFIED_PROJECT_SOURCE_INVENTORY.md.phase0-draft-backup. All are present. The backup remains historical evidence and was not modified. Their conclusions were checked against actual source files.

At inspection, target Git was branch master at 21f643ea642f1c4131c20d8bd6694a03c5b173ab. There were no staged changes; three unstaged modifications in docs-app/constructor-v2.js, docs-app/index.html, docs-app/styles.css; and seven pre-existing untracked documents under docs/. These were left untouched. New Phase 1 files add to the untracked set. The source project has no .git directory; its branch, HEAD, and working-tree status are BLOCKED.

The protected-files register covers docs/**. The six deliverables below are uniquely named new documents explicitly required by this Phase 1 request; no existing documentation was overwritten. Other protected paths were left untouched by this review.

The Phase 0 inventory broadly matches the inspected structures. scripts/check.mjs expects docs-app/index-v2.html and web/assets/icons/, which are absent in the inspected tree; this stale-path issue was not executed or repaired.

One documentation discrepancy was independently checked: the current inventory says tests/project.test.mjs has 18 tests, while the historical backup says 16. The current file contains 17 test declarations. Treat both inventory counts as stale; this is a source-level count only, not a test run.

## Findings from the target application

Evidence index: target entry and script order are in index.html:126 and docs-app/index.html:155-156. Target draft key/state and templates are in docs-app/constructor-v2.js:1-100; help begins at :203; import normalization/validation at :506-562; persistence at :564-598; module requirements at :738-744; generation begins at :960; JSON export/import at :1104-1135. The rich registry and M06 conditional rule are in docs-app/library-v2.js:1-75 and are repeated in web/library.js and src/templates/module-library.json. Legacy storage uses web/constructor.js:7, 286-310. Reference storage, record creation, generation, bundle and import are in its index.html:56-80; reference schema is KNOWLEDGE_CORE.schema.json; prototype status is manifest.json; scope caveat is README.md.

| Area | Finding | Status |
|---|---|---|
| Entry points | Root index links to docs-app/index.html, which loads v2 library and constructor. web/index.html is a separate legacy app. | VERIFIED |
| State and workflows | docs-app/constructor-v2.js owns wizard state, five stages, diagnostic heuristic, templates, help, stage validation, generation, import/export and persistence. | VERIFIED as code paths |
| Profiles and modules | A-D are normalized; target registry contains rich module metadata and conditional-required rules. | VERIFIED; three catalog copies not compared |
| Persistence | v2 draft key is sarcophagus_draft_v2; draft stores schemaVersion, savedAt, stage and data. | VERIFIED |
| JSON contract | Export envelope is app, numeric schemaVersion 2, exportedAt, data. Import accepts envelope data or a root-shaped object, checks selected structure, then normalizes. | VERIFIED |
| Output | SHORT and FULL Markdown generation/download and AI handover text exist. | VERIFIED as source paths |
| Templates/help | Built-in templates, examples, HELP_TEXTS and module help exist. Markdown templates, examples and prompts also exist in src. | VERIFIED as source presence |
| Recovery/history | Draft restore asks before loading. Import asks before replacement and suggests exporting first. No automatic pre-import snapshot, revision history, restore points or diff path was found. | PARTIALLY_VERIFIED |
| Semantic quality | Diagnostic mode uses keyword heuristics. No knowledge contradiction or evidence-verification engine was found. | PARTIALLY_VERIFIED |

Critical compatibility detail: normalizeProjectData reconstructs a known-field object, filters module keys to the current registry, and bounds text. Unknown top-level fields and unsupported module keys are dropped. It cannot safely carry a new knowledge extension without an explicit preservation adapter. Current JSON export serializes state.data only.

## Reference prototype assessment

The reference is a single index.html with inline CSS/JS, a schema file, and a manifest marked prototype. README says it is not a verified migration of v2.4.0. Its local model is meta/project/modules/knowledge/evidence under a separate sarcophagus-v3 key. It has basic knowledge/evidence record creation and display. Neither its schema nor runtime proves relationship management, record revision, contradiction detection, evidence verification, or recovery. The importer checks only project and meta before assigning data. Its “bundle” downloads delimiter-separated text as .txt, not a ZIP.

## Recommended boundaries

| Responsibility | Owner |
|---|---|
| Existing A-D data, wizard, validation and generation | Target legacy functional service |
| Module IDs, fields, availability and required rules | Target module registry |
| Knowledge/evidence lifecycle | New versioned services behind extension boundary |
| Import/export, format detection and loss report | Compatibility coordinator |
| Storage and restore | Repository adapter preserving current target key |
| Dashboard, navigation, graph/editor/evidence views | Presentation only, calling services |

Logical flow: adapted Obsidian Gold UI → application facade → existing workflow/module/template services plus new knowledge services → versioned project model/adapters → storage and import/export boundaries. No framework or dependency is justified by current evidence.

Keep module identifiers M01-M30 and target semantics. Treat reference names/descriptions as candidate copy only. The Phase 0 extension sketch is not a frozen contract. Decide record kinds, IDs, relations, edit/delete, timestamps, validation limits, unknown-field policy, and export behavior before implementation. The reference kinds are FACT/DECISION/ASSUMPTION/UNKNOWN/PLAN; adding HYPOTHESIS is an owner decision. A source citation is not proof.

## Migration and offline recovery design

Migration must detect a stable format signature, parse into a temporary candidate, preserve original bytes, map known fields, list unsupported and lossy values, validate, preview, require confirmation, and commit recoverably. Failed conversion leaves active data and source untouched. Do not read or overwrite sarcophagus-v3 automatically.

- **Lossless conversion:** only documented one-to-one mappings with IDs and exact values preserved.
- **Lossy projection:** preview every omitted or changed value; require explicit confirmation and retain the source.
- **Unsupported preservation:** retain opaque JSON or the original file and tell the user where it remains.
- **Migration required:** prototype root model and target v2 require an adapter; compatibility is not established.

Local-first browser storage can remain, but it is not a backup guarantee. Storage failure feedback, export, non-destructive import and recovery need explicit design.

## Risks and conditions before Phase 2

High risks: unknown fields are dropped by target normalization; target app files already have user changes; module catalogs may drift; prototype import can replace data with an incompatible object. Medium risks: checker paths are stale; inspected text shows mojibake and encoding must be confirmed before copying.

Before Phase 2: owner approves this direction; the three target diffs are reviewed and preserved; all module catalogs are compared; extension and unknown-data policies are frozen; migration preview and recovery are accepted; round-trip fixtures and acceptance checks are defined; stale checker paths are reconciled. Phase 1 stops here; no application code, configuration, dependencies, branch or commit changed.
