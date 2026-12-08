# Phase 2A Foundation Integration Report v1.0

**Date:** 2026-11-24  
**Phase:** Foundation integration only  
**Verdict:** PASS WITH CONDITIONS

## Summary

The target now has an Obsidian Gold visual foundation and a sidebar shell connected to the existing v2 application. The original wizard, diagnostic mode, state, services, storage key and JSON envelope remain the application authority. No knowledge database, graph, migration, revision engine, backend, dependency or new persistence owner was introduced.

Unknown JSON properties are now retained opaquely by the existing normalizer and survive the target's v2 export serialization and draft save/restore path. Known target fields continue to use their existing validation and size bounds.

The integration is limited to presentation, navigation routing, data preservation, and related regression coverage. It does not import or merge the prototype module catalog.

## Baseline

See PHASE_2A_BASELINE_INVENTORY_v1.0.md for the pre-edit file inventory and Git status.

- TARGET and SOURCE resolved to distinct directories.
- TARGET branch: master.
- TARGET HEAD: 21f643ea642f1c4131c20d8bd6694a03c5b173ab.
- Baseline staged changes: none.
- Baseline modified files: docs-app/constructor-v2.js, docs-app/index.html, docs-app/styles.css.
- Baseline untracked files: the 13 documents listed in the baseline inventory. They were preserved.
- SOURCE had no .git directory; its Git branch/HEAD/status are unavailable. SOURCE was read-only throughout.

The three modified application files had substantial pre-existing edits. Phase 2A changes were applied additively; none of those earlier edits was reset, replaced wholesale or discarded.

## Pre-implementation findings

### Test count and framework

The test framework is Node.js built-in test runner, invoked by package.json script test as node --test tests/*.test.mjs. The only test file is tests/project.test.mjs. At baseline it contained 17 test declarations, resolving the reported 16/18/17 discrepancy for the then-current file. One new regression test was added for opaque fields through draft save/restore, bringing the post-change count to 18.

### Existing baseline test results

- npm test could not start in PowerShell because the system blocks npm.ps1 under its execution policy.
- npm.cmd test ran successfully as a command but reported 15 passed and 2 failed.
- Both failures were brittle source-boundary checks against pre-existing comments: the HTML comment mentioned constructor-v2.js before the script tag, and the generation test expected an exact Russian navigation marker that was absent from the current source text.
- The comments were corrected without changing application behavior or weakening assertions.

### Static checker

scripts/check.mjs expects docs-app/index-v2.html, which is absent. The actual v2 entry is docs-app/index.html, linked from root index.html and loading library-v2.js before constructor-v2.js. The checker also expects ../web/assets/icons/ and scans web/assets/icons/, neither of which exists. The current constructor resolves icons from assets/icons/ under docs-app/assets/icons/.

npm.cmd run check failed before and after integration at the first stale path, docs-app/index-v2.html. The checker was not modified because that correction is independent of Phase 2A.

### Module comparison

- The target JSON catalog and its v2 and legacy runtime copies each contain 30 records. Their IDs, names, type applicability, required flags and conditional-required rules match in the comparison performed.
- The reference also contains 30 IDs, but the prototype's display names differ for all 30 IDs. Its records are inline tuples and do not carry the target metadata or conditions. The catalogs are not semantically interchangeable.
- Target registry remains unchanged and authoritative. No reference module name, rule or data was merged.
- SOURCE has no separate module/component directory. It is a single HTML prototype with inline UI code and a schema; no independent JavaScript component package or dependency was available for reuse.

### Unknown JSON fields

Before Phase 2A, normalizeProjectData returned a rebuilt known-field object and discarded unknown top-level properties, unknown module keys and unknown entries in the optional maps.

The normalizer now starts from the parsed data and retains opaque members in typeSpecific, optional and optionalText while normalizing recognized fields. Recognized text still has the existing bounds; invalid values for recognized module keys are still rejected. The v2 export envelope and sarcophagus_draft_v2 storage key are unchanged. No automatic localStorage or prototype-data migration was added.

## Files changed

| File | Phase 2A change |
|---|---|
| docs-app/index.html | Added responsive sidebar shell; routes Constructor/Diagnostic to existing mode controls; links Import/Export to existing controls; labels Knowledge, Evidence, Graph and History as deferred; retained original wizard elements and script order. |
| docs-app/styles.css | Added Obsidian Gold tokens, typography, surfaces, shell/navigation styling, focus states and tablet/mobile rules; overrode dynamically rendered wizard cards so they use the same theme. |
| docs-app/constructor-v2.js | Preserved unknown JSON members during normalization; retained existing model validation and known-field limits; added a clear navigation boundary comment used by the existing source-level generator test. |
| tests/project.test.mjs | Updated the normalization expectation to match the approved opaque-preservation behavior and added save/restore/export round-trip coverage. Existing assertions were not weakened. |
| docs/PHASE_2A_BASELINE_INVENTORY_v1.0.md | New baseline inventory captured before application edits. |
| docs/PHASE_2A_FOUNDATION_INTEGRATION_REPORT_v1.0.md | This report. |
| docs/PHASE_2A_REGRESSION_REPORT_v1.0.md | New test and runtime verification record. |

The app files were already modified at baseline. This report distinguishes Phase 2A additions from the earlier working-tree changes.

## Files and areas left untouched

- SOURCE directory, including its schema, manifest, prototype, Phase 0 reports and historical backup.
- docs-app/library-v2.js, web/, src/templates/, src/examples/, src/prompts/, assets and all module catalog copies.
- scripts/check.mjs, scripts/serve.mjs, package.json, deployment workflow, and other configuration.
- Existing documentation, including all six Phase 1 reports and the pre-existing untracked architecture documents.
- Existing v2 storage key, JSON envelope, project field meanings, module IDs, profile rules and wizard progression.

No branch, commit, staged change, dependency, schema migration or user data was created or changed.

## Integration details

### Shell and navigation

The shell is presentation-only. The Constructor and Diagnostic navigation buttons click the original mode controls; Import/Export anchors to the existing JSON controls. Navigation does not keep a second project state or write storage. Deferred destinations are visibly marked and have no active route.

### Data preservation

For a supported target import, the normalized data object retains opaque unknown properties. The current v2 exporter serializes state.data inside the existing app/schemaVersion/exportedAt/data envelope. Draft save and restore use the same sarcophagus_draft_v2 key and preserve those properties through normalization.

This does not create a formal Obsidian Gold migration adapter. If a reference JSON is manually selected through the existing root-shaped importer, its unrecognized reference fields are carried opaquely; they are not mapped into target fields and the import UI does not provide a migration preview. Explicit cross-format migration remains deferred.

## Verification results

- Baseline: 15/17 existing tests passed; two source-marker checks failed as described above.
- Final: npm.cmd test — 18 tests, 18 passed, 0 failed.
- Static server: node scripts/serve.mjs started. Root, v2 HTML, CSS and constructor JS returned HTTP 200.
- Headless browser: responsive viewports checked at 390×844 and 1440×1100. At 390 px, viewport/document/body widths matched, shell/sidebar/main/container were 370 px, and the knowledge guide grid resolved to one column. At desktop width 1440 px, the shell and sidebar rendered at 1377 px and 244 px respectively, with no horizontal overflow beyond the scrollbar-adjusted client width.
- Headless navigation: clicking Diagnostic showed the existing diagnostic screen; clicking Constructor returned to the existing wizard and updated the navigation pressed state.
- Existing test cases cover module type coverage, generation, import validation, draft restoration and help behavior. Browser-level completion of every profile and file-picker import/export was not automated in this phase.
- npm.cmd run check — FAILS on the pre-existing missing path docs-app/index-v2.html. The stale icon paths remain documented and unmodified.
- Build/typecheck: not configured. package.json exposes start, test and check only; this project contains JavaScript, not TypeScript.

## Remaining risks and conditions

1. Static checker remains unusable until its stale paths are corrected in a separate reviewed change.
2. Full browser end-to-end completion across all four profiles and file-picker import/export remains unverified; current regression evidence combines source tests, headless shell interaction and HTTP serving.
3. Opaque preservation applies to unknown JSON values. Existing normalization still bounds recognized text fields and rejects malformed recognized module values.
4. The reference module labels and semantics are incompatible with the target registry; keep the target catalog unless a separately reviewed per-ID mapping is approved.
5. The source project has no Git metadata, so its provenance and pre-existing local changes cannot be independently established.

## Rollback instructions

Do not run git checkout, reset or restore against the three app files; they contained user modifications before Phase 2A.

To reverse only Phase 2A changes, remove the added app-shell/sidebar markup and its small navigation-routing script from docs-app/index.html, remove the Phase 2A Obsidian Gold token/shell/override blocks appended to docs-app/styles.css, restore the prior known-field-only construction in normalizeProjectData and remove the Phase 2A navigation marker in docs-app/constructor-v2.js, and restore the previous normalization assertion/remove the new test in tests/project.test.mjs. Keep all pre-existing working-tree changes. The three new Phase 2A reports/inventory are additive audit records and can remain.

## Final verdict

**PASS WITH CONDITIONS.** The shell, visual foundation, navigation routing and opaque JSON preservation are implemented. Existing v2 workflows and contracts remain the owner. The stale static checker and incomplete browser-level import/profile regression are the conditions attached to this foundation release.
