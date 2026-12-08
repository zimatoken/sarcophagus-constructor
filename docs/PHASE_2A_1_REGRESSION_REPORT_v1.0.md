# Phase 2A.1 Regression Report v1.0

**Date:** 2026-11-24  
**Baseline:** Phase 2A post-change state, before checker correction  
**Verdict:** **BLOCKED** (see condition closure report)

## Commands and results

| Command/check | Before | After | Evidence |
|---|---|---|---|
| `npm.cmd test` | 18/18 passed | 18/18 passed; exit 0 | Node built-in test runner; no count discrepancy. |
| `npm.cmd run check` | Known stale paths `docs-app/index-v2.html` and `web/assets/icons/` | Exit 0 | Four JavaScript files parsed, 30 unique modules, v2 icon path valid. |
| `node scripts/serve.mjs` | Not run before correction | Started successfully at `127.0.0.1:4173` | Local server process reported its listening URL. |
| HTTP smoke checks | — | 200 for all listed routes/assets | `Invoke-WebRequest` against local server. |
| Disposable import/export harness | — | All tested lifecycle checks true | Actual import, normalize, save, restore and export functions exercised in Node VM. |
| Browser profile/file chooser | Not verified in Phase 2A | Not verified | Headless Edge DevTools endpoint did not start; no browser E2E claim. |

`npm.cmd test` final summary:

```text
ℹ tests 18
ℹ pass 18
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

`npm.cmd run check` final output:

```text
Static check passed: 4 JS files parsed, 30 unique modules, v2 icon path valid.
```

## HTTP checks

All returned HTTP 200 from the local server:

- `/`
- `/docs-app/index.html`
- `/docs-app/styles.css`
- `/docs-app/constructor-v2.js`
- `/docs-app/library-v2.js`
- `/docs-app/assets/favicon.png`
- `/docs-app/assets/sarcophagus-logo.webp`
- `/docs-app/assets/icons/ai-memo.png`
- `/docs-app/assets/icons/compass.png`
- `/docs-app/assets/icons/emergency.png`
- `/docs-app/assets/icons/first-aid.png`
- `/docs-app/assets/icons/foundation.png`
- `/docs-app/assets/icons/playground.png`
- `/docs-app/assets/icons/treasure.png`

## Workflow regression matrix

| Capability | Result | Evidence / limit |
|---|---|---|
| Profile selector A–D and displayed names | VERIFIED BY SOURCE INSPECTION | Four radio options rendered by the current wizard. |
| Per-profile module applicability and conditional rules | VERIFIED BY SOURCE INSPECTION | Counts and required IDs computed from current v2 registry and renderer logic; details in closure report. |
| Select and complete every profile in browser | NOT VERIFIED | No browser profile walkthrough this phase. |
| Module selection and wizard Back/Next behavior per profile | NOT VERIFIED | Existing test coverage and source inspection only. |
| HELP_TEXTS | VERIFIED AUTOMATICALLY / source-level test | Existing test `v2 restores original contextual help for all key wizard fields` passes; no dialog interaction in browser. |
| SHORT/FULL generation | VERIFIED AUTOMATICALLY / source-level tests | FULL generation and disabled-module exclusion tests pass; no per-profile UI generation run. |
| AI handover | NOT VERIFIED end-to-end | Generator output includes its existing AI memo path, but UI handover was not browser exercised. |
| Diagnostic and Constructor navigation | NOT VERIFIED this phase | Phase 2A prior report records headless browser exercise; not repeated here. |
| Responsive layout at 390 px and 1440 px | NOT VERIFIED this phase | Prior Phase 2A report records measurements; no fresh viewport run. |
| Browser file picker and cancellation | NOT VERIFIED | Actual file-selection control/native chooser was unavailable. Source handler returns on no selected file. |
| Import → normalize → draft save/restore → export → re-import | VERIFIED AUTOMATICALLY (isolated harness) | Opaque values and nested arrays/objects retained structurally. This is not browser file-picker E2E. |
| Malformed JSON and schemaVersion 99 preserve active state | VERIFIED AUTOMATICALLY (isolated harness) | Both rejected; active state remained byte-for-byte equal as serialized JSON. |
| Export after import | VERIFIED AUTOMATICALLY (isolated harness) | Existing exporter emitted schemaVersion 2 with the imported data. |
| Stored draft readability | VERIFIED AUTOMATICALLY (isolated harness) | `sarcophagus_draft_v2` wrapper saved and restored through actual functions. |

## Data integrity findings

The disposable valid fixture included unknown data under top-level `extensions`, `typeSpecific.input_M99`, `optional.custom`, and `optionalText.next`, with nested objects, arrays, booleans and numbers. Structural comparisons after import, normalization, draft restoration, export and re-import were equal for the tested paths.

Malformed JSON and unsupported schema version 99 were rejected without changing the current state. No automatic migration, schema change or draft-key change was introduced. Recognized fields retain existing normalizer bounds/defaults; these intentional transformations were not changed.

## Files changed

This phase changed only:

- `scripts/check.mjs`
- `docs/PHASE_2A_1_CONDITION_CLOSURE_REPORT_v1.0.md`
- `docs/PHASE_2A_1_REGRESSION_REPORT_v1.0.md`

Pre-existing Phase 2A app/test modifications and untracked documents were preserved. No SOURCE files, user JSON, localStorage, package configuration, dependencies or test files were modified.

`git diff --check` continues to report trailing whitespace in pre-existing app-file diffs documented in Phase 2A's regression report. No cleanup was done because those existing working changes are outside this phase's boundaries. The checker correction itself adds no application behavior.

## Remaining risks

- Browser E2E for all four profiles, real file selection, native cancellation, and live responsive behavior remains outstanding. Acceptance verdict is BLOCKED until this evidence exists.
- Import lifecycle evidence is an isolated execution of actual source functions and the import event handler; it cannot establish behavior of browser file chooser/download UX.
- Build and typecheck are not configured; adding infrastructure is prohibited for this phase.
- SOURCE has no Git metadata per the existing baseline; this phase did not write there.
