# Unified Component Mapping v1.0

**Date:** 2026-11-24. Classification applies to a proposed future integration; no code was changed.

KEEP means preserve target behavior. ADAPT means retain responsibility with changed presentation or explicit adapter. MERGE means reconcile overlapping inputs under target semantics. REPLACE means do not carry the reference implementation forward as a second runtime. DEFER means future capability pending a contract.

| Component | Source path | Target owner/destination | Class | Evidence and action |
|---|---|---|---|---|
| Product entry | Target index.html | Keep root link to docs-app/index.html | KEEP | Current primary entry. |
| Main app page | Target docs-app/index.html | Same app page with adapted shell | ADAPT | Preserve controls, stages and script order. |
| State/workflow | Target docs-app/constructor-v2.js | Existing application service/facade | KEEP | Owns wizard, state, diagnostic, validation, save, import/export and generation. Review pre-existing diff first. |
| Styles | Target docs-app/styles.css | Same stylesheet | ADAPT | Add selected palette/layout incrementally; preserve help/status/focus behavior. |
| Rich module registry | Target docs-app/library-v2.js | Canonical runtime registry pending reconciliation | KEEP | Retain metadata and required/conditional rules. |
| Module source JSON | Target src/templates/module-library.json | Authoring source candidate | MERGE | Compare by ID against both runtime libraries before choosing generation workflow. |
| Legacy app | Target web/index.html, constructor.js, library.js, styles.css | Separate v1 compatibility surface | KEEP | Do not remove before legacy behavior and consumers are reviewed. |
| Built-in templates/examples/help | Target constructor-v2.js, src/templates, src/examples, src/prompts | Existing template/help services | KEEP | Preserve examples, contextual HELP_TEXTS, prompts and user workflows. |
| Wizard/interview | Target stage renderers 0-4 and diagnostic mode | Existing workflow service called by new navigation | KEEP/ADAPT | No parallel form state; maintain validation and save semantics. |
| Markdown generation | Target generateMarkdown and download/copy controls | Existing generator called by builder screen | KEEP | Preserve SHORT/FULL behavior. |
| JSON import/export | Target validateImportedProject, normalizeProjectData, exportProjectJSON | Compatibility service | ADAPT | Preserve v2 envelope; extension needs explicit adapter and loss reporting. |
| Draft storage | Target saveDraft/loadDraft and sarcophagus_draft_v2 | Repository adapter | KEEP/ADAPT | UI must not own direct writes. |
| Target assets | Target docs-app/assets | Existing asset paths | KEEP | Preserve. web/assets is absent despite stale checker reference. |
| Reference theme/cards | Source index.html inline CSS | Target docs-app/styles.css | ADAPT | Recreate visuals; do not replace target runtime. |
| Reference dashboard/navigation | Source index.html sidebar/pages | Target app views | ADAPT | Navigation routes into target services. |
| Simplified module tuples | Source index.html MODULES array | View model from target registry | MERGE | Candidate display copy only; not canonical data. |
| Knowledge/evidence CRUD | Source index.html inline functions | New knowledge/evidence services and views | ADAPT/DEFER | Prototype creates/displays records only. Define relationships, edits, deletion, provenance and history first. |
| Knowledge schema | Source KNOWLEDGE_CORE.schema.json | Versioned extension schema | ADAPT/DEFER | Draft input, incomplete constraints, not enforced by prototype. |
| Prototype local storage | Source key sarcophagus-v3 | Explicit migration reader only | REPLACE | Never become target's active store or migrate automatically. |
| Prototype importer | Source inline import handler | Format-specific compatibility adapter | REPLACE | Loose project/meta check is not safe validation. |
| “ZIP” bundle | Source bundle() text delimiter output | No existing destination; possible future archive service | REPLACE/DEFER | It is a .txt, not a ZIP. |
| Knowledge graph | Reference concept/markup | Relationship-backed graph view | DEFER | No relationship model or verified data-driven graph. |
| Revision/history/restore | Neither runtime | Revision service/repository | DEFER | Define snapshot, diff, retention and restore first. |
| Quality/contradiction engine | Architecture proposals only | Advisory knowledge service | DEFER | No working truth-validation engine. |
| AI assistant panel | Reference visual concept; target prompts and AI handover artifacts | UI over existing artifacts only | ADAPT/DEFER | No embedded AI service/API verified. |
| Tests/scripts/config/deploy | Target tests, scripts, package.json, workflow | Existing project infrastructure | KEEP | No new framework/dependency justified. Checker has stale paths. |

## Suggested order

1. Review target changes and compare all three module catalogs.
2. Freeze extension, import/export and unknown-data policies.
3. Adapt presentation around the existing services.
4. Add knowledge/evidence services only after contract approval.
5. Add previewable migration and recovery.
6. Consider graph, revision, quality checks and genuine ZIP only with defined acceptance criteria.
