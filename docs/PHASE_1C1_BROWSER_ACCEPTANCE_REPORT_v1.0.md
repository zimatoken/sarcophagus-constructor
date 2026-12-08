# Phase 1C.1 — Browser Acceptance & Independent Integration Audit

**Date:** 2026-11-26  
**Verdict:** **CONDITIONAL — OWNER ACCEPTANCE REQUIRED**  
**Scope:** Browser acceptance of Phase 1C Universal Constructor, minimal verified fixes, and legacy isolation. No Phase 1D work was started.

The installed Microsoft Edge browser completed the final acceptance run: **55 checks passed, 0 failed**. A real browser exposed one workflow defect: a new empty workspace could not open Import & export. That defect was fixed and retested. A missing local favicon also caused a browser 404; the page now points to the existing local favicon and the final Edge run had no console, JavaScript, or HTTP errors.

The verdict remains conditional because full Firefox acceptance could not run through the installed Playwright driver, accessibility testing was limited to keyboard/labels and viewport layout, and TypeScript declarations could not be compiled. These limits are recorded as NOT VERIFIED or BLOCKED below; they are not counted as passes.

## Environment and method

| Item | Result |
|---|---|
| Repository | `E:\sarcophagus-constructor` |
| Full browser | Microsoft Edge `158.0.4370.33`, headless, driven by installed Python Playwright `1.57.0` |
| Additional browser smoke | Google Chrome `158.0.8127.37`: page HTTP 200, local JSZip 3.10.1, IndexedDB opened, no page errors |
| Firefox | `160.0.1` is installed, but Playwright launch was BLOCKED: its `-juggler-pipe` session exited before a page could be tested |
| Project dependencies | `npm ls --depth=0` reports none; no package, script or dependency changes were made |
| Browser profile | Playwright-created temporary browser contexts only. Test projects and IndexedDB data were confined to those contexts; no user browser profile or existing user data was opened, cleared, or modified |
| Test server | Existing `npm start` on `127.0.0.1:4173`, stopped after verification |

The Universal Constructor database inspected and exercised in the real browser is `sarcophagus-universal-knowledge-workspace`, schema version 1. It has `projects` and `backups` object stores, with project `updatedAt`/`archivedAt` indexes and backup `projectId`/`createdAt` indexes. The page loaded its local JSZip 3.10.1 asset and imported its local `.mjs` core modules successfully.

## Browser scenario results

| Scenario | Status | Verified result |
|---|---|---|
| Docs-app entry and navigation | PASS | Opened the existing docs-app, followed its Universal Constructor sidebar link, and loaded the workbench with local CSS, JavaScript, modules and JSZip. |
| Workspace sections and refresh | PASS | Opened all nine sections after project creation; refreshed and reopened the saved project from the dashboard. |
| Project and unfamiliar domain | PASS | Created and edited an independent project, added a second domain and project metadata, and created a second independent project. |
| Domain model | PASS | Saved custom classifications, entity descriptions, relationship type, terminology and required metadata rule without changing the core. |
| Knowledge and epistemic state | PASS | Added FACT, HYPOTHESIS, ASSUMPTION, QUESTION and AI suggestion records. Explicit human review verified the fact; the AI suggestion remained UNVERIFIED. Provenance and unknown fields survived persistence and import. |
| Evidence | PASS | Added supporting and challenging evidence, then invalidated and withdrew test evidence. Reasons/history persisted; invalidated evidence made the linked verified record require review without changing its stored VERIFIED state. |
| Relationships and graph inputs | PASS | Created custom and DEPENDS_ON relationships through the UI. A missing endpoint was rejected. A future unknown relation survived validation/serialization and was excluded from graph edges. |
| Decisions and operational records | PASS | Saved a decision, constraint, risk, open question and task. |
| Quality dashboard | PASS | All six independent indicators rendered; empty evidence/verification denominators showed N/A. Review findings appeared after evidence invalidation. No combined truth score was displayed. |
| Real IndexedDB persistence | PASS | Saved and reloaded the project, closed and reopened its tab, and found records intact. A second tab made a stale write; the adapter rejected revision 23 after revision 24 had won, without losing the winning value. Archive and restore preserved the second test project. |
| ZIP export | PASS | Downloaded an actual ZIP and opened it with Python’s standard `zipfile` reader. It contained exactly the four required entries. `KNOWLEDGE_CORE.json` decoded as UTF-8 JSON and matched project counts and unknown fields; FULL markdown contained the project, knowledge and future relationship projection. |
| ZIP import and recovery | PASS | Imported into a separate empty browser context after preview and confirmation. Duplicate import was disabled by default. Confirmed replacement created a verified backup; rollback restored the prior project. The imported project survived reload. |
| Legacy modes and storage isolation | PASS | In a separate temporary context, Wizard opened, Diagnost analyzed a QA test description, Knowledge OS opened, and return to Wizard worked. In the Universal Constructor context, `sarcophagus_draft_v2` and `sarcophagus-knowledge-os` values were unchanged (both absent in that fresh context). |
| Basic browser security | PASS | A markup payload in a knowledge title rendered as text; its handler did not execute. A `javascript:` evidence source was not rendered as an active link. All hostile ZIP fixtures below were rejected without changing the existing test project revision. No external resource request, uncaught exception, console error or HTTP error occurred in the final Edge run. |
| Basic accessibility/usability | PASS | Labels wrap form controls, navigation has keyboard-focusable buttons, Tab moved focus, and a 390 px viewport had no horizontal overflow. |

### Malformed import fixtures

Each fixture was submitted through the real Edge import UI. Every case was rejected before writing, and the existing imported test project revision remained unchanged.

| Fixture | Status | Browser result |
|---|---|---|
| Malformed JSON | PASS | Rejected as malformed project JSON |
| Missing required file | PASS | Rejected; expected exactly four entries |
| Duplicate filename | PASS | Rejected as duplicate archive entry |
| Path traversal | PASS | Rejected (`../README.txt`) |
| Unsupported compression | PASS | Rejected (method 14) |
| Corrupt CRC | PASS | Rejected (CRC32 mismatch) |
| Oversized entry | PASS | Rejected at entry size limit |
| Oversized archive file | PASS | Rejected above the 50 MiB file limit |
| Unsafe object key | PASS | Rejected (`__proto__`) |
| Invalid relationship reference | PASS | Rejected as a dangling endpoint |

## Defects found and fixes

| Defect | Cause and reproduction | Minimal fix | Retest |
|---|---|---|---|
| Import inaccessible in an empty workspace | On first open, `setProjectNavEnabled(false)` disabled every section except dashboard. The import picker is in Import & export, so a user could not restore a portable Sarcophagus into an empty workspace. | `setProjectNavEnabled` now leaves Dashboard and Import & export available without an open project. Other project-specific sections remain disabled. Added a regression assertion. | PASS in Edge: empty independent context opened Import & export, previewed and imported the test ZIP. |
| Browser requested missing `/favicon.ico` | The new page had no icon declaration, so Edge logged a 404 despite the app assets loading. | Added a link to the existing `docs-app/assets/favicon.png`; no asset or dependency was added. Added a static regression assertion. | PASS: final Edge run reported no HTTP or console errors. |

No other product defect was confirmed. Earlier interrupted attempts were test-harness issues (asynchronous wait timing and the temporary download path extension); the final acceptance harness was corrected and the complete run passed.

## Automated and static checks

| Check | Status | Result |
|---|---|---|
| Real Edge acceptance harness | PASS | 55/55 checks passed; output is in `docs/phase1c1-browser-evidence/acceptance-results.json`. |
| `npm.cmd test` | PASS | 47 tests passed; 0 failed, 0 skipped. Includes legacy project/Knowledge OS, Universal Core, persistence adapter, ZIP/security and V3 checks. |
| `npm.cmd run check` | PASS | Four configured JavaScript files parsed, 30 unique module IDs, v2 icon check passed. |
| `node --check` | PASS | Universal Constructor, archive and IndexedDB adapter JavaScript modules. |
| `python -m py_compile` | PASS | Browser acceptance harness syntax. |
| TypeScript declaration compilation | NOT VERIFIED | `tsc` is not installed; no TypeScript dependency was added. |

## Evidence and test project IDs

The final Edge run used temporary projects:

- Main acceptance project in the final run: `51fc5b05-d96f-4db2-9809-217b9b914524`.
- Archive/restore project in the final run: `a7a3230b-62d7-4c2c-91d0-d4a46cda98ad`.

The isolated browser contexts were closed after each run. These IDs do not identify or refer to owner data.

- [Edge empty-workbench screenshot](</E:/sarcophagus-constructor/docs/phase1c1-browser-evidence/edge-158-empty-workbench.png>)
- [Edge project screenshot](</E:/sarcophagus-constructor/docs/phase1c1-browser-evidence/edge-158-project.png>)
- [Machine-readable final results](</E:/sarcophagus-constructor/docs/phase1c1-browser-evidence/acceptance-results.json>)
- [Reproducible browser test harness](</E:/sarcophagus-constructor/docs/phase1c1-browser-evidence/run_acceptance.py>)

## Repository state and changed files

Before testing, the working tree was already dirty: it contained modifications to `docs-app/constructor-v2.js`, `docs-app/index.html`, `docs-app/styles.css`, root `index.html`, `scripts/check.mjs`, `scripts/serve.mjs`, and `tests/project.test.mjs`, plus numerous pre-existing untracked Phase 1B/2A/2B reports, Universal Core files, tests, assets and `web/v3/`. These pre-existing changes were preserved.

Files changed or added by Phase 1C.1:

- `docs-app/universal-constructor.js` — allow Import & export when no project is open.
- `docs-app/universal-constructor.html` — point to the existing local favicon.
- `tests/universal-workspace.test.mjs` — regression check for empty-workspace import navigation and local favicon.
- `docs/PHASE_1C1_BROWSER_ACCEPTANCE_REPORT_v1.0.md` — this report.
- `docs/phase1c1-browser-evidence/run_acceptance.py` — reproducible installed-browser run.
- `docs/phase1c1-browser-evidence/acceptance-results.json` — final Edge results.
- `docs/phase1c1-browser-evidence/edge-158-empty-workbench.png` and `edge-158-project.png` — screenshots.

After testing, all pre-existing dirty/untracked entries remain, with only the files listed above added/changed by this phase. No package configuration or dependency changed. No commit, push, deploy, user-data migration or protected-file edit occurred.

## Protected file hashes

Hashes captured before browser testing and recalculated after verification are identical:

| Protected file | Before and after SHA-256 | Status |
|---|---|---|
| `docs-app/library-v2.js` | `42B2EF20F2EDE23710F004F7A064109B7720AAC7F293F7D2BED5D9E3DA7FF93F` | PASS |
| `web/v3/app.js` | `EC580F9A6CC966F0227356699FE862680CECB48B74B0F07BCD8577BC9443CACE` | PASS |
| `web/v3/index.html` | `CC27BCE544D3D77014AA7D796931B4A6D51B848954114D182B6F725D13AD7A0D` | PASS |
| `web/v3/styles.css` | `B05366EBC737C8BB71B93D01104819DBAFC63D3A16A321867DDAAE9A7FE0A0A2` | PASS |

## Remaining limits

- Firefox full acceptance is BLOCKED by the installed Playwright-to-Firefox launch incompatibility. Chrome received a smoke test only; the full interactive matrix was run in Edge.
- Screen-reader behavior, contrast measurement, zoom/reflow beyond the tested 390 px viewport, and hands-on owner visual acceptance remain NOT VERIFIED.
- TypeScript declarations remain NOT VERIFIED because the compiler is unavailable.
- The audit used fresh temporary browser contexts and therefore did not inspect actual user-profile data. Storage-key isolation was checked in the isolated context; existing owner data was deliberately left untouched.
- The acceptance run does not constitute exhaustive security certification or testing in every browser/version.

**Owner acceptance is required for the remaining NOT VERIFIED/BLOCKED items. No Phase 1D work was started. STOP.**
