# Phase 1C — Universal Constructor Workbench & Persistent Knowledge Workspace

**Date:** 2026-11-26  
**Result:** Implemented as an isolated, user-facing workspace. Automated checks pass. Browser-level acceptance and real-browser IndexedDB behavior remain unverified because this environment has no browser executable or browser test framework.

## Implemented

- Added a standalone Universal Constructor at `docs-app/universal-constructor.html`, with Obsidian Gold styling, navigation from the existing docs-app, and project, domain model, knowledge, evidence, relationships, decisions/actions, quality, and import/export views.
- Added independent multi-project persistence through `src/universal-core/indexeddb-adapter.mjs`. It uses a dedicated IndexedDB database and stores projects and recovery backups separately from legacy application storage. It provides create/list/load/save, optimistic revision checks, archive/restore without deletion, JSON backup/restore, controlled import, replacement backup, and rollback.
- Added project-specific domain models and extension validation without closing domain, classification, or relationship identifiers. Knowledge and evidence retain provenance; verification requires an explicit authority and timestamp. Invalidated or withdrawn evidence remains represented and flags affected knowledge for review.
- Added the six independent quality indicators; no combined truth score is calculated.
- Added portable ZIP export/import in `src/universal-core/archive.mjs`, using the existing local JSZip 3.10.1 bundle. Export contains exactly `KNOWLEDGE_CORE.json`, `SHORT_CAPSULE.md`, `FULL_SARCOPHAGUS.md`, and `README.txt`; Markdown derives from the canonical JSON snapshot.
- Import validates archive layout, names, sizes, compression, CRCs, JSON/schema and references before preview. Duplicate project IDs reject by default. Replacement requires confirmation and a verified backup. Imported content is treated as data and rendered as text. Path traversal, duplicate entries, unsupported compression, unsafe keys and archive size limits are checked.

## Exact files created for Phase 1C

- `docs-app/universal-constructor.html`
- `docs-app/universal-constructor.css`
- `docs-app/universal-constructor.js`
- `src/universal-core/archive.mjs`
- `src/universal-core/indexeddb-adapter.mjs`
- `tests/helpers/fake-indexeddb.mjs`
- `tests/universal-workspace.test.mjs`
- `docs/PHASE_1C_IMPLEMENTATION_REPORT_v1.0.md`

## Existing files modified for Phase 1C

- `docs-app/index.html` — added a link to the separate workbench.
- `scripts/serve.mjs` — serves `.mjs` modules with a JavaScript MIME type.
- `src/universal-core/index.mjs` — exports the archive and persistence adapter APIs.
- `src/universal-core/index.d.ts` — declarations for the new APIs and options.
- `src/universal-core/core.mjs` — validation and explicit verification safeguards needed by the workbench.
- `src/universal-core/quality.mjs` — extensible classification policy and recovery evidence inputs.
- `tests/universal-core.test.mjs` — coverage for explicit verification, custom quality policy and multiple domains.

The Phase 1B Universal Core files were already present in the working tree before this phase; the report does not claim they were newly created here. Existing uncommitted and untracked work was retained. No commit, push, deployment or legacy data migration was performed.

## Verification performed

### Automated tests

`npm.cmd test` — **PASS, 47 tests, 0 failures, 0 skipped**. This includes legacy project and Knowledge OS coverage, Universal Core validation, fake-IndexedDB persistence/recovery cases, actual ZIP round trip with the vendored JSZip 3.10.1 bundle, malformed ZIP/security cases, and V3 static functionality checks. The fake IndexedDB tests exercise the adapter contract but are not a substitute for running a browser's IndexedDB implementation.

### Static checks

- `npm.cmd run check` — **PASS**: four configured JavaScript files parsed, 30 unique modules, v2 icon paths valid.
- `node --check docs-app/universal-constructor.js`, `src/universal-core/archive.mjs`, `src/universal-core/indexeddb-adapter.mjs` — **PASS**.
- Static isolation/security test included in `npm test` — **PASS**: workbench uses text-based rendering and local assets, with no legacy storage key or `innerHTML` rendering.
- Local HTTP smoke check — **PASS** in the implementation session: page, app script, `.mjs` module and local JSZip were served successfully with expected content types. This checks static serving only, not browser behavior.

### Browser checks

**NOT VERIFIED.** No browser executable or existing browser automation framework was available. Therefore the interactive acceptance flow, real-browser IndexedDB persistence, accessibility/rendering, download behavior, and import/restore across a closed and reopened browser session were not claimed as tested. These require manual browser acceptance or an already-approved browser test environment.

### Regression and protected files

`npm test` passed the existing Wizard/Diagnost-related project tests, Knowledge OS tests and V3 static tests. `npm run check` passed the existing app checks. The protected files were not edited. SHA-256 values at completion:

| File | SHA-256 |
|---|---|
| `docs-app/library-v2.js` | `42B2EF20F2EDE23710F004F7A064109B7720AAC7F293F7D2BED5D9E3DA7FF93F` |
| `web/v3/app.js` | `EC580F9A6CC966F0227356699FE862680CECB48B74B0F07BCD8577BC9443CACE` |
| `web/v3/index.html` | `CC27BCE544D3D77014AA7D796931B4A6D51B848954114D182B6F725D13AD7A0D` |
| `web/v3/styles.css` | `B05366EBC737C8BB71B93D01104819DBAFC63D3A16A321867DDAAE9A7FE0A0A2` |

## Limitations and remaining risks

- Real-browser behavior, particularly IndexedDB transactions, UI workflows and downloaded ZIP handling, remains to be accepted in a browser.
- TypeScript declarations were not compiled; the repository has no TypeScript compiler.
- Browser storage can be cleared by the browser or user. The adapter provides explicit backup/restore and replacement rollback, but no cross-device synchronization.
- Imported archives are bounded and structurally validated; very large valid projects beyond configured size limits are rejected.
- This phase does not migrate existing Sarcophagi, implement revision history, or connect the new workspace's storage to Wizard, Diagnost, or Knowledge OS.

**Phase 1C implementation is complete within the available automated environment. Stop pending owner acceptance and browser-level verification.**
