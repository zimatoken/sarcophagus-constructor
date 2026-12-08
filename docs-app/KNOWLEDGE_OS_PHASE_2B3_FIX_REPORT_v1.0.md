# Sarcophagus Constructor — Phase 2B.3 Targeted Fix Report

**Date:** 2026-11-25  
**Target:** `docs-app`  
**Verdict:** **PASS** — both defects fixed and browser regressions passed.

## Causes and fixes

### Fix 1 — Knowledge OS navigation

**Cause:** The sidebar button had `data-shell-click="modeKnowledgeOS"`, but lacked `id="modeKnowledgeOS"`. The shell delegated by looking up that ID, and `constructor-v2.js` attached its direct handler to the same missing ID. Consequently, the visible control did nothing.

**Fix:** Added `id="modeKnowledgeOS"` to the existing button. Updated the existing delegation to skip forwarding when the event target is already the looked-up target. This lets the button's direct handler run once and prevents recursive/double dispatch. The existing handler and mode architecture remain in place; `aria-pressed` and active sidebar state are retained.

### Fix 2 — JSZip availability

**Cause:** The browser requested `https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js`, and Chromium reported `net::ERR_NETWORK_ACCESS_DENIED`. No local JSZip copy or installed project dependency existed (`npm.cmd ls --depth=0` was empty).

**Fix:** Vendored the official standalone browser distribution from the npm package `jszip@3.10.1` and removed the runtime CDN dependency. The local script sets a success flag on load and an error flag plus console diagnostic on failure. ZIP export now requires `typeof JSZip === 'function'`; if the local file fails to load, it displays an explicit error and does not claim to create an archive.

The browser bundle is at `docs-app/vendor/jszip-3.10.1/jszip.min.js`. The package metadata and complete `LICENSE.markdown` are included alongside it. The package license is `(MIT OR GPL-3.0-or-later)`. The package tarball SHA-256 was `5117F4A2A645AEB307BF3B829C575AD58135CC97E75291E594532AB5B5B21B23`. The license is the package's original license file; see the [official JSZip v3.10.1 license](https://github.com/Stuk/jszip/blob/v3.10.1/LICENSE.markdown).

## Changed files

- `docs-app/index.html` — navigation target ID, recursion guard, local JSZip script and load/error handlers.
- `docs-app/knowledge-os.js` — truthful `typeof JSZip === 'function'` guard and offline-specific export error.
- `docs-app/vendor/jszip-3.10.1/jszip.min.js` — official standalone JSZip 3.10.1 browser bundle.
- `docs-app/vendor/jszip-3.10.1/LICENSE.markdown` — original license text.
- `docs-app/vendor/jszip-3.10.1/PACKAGE.json` — package version/license metadata.
- `docs-app/KNOWLEDGE_OS_PHASE_2B3_FIX_REPORT_v1.0.md` — this report.

No model, ZIP entry, Wizard architecture, Diagnost logic, or mode-switching architecture was changed. No dependencies were installed, and no commit, push, or deploy was performed.

## Test results

### Automated project checks

- `npm.cmd test` — **PASS**, 26/26 tests.
- `npm.cmd run check` — **PASS**, four JavaScript files parsed, 30 unique modules, icon path valid.
- `node --check` — **PASS** for `docs-app/knowledge-os.js` and the vendored JSZip bundle.
- A direct VM load of the bundle returned `typeof JSZip === 'function'` and `JSZip.version === '3.10.1'`.

### Browser regression tests

Chrome 158.0.8127.37 with Playwright 1.57.0, using a new temporary context against the local `docs-app` server. At context start both requested storage keys were absent. Test fixtures were created only in this temporary context; no user browser profile was opened, and raw storage values were not included in this report.

| Scenario | Result | Evidence |
|---|---|---|
| Wizard → Knowledge OS → Wizard | **PASS** | Knowledge OS opened; its sidebar `aria-pressed` became `true`; Wizard returned at the same stage with M03 selected and the fixture draft retained. |
| Diagnost → Knowledge OS → Diagnost | **PASS** | Diagnost generated a recommendation; Knowledge OS opened; Diagnost returned with its result intact. |
| Storage isolation | **PASS** | Wizard storage SHA-256 fingerprint remained unchanged during Knowledge OS operations; the separate Knowledge OS key was written. No storage contents were logged. |
| Knowledge OS persistence | **PASS** | Project fixture, two FACT records, and one evidence record remained after page reload and reopening Knowledge OS through the visible UI. |
| Knowledge Graph | **PASS** | Empty state rendered. Graph showed 3 nodes after the first FACT and edge counts of 2, 3, and 4 after first fact, second fact, and evidence. Edges matched the project/type/item/evidence structure with no unrelated cross-links. |
| ZIP export | **PASS** | `typeof JSZip === 'function'`, version 3.10.1. Browser downloaded a real ZIP containing `SHORT_CAPSULE.md`, `FULL_SARCOPHAGUS.md`, `KNOWLEDGE_CORE.json`, and `README.txt`. JSON parsed successfully and exported fixture content matched Knowledge OS data. |
| Five mode-switch cycles | **PASS** | Five Wizard → Diagnost → Knowledge OS cycles completed; expected mode visibility and Knowledge OS `aria-pressed` state held on every cycle. |
| Duplicate handler check | **PASS** | Event listener registrations on stable Knowledge OS controls remained 29 before and after the five cycles. One field input caused exactly one Knowledge OS storage write. `KOinitialized` remained true. |
| Real local script load error | **PASS** | A separate test context deliberately failed the local JSZip request. `requestfailed` fired, the script `onerror` flag became true, `JSZip` remained undefined, and export displayed the explicit load error without creating a ZIP. No page exception occurred. |

The normal browser run had zero uncaught page errors and zero console errors. The forced missing-file test intentionally produced one failed resource request and the expected export alert; it produced no uncaught page exception.

## Protected-file checksums

SHA-256 before and after the changes matched for each protected file:

| File | SHA-256 |
|---|---|
| `docs-app/constructor-v2.js` (Wizard/Diagnost runtime) | `940B0504C5CDBCC30BDCFA2FFF5B185F3C3ED70D6BF6501C5A40623B917FDD96` |
| `docs-app/library-v2.js` | `42B2EF20F2EDE23710F004F7A064109B7720AAC7F293F7D2BED5D9E3DA7FF93F` |
| `web/v3/app.js` | `EC580F9A6CC966F0227356699FE862680CECB48B74B0F07BCD8577BC9443CACE` |
| `web/v3/index.html` | `CC27BCE544D3D77014AA7D796931B4A6D51B848954114D182B6F725D13AD7A0D` |
| `web/v3/styles.css` | `B05366EBC737C8BB71B93D01104819DBAFC63D3A16A321867DDAAE9A7FE0A0A2` |

The working tree had pre-existing modified and untracked files before this task. They were not reverted or removed. Branch remains `master`; HEAD remains `21f643ea642f1c4131c20d8bd6694a03c5b173ab`.

## Remaining limitations

- The local bundle removes the CDN network dependency, but the application still requires the vendored JSZip file to be present and served correctly. The tested `onerror` and export alert cover that failure.
- Browser acceptance used a fresh temporary profile, not the user's persistent browser profile, by design.

**Stop:** targeted fixes and requested verification are complete. No further changes were made.
