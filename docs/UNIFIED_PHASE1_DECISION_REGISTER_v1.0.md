# Unified Phase 1 Decision Register v1.0

**Date:** 2026-11-24. Recommendations are for owner review, not implementation authorization.

Confidence describes source evidence, not implementation completeness.

| ID | Decision | Status | Confidence | Rationale / open point |
|---|---|---|---|---|
| D01 | Keep E:\sarcophagus-constructor as the only product and compatibility authority. | PROPOSED | VERIFIED | Target runtime exists; reference manifest labels prototype. |
| D02 | Retain target root/docs-app entry and v2 runtime. | PROPOSED | VERIFIED | Existing primary path. |
| D03 | Preserve web/ as separate legacy surface pending compatibility review. | PROPOSED | PARTIALLY_VERIFIED | Files exist; full consumer requirements unknown. |
| D04 | Preserve v2 JSON envelope and sarcophagus_draft_v2 key. | PROPOSED | VERIFIED | Current source defines them. |
| D05 | Treat numeric target v1 and reference string "1.0" as different formats. | ACCEPTED FOR REVIEW | VERIFIED | Different envelopes and models. |
| D06 | Target registry remains authoritative for M01-M30 and rules. | PROPOSED | PARTIALLY_VERIFIED | Three catalog copies not yet diffed. |
| D07 | Do not replace target catalog with prototype tuples. | ACCEPTED FOR REVIEW | VERIFIED | Tuples omit target metadata/rules. |
| D08 | Adapt reference visual language into target UI. | PROPOSED | VERIFIED | Both UI structures observed; accessibility review pending. |
| D09 | UI calls services and owns no parallel data/storage. | PROPOSED | VERIFIED | Target constructor owns state; prototype directly mutates its own model. |
| D10 | Add knowledge/evidence through separately versioned additive contract. | OPEN | VERIFIED | Absent from base target model; Phase 0 shape is a sketch. Decide extension versus companion file. |
| D11 | Preserve unknown data or report its recovery location. | PROPOSED | VERIFIED | Target normalizer drops unknown fields. |
| D12 | Migration requires signature detection, candidate, validation, preview, confirmation and recovery. | PROPOSED | VERIFIED | Prototype import is loose; target lacks automatic snapshot evidence. |
| D13 | Treat evidence as provenance/user input, not truth proof. | PROPOSED | VERIFIED | Prototype records source/result only. |
| D14 | Defer graph, contradiction, quality scoring and revision history. | PROPOSED | VERIFIED | Complete implementation not found. |
| D15 | Do not label delimiter text as ZIP; real ZIP is optional future work. | ACCEPTED FOR REVIEW | VERIFIED | Reference bundle downloads .txt. |
| D16 | Keep static/offline-friendly deployment; no new framework without need. | PROPOSED | PARTIALLY_VERIFIED | Vanilla static project; browser offline behavior not exercised. |
| D17 | Review and preserve target's existing modifications before Phase 2. | REQUIRED CONDITION | VERIFIED | Three modified app files and seven pre-existing untracked docs recorded. |
| D18 | Do not claim checks passed; none were run. | ACCEPTED | VERIFIED | Checker also has stale path expectations. |
| D19 | Reference Git provenance/status is unknown. | OPEN | VERIFIED | No .git directory. |
| D20 | Confirm actual encodings before copying/reworking displayed mojibake. | REQUIRED CONDITION | PARTIALLY_VERIFIED | PowerShell displayed mojibake; full byte-level audit not done. |

## Owner decisions still needed

1. Knowledge/evidence in a versioned v2 extension or companion file?
2. Is HYPOTHESIS a kind, or an ASSUMPTION status?
3. ID scope, relations, edit/delete, timestamps, revisions and retention?
4. How preserve extension data in legacy v2 export?
5. Should sarcophagus-v3 be an explicit user-selected import source?
6. Which quality findings are advisory, and what constitutes evidence verification?
7. Is real ZIP in scope; what files and naming rules?
8. Is web/ an active compatibility requirement?
9. What implementation baseline should be used with current local changes?

## Rejected/deferred alternatives

- Replacing target with prototype: rejected; loses target behavior and compatibility.
- Directly importing prototype root object: rejected; incompatible data model.
- Replacing rich module registry with tuples: rejected; loses rules and fields.
- Automatically migrating localStorage keys: deferred pending selection, preview and recovery.
- Silently omitting knowledge from legacy export: rejected.
- Claiming schema enforcement from schema-file presence: rejected; prototype does not invoke it.
- Adding framework/dependency just for visual integration: deferred; no need established.

## Final decision

**APPROVED WITH CONDITIONS.** Preserve the target runtime and contracts, adapt presentation, add versioned knowledge services behind a compatibility boundary, and migrate explicitly with loss reporting and recovery. Satisfy the conditions in the architecture review before Phase 2. This is not implementation approval.
