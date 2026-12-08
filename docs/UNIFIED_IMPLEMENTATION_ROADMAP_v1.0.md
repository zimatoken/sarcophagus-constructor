# Unified Implementation Roadmap v1.0

**Date:** 2026-11-24. **Status:** proposal only; no implementation authorized.

| Stage | Scope/dependencies | Acceptance criteria | Rollback point |
|---|---|---|---|
| 0. Owner gate/baseline | Approve Phase 1; inspect target diffs and pre-existing untracked docs; identify baseline without cleanup. | Written authorization; changes inventoried and preserved. | Stop before edits. |
| 1. Contract freeze | Compare JSON module source and both runtime libraries; define v2 fixtures, extension schema, IDs, relations, bounds and unknown-data policy. | Differences by ID/rule documented; import/export contracts reviewed. | Retain current v2 model and defer new persistence. |
| 2. Service boundaries | Thin facade over existing state, modules, templates, wizard, generation, storage and JSON behavior. Reconcile stale check paths as separate reviewed work. | Existing workflow behavior retained; source and browser verification pass. | Revert isolated facade; original app remains. |
| 3. Visual adaptation | Add theme, navigation and cards inside target app, routed to services. | Five stages, A-D rules, help, optional fields, diagnostic and outputs usable; responsive and keyboard review passes. | Revert shell/style changes. |
| 4. Knowledge/evidence extension | Add versioned data contract, validation, CRUD, relations and import/export round-trip. | Legacy data preserved; extension survives save/reload/export; invalid data reported. | Disable extension writes; restore from retained snapshot/export. |
| 5. Migration/recovery | Format detection, candidate parse, preview, loss report, snapshot, explicit confirmation, recoverable commit. | Failure/cancel leaves active draft unchanged; success reversible; original and unsupported values recoverable. | Do not commit candidate or restore snapshot. |
| 6. Export features | Define extension-preserving JSON and legacy projection; consider real ZIP only if approved. | Explicit loss report; supported JSON round-trips; any ZIP opens and passes integrity check with documented members. | Keep current individual downloads. |
| 7. History/advisory quality | Add revisions, restore/diff and quality cues after semantics and retention approved. | Snapshots recoverable; findings advisory and evidence-linked. | Disable advisory service; retain recoverable snapshots. |

## Dependency rationale

Freeze contracts before UI encodes new fields. Put a thin service boundary in place before a sidebar so both old and new views use one state owner. Knowledge CRUD precedes a graph. Migration preview and recovery precede prototype imports. Revision history follows stable IDs and edit semantics. ZIP follows a defined export contract.

## Phase 2 entry conditions

Owner approval; review of target's existing modifications and untracked docs; module catalog reconciliation; approved extension and migration/loss/recovery policies; agreed fixtures and verification matrix. This roadmap does not authorize any stage.
