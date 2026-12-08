# Sarcophagus Constructor — Owner Browser Acceptance Report v1.0

**Date:** 2026-11-25  
**Target:** `docs-app`  
**Verdict:** **FAIL** — Knowledge OS cannot be entered from the visible navigation, and ZIP export did not produce an archive in this run.

## Test environment and data safety

- Browser automation was available: Playwright 1.57.0 with Chrome 158.0.8127.37, headless, against the local app at `http://127.0.0.1:4173/docs-app/index.html`.
- All interactions used a new, disposable browser context. The user's normal browser profile and its localStorage were not opened, cleared, or modified. The two requested keys were snapshotted in the disposable context before Knowledge OS operations. The report contains no stored data values.
- The Wizard draft used in this run was a test fixture created in that disposable context. The Knowledge OS checks that followed did not change its stored value.
- No source, test, package, or existing report files were edited. Only this acceptance report was created. No commit, push, or deploy was performed.
- The browser page reported zero uncaught JavaScript exceptions. The run did not collect every browser console message.

## Scenario results

| Test | Status | Actual result and evidence |
|---|---|---|
| 1. Wizard | **FAIL** | Created a disposable Wizard draft, advanced to `Этап 2 / 4`, and selected module M03. Clicking the visible Knowledge OS sidebar item left the Wizard visible and Knowledge OS hidden. Therefore a Wizard → Knowledge OS → Wizard round trip and preservation across that round trip could not be verified. The fixture draft was present before the failed transition. |
| 2. Diagnost | **FAIL** | Diagnost produced a nonempty recommendation and retained it when its own control was selected again. However, the attempted Diagnost → Knowledge OS transition did not open Knowledge OS, so the requested full round trip failed. Diagnost's standalone analysis worked. |
| 3. Storage isolation | **PASS** | In the disposable context, the Wizard key held only the test-created fixture and the Knowledge OS key was absent before Knowledge OS operations. After component-level Knowledge OS operations, the Wizard value's SHA-256 fingerprint was unchanged and `sarcophagus-knowledge-os` had been written. No raw values were emitted. |
| 4. Knowledge OS persistence | **NOT VERIFIED** | After the UI entry failure, the test harness exposed the Knowledge OS section and called `KOinit()` directly. A project fixture, two FACT entries, and one evidence fixture survived reload and direct re-entry. This verifies module persistence in the test context, but not the requested user-accessible workflow. |
| 5. Knowledge Graph | **NOT VERIFIED** | Through the same test-only exposure, the empty state rendered. The graph contained 3 nodes after the first fact and had 2, 3, then 4 edges after the first fact, second fact, and evidence were added. The observed edges matched project → FACT, FACT → its two items, and project → evidence. The normal UI route to the graph remains unavailable, so the acceptance scenario is not passed. |
| 6. ZIP export | **FAIL** | `JSZip` was unavailable in this browser context. Clicking ZIP export showed the existing missing-JSZip alert; no download occurred, so archive contents and exported JSON could not be inspected. The missing-library alert handling itself worked. |
| 7. Repeated mode switching | **FAIL** | Attempted five cycles through Wizard, Diagnost, and Knowledge OS. All five Knowledge OS navigation clicks left Knowledge OS hidden. No uncaught page exceptions occurred. Separately, after five direct `KOinit()` calls, one project-field input caused one Knowledge OS storage write; this supports the initialization guard but does not pass the requested real mode-switch test. |

## Confirmed integration issue

The Knowledge OS navigation button in `docs-app/index.html` has `data-shell-click="modeKnowledgeOS"`, but no `id="modeKnowledgeOS"`. The shell delegation looks up an element by that ID, while `docs-app/constructor-v2.js` attaches the direct mode handler through `getElementById('modeKnowledgeOS')?.addEventListener(...)`. The lookup therefore finds no button, and the optional handler registration is skipped. The browser behavior matched this: selecting the visible sidebar item did not change modes and raised no JavaScript exception.

The ZIP test stopped at the missing-library guard because `JSZip` was undefined. Since no real archive was downloaded, ZIP structure and exported JSON remain unverified in this browser environment.

## Integrity check

SHA-256 fingerprints captured before the browser run matched afterward for `docs-app/constructor-v2.js`, `docs-app/index.html`, `docs-app/styles.css`, `docs-app/library-v2.js`, and `web/v3/app.js`, `web/v3/index.html`, and `web/v3/styles.css`. The working tree already contained unrelated modified and untracked files before this acceptance run; they were left untouched. Branch remained `master`; HEAD remained `21f643ea642f1c4131c20d8bd6694a03c5b173ab`.

## Remaining acceptance work

After the Knowledge OS navigation target is corrected and JSZip is available in the browser, rerun the Wizard and Diagnost round trips, the five real switching cycles, and the ZIP download/content checks. Then repeat Knowledge OS persistence and graph checks through the visible interface. This report records the current failed/not-verified results and does not make those changes.

**Stop:** browser acceptance is complete for this run. No application files were modified.
