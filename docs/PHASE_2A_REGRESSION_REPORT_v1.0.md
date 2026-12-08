# Phase 2A Regression Report v1.0

**Date:** 2026-11-24  
**Test runner:** Node.js built-in test runner  
**Test file:** tests/project.test.mjs

## Baseline discrepancy

Before Phase 2A edits, tests/project.test.mjs had 17 test declarations. This resolves the prior count discrepancy for the baseline file: the historical inventory states 16 and the current Phase 0 inventory states 18, but direct inspection found 17.

The first npm test command was blocked because PowerShell selected npm.ps1 and script execution is disabled. Using npm.cmd avoided that shell policy without changing project settings.

## Baseline execution

Command: npm.cmd test

Result: 15 passed, 2 failed, 17 total.

The failures were:
- The page-order test found the literal constructor-v2.js name inside a page comment before the actual script tag, so its indexOf check reported the wrong order even though the script tags were correctly ordered.
- The FULL-generation source extraction expected a correctly encoded navigation marker that was missing from the modified source comments.

The application logic assertions did not fail. The two marker issues were fixed with comment-only changes; test assertions were not weakened.

## Post-change execution

Command: npm.cmd test

Result: 18 passed, 0 failed, 18 total.

The count increased by one because Phase 2A added a regression test for unsupported data persistence. The existing normalization test was updated because its old assertion explicitly expected an unknown module key to be discarded, contrary to the Phase 2A preservation requirement.

Additional coverage verifies:
- Unknown root properties survive normalization.
- Unknown module keys and optional-map members survive normalization.
- The v2 JSON envelope serialization retains opaque extension content.
- Draft save and restore through a localStorage mock preserve nested unknown fields.
- Existing complex draft restoration test continues to pass.

The tests do not use a user's browser storage. The mocked storage prevents reading or changing local user data.

## Static check

Command: npm.cmd run check

Result: failed before and after the integration at scripts/check.mjs line 19 because docs-app/index-v2.html does not exist. The current entry is docs-app/index.html. Further stale icon expectations are web/assets/icons/ and ../web/assets/icons/; actual icons are in docs-app/assets/icons/ and constructor references assets/icons/.

The checker was not changed because repairing it is outside the necessary Phase 2A implementation scope.

## Runtime and responsive checks

- Command: node scripts/serve.mjs.
- HTTP GET checks for /, /docs-app/index.html, /docs-app/styles.css and /docs-app/constructor-v2.js each returned 200.
- Chrome headless rendering was inspected at 1440×1100 and 390×844.
- At 390 px, document and body widths matched the viewport; shell, sidebar, main column and app card fit the 370 px content width; guide layout uses one column.
- At 1440 px, the sidebar and content shell rendered side by side; document width stayed within the scrollbar-adjusted viewport.
- Browser-side navigation exercised Diagnostic then Constructor and confirmed the original view controls responded.

No automated browser walk completed the wizard, all four profile submissions, or file chooser import/export. Existing source-level tests cover module types, required module behavior, generated SHORT/FULL content, JSON validation and draft restoration.

## Build and typecheck

package.json provides start, test and check scripts. There is no build or typecheck script and no TypeScript source, so these checks are not configured and were not run.

## Assessment

Regression suite is green after updating it to assert the newly required preservation behavior. The project static checker remains red for its pre-existing stale path. Full browser workflow regression remains a later verification item.

## Diff hygiene note

git diff --check reports trailing whitespace in modified application files. The affected hunks belong to the substantial pre-existing working-tree edits recorded in the baseline; Phase 2A did not normalize those unrelated lines. The newly added Phase 2A hunks contain no trailing whitespace. This preserves the user's existing edits without broad reformatting.
