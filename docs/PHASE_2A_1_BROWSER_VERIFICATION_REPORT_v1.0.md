# Phase 2A.1 Browser Verification Report v1.0

**Date:** 2026-11-24  
**Target:** `E:\sarcophagus-constructor`  
**Verdict:** Browser scenarios passed; native file selection used an automated file-input chooser, while native chooser cancellation was separately exercised in headed Chrome. No product defect was observed.

## Setup and evidence

Started the app with the normal project command `npm.cmd start`; the server printed `Sarcophagus Constructor: http://127.0.0.1:4173`. Opened `http://127.0.0.1:4173/docs-app/index.html` in installed Google Chrome 157 using the installed Python Playwright package. No project dependency was installed. Browser contexts were disposable; test project data used the fixture `valid-import-fixture.json` in this evidence folder.

The reproducible UI run is [browser-run.py](phase2a1-browser-evidence/browser-run.py), with its machine-readable log in [browser-results.json](phase2a1-browser-evidence/browser-results.json). The headed native cancellation run is recorded in [native-cancel-result.json](phase2a1-browser-evidence/native-cancel-result.json). Screenshots and the exact fixture/export are stored under `docs/phase2a1-browser-evidence/`.

## Profile UI walks

For each profile, actions used the real wizard controls: clear the disposable browser draft, select its radio option, continue, fill required project fields and status, inspect the rendered module step, go Back and Next, advance to finalization, then generate output. Observed card counts and required IDs matched the current registry and conditional rules. SHORT and FULL included the test project name, and FULL contained the existing AI handover text. Each run retained profile and project name through Back/Next.

| ID | Displayed name | Rendered modules | Required/conditional modules | Result |
|---|---|---:|---|---|
| A | Активный продуктовый | 28 | M01, M02, M06, M15 | PASS |
| B | Экосистема | 25 | M01, M02, M06, M15 | PASS |
| C | Закрытый проект | 9 | M01, M02, M15 | PASS |
| D | Сложное ядро | 17 | M01, M02, M06, M15 | PASS |

Evidence: [A modules](phase2a1-browser-evidence/profile-A-modules.png), [A generated](phase2a1-browser-evidence/profile-A-generated.png); [B modules](phase2a1-browser-evidence/profile-B-modules.png), [B generated](phase2a1-browser-evidence/profile-B-generated.png); [C modules](phase2a1-browser-evidence/profile-C-modules.png), [C generated](phase2a1-browser-evidence/profile-C-generated.png); [D modules](phase2a1-browser-evidence/profile-D-modules.png), [D generated](phase2a1-browser-evidence/profile-D-generated.png).

## JSON import, export and repeat import

Clicked the app's visible Import JSON button. Playwright observed the actual browser file-chooser event for `#importJSONFile` and selected the real local [valid-import-fixture.json](phase2a1-browser-evidence/valid-import-fixture.json). The change handler ran once, accepted the v2 envelope, and the UI displayed its post-import stage. The imported fixture included nested opaque values in `extensions`, `typeSpecific`, `optional` and `optionalText`.

Clicked the visible Export JSON control and captured the browser download as [browser-export.json](phase2a1-browser-evidence/browser-export.json). Re-selected that exported file through the same visible Import control. The log records schemaVersion 2 and structural retention of the tested nested unknown values after import, export and re-import. See [post-import screenshot](phase2a1-browser-evidence/json-after-import.png) and the machine-readable result log.

The file selection used Playwright's file-chooser API to supply an actual local JSON file to the opened browser control; it did not rely on the isolated VM harness from the previous report. Native dialog cancellation was tested separately below.

## Native chooser cancellation

In a headed Chrome context, first filled and saved a disposable project named `Cancel should preserve this`. Clicked Import JSON and verified that Windows opened a native `#32770` file-open dialog titled “Открытие”. Sent Escape keydown/keyup to that dialog. It closed; the file input remained empty; the draft remained unchanged and the project name remained in application state.

Evidence: [before cancellation](phase2a1-browser-evidence/native-cancel-before.png), [after cancellation](phase2a1-browser-evidence/native-cancel-after.png), and [native cancellation log](phase2a1-browser-evidence/native-cancel-result.json).

## Responsive and navigation checks

At each viewport, measured document/body width against `window.innerWidth` and saved a full-page screenshot:

| Viewport | Document/body width | Horizontal overflow | Result |
|---|---:|---|---|
| Desktop 1440 × 1000 | 1440 / 1440 | No | PASS |
| Tablet 1024 × 768 | 1024 / 1024 | No | PASS |
| Mobile 390 × 844 | 390 / 390 | No | PASS |

Evidence: [desktop](phase2a1-browser-evidence/responsive-desktop.png), [tablet](phase2a1-browser-evidence/responsive-tablet.png), [mobile](phase2a1-browser-evidence/responsive-mobile.png). The visible sidebar links were also clicked to enter Diagnostic and return to Constructor; both screens appeared and the imported project name remained available. See navigation results in `browser-results.json`.

## Runtime findings and scope

- Browser console errors: none. Unhandled page errors: none.
- No profile, navigation, import/export, cancellation, or responsive defect was observed in these scenarios.
- No application, test, package, checker, configuration, or SOURCE file was edited during this verification. No product fix is proposed.
- The run is an automated browser interaction in Chrome, not a human-operated mouse/keyboard acceptance session. Native chooser cancellation was performed against the headed Windows dialog; file selection used Playwright's file-chooser API with a real local JSON fixture.
- This report supplements the earlier Phase 2A.1 condition and regression reports with browser evidence; it does not rewrite their historical findings.
