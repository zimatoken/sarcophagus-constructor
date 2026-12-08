# Phase 2A.1 Condition Closure Report v1.0

**Date:** 2026-11-24  
**Target:** `E:\sarcophagus-constructor`  
**Phase:** Condition closure and regression verification  
**Verdict:** **BLOCKED**

## Baseline and Git state

- Branch: `master`; HEAD: `21f643ea642f1c4131c20d8bd6694a03c5b173ab`.
- Staged changes: none.
- Before Phase 2A.1, modified tracked files were `docs-app/constructor-v2.js`, `docs-app/index.html`, `docs-app/styles.css`, and `tests/project.test.mjs`. These are pre-existing Phase 2A/user working changes and were preserved.
- Before Phase 2A.1, untracked documents included the 13 files from the Phase 2A inventory plus the three Phase 2A reports/inventory. They were preserved. This phase adds only the two reports named in the request.
- SOURCE is a separate path with no Git metadata per the Phase 2A inventory. No SOURCE files were written in this phase.
- Current test baseline before Phase 2A.1: 18 tests, 18 passed (see Phase 2A regression report and rerun below).
- Package scripts remain `start`, `test`, and `check`; there is no configured build or typecheck. No tooling or dependencies were added.

Required Phase 1 architecture review, compatibility matrix, UI integration specification, decision register, implementation roadmap and compatibility strategy were consulted. Their core constraints remain: TARGET owns the v2 workflow and module registry; preserve the v2 envelope and draft key; do not treat the prototype format as interchangeable; keep user data recoverable; and defer Phase 2B.

## Condition A — stale checker

**VERIFIED BY SOURCE INSPECTION:** `scripts/check.mjs` referenced a nonexistent `docs-app/index-v2.html`. The actual v2 page is `docs-app/index.html`, linked from the root entry and loading the current library and constructor. The checker also expected `web/assets/icons/` and a `../web/assets/icons/` string, while runtime code resolves `assets/icons/...` under `docs-app/` and the actual icons are in `docs-app/assets/icons/`.

**Change:** updated only those stale locations in `scripts/check.mjs`. The checks remain strict: all runtime files must exist; four JS sources are parsed; module IDs must be nonempty and unique; the v2 constructor must reference its icon directory; and every file in that directory must exist. No check was removed and no discovery fallback was introduced.

**VERIFIED AUTOMATICALLY:** `npm.cmd run check` exited 0 with exact output:

```text
> sarcophagus-constructor@2.4.0 check
> node scripts/check.mjs

Static check passed: 4 JS files parsed, 30 unique modules, v2 icon path valid.
```

## Condition B — profile end-to-end

**VERIFIED BY SOURCE INSPECTION:** current selector renders profile IDs A–D with displayed names:

| ID | Displayed name | Applicable modules | Required or conditional-required IDs |
|---|---|---:|---|
| A | Активный продуктовый | 28 | M01, M02, M06, M15 |
| B | Экосистема | 25 | M01, M02, M06, M15 |
| C | Закрытый проект | 9 | M01, M02, M15 |
| D | Сложное ядро | 17 | M01, M02, M06, M15 |

Counts and required IDs were computed from the current `docs-app/library-v2.js` data and the same `required` / `conditional_required_for` rules consumed by the stage renderer. The UI selector, profile-specific renderer, validator, generator, HELP_TEXTS and navigation handlers are present in `docs-app/constructor-v2.js`. Existing automated tests cover all four types in registry coverage, plus generation, help, and diagnostic behavior.

**NOT VERIFIED:** no browser end-to-end walk selected every profile, advanced through the stages, observed each profile's rendered modules and conditional rules, used Back/side navigation, restored a draft after navigation, and generated SHORT/FULL/AI handover from the UI. Static source and existing tests do not substitute for that requested runtime scenario. No profile is marked end-to-end PASS.

## Condition C — JSON import and export

A disposable automated Node VM harness invoked the actual `normalizeProjectData`, `validateImportedProject`, `saveDraft`, `loadDraft`, import change handler and `exportProjectJSON` source sections with temporary in-memory storage and fixture data. It never opened or changed browser/user storage or project fixtures.

**VERIFIED AUTOMATICALLY (isolated source-runtime harness):**

- Supported v2 envelope imported with confirmation accepted.
- Unknown values were checked structurally at top level and nested paths, including arrays, objects, booleans and numbers.
- Imported data was saved under the unchanged `sarcophagus_draft_v2` key and restored through the normalizer.
- Export retained schemaVersion 2 and opaque values; re-import retained those same structures.
- Malformed JSON produced the expected error and left active state unchanged.
- schemaVersion 99 produced the unsupported-version error and left active state unchanged.

Harness result: `imported`, `draft`, `export`, `reimport`, `sameUnknownDeep`, malformed-state-preservation and unsupported-version-state-preservation all `true`.

**VERIFIED BY SOURCE INSPECTION:** the file input change handler returns without mutation when there is no selected file; import replacement is guarded by confirmation. The harness simulated its File-like object and event handler.

**NOT VERIFIED:** real browser file-selection control and native chooser cancellation were not exercised. The generated export was captured from the actual exporter function in the harness, not from a browser download UI. Therefore this is not claimed as browser file-picker E2E coverage.

Intentional transformations are the existing normalization bounds and defaults for recognized fields. Unknown fields in the tested payload were unchanged. No schema, draft key, migration or validation behavior was changed.

## Regression verification

- `npm.cmd test`: exit 0; 18 tests, 18 passed, 0 failed.
- `npm.cmd run check`: exit 0 after the minimal path correction.
- Local server `node scripts/serve.mjs`: started at `http://127.0.0.1:4173`.
- HTTP 200: `/`, `/docs-app/index.html`, `/docs-app/styles.css`, both v2 JS files, v2 favicon/logo and all seven v2 icon assets.
- **NOT VERIFIED in this phase:** browser responsive rendering at 390 px and 1440 px, live sidebar mode switching, and full profile flows. Phase 2A's prior regression report records earlier responsive/navigation browser checks; those were not repeated for this phase.
- Build/typecheck are not configured and were not added.
- No SOURCE files were modified.

## Changes and boundaries

Changed by this phase:

- `scripts/check.mjs` — corrected the current entry and icon directory expectations.
- `docs/PHASE_2A_1_CONDITION_CLOSURE_REPORT_v1.0.md` — this report.
- `docs/PHASE_2A_1_REGRESSION_REPORT_v1.0.md` — regression evidence.

No application, test, package/configuration, schema, draft storage, SOURCE, or user data files were modified. No dependency, commit, migration or Phase 2B work was introduced.

## Unresolved limitations and verdict

The static checker condition is closed. Existing test coverage passes. The JSON state lifecycle, including deep opaque-field retention and failure atomicity, passed in an isolated harness. However, the mandated browser end-to-end verification of every profile and the real file-selection/import/export path is incomplete, and responsive behavior was not rechecked in this phase. Headless Edge did not expose a DevTools endpoint in this environment, so browser-only steps could not be executed.

**BLOCKED.** Per the acceptance rule, critical profile and file-picker workflows that cannot be verified must not be reported as PASS. Obtain browser evidence for every profile and native file selection/cancellation, then rerun the requested responsive and workflow checks before authorizing Phase 2B. No Phase 2B work was started.
