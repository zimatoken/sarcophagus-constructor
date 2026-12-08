# Phase 1A — Architecture Decision Package Report v1.0

**Date:** 2026-11-25  
**Target:** `E:\sarcophagus-constructor\docs-app` (specifications stored under `docs/`)  
**Mode:** Architecture/specification only  
**Result:** Package prepared; every architecture decision remains proposed and requires owner approval.

## 1. Documents created

- `docs/UNIVERSAL_KNOWLEDGE_CORE_SPEC_v1.0.md`
- `docs/KNOWLEDGE_EPISTEMIC_MODEL_SPEC_v1.0.md`
- `docs/KNOWLEDGE_RELATIONSHIP_MODEL_SPEC_v1.0.md`
- `docs/MODULE_NAMESPACE_AND_COMPATIBILITY_SPEC_v1.0.md`
- `docs/KNOWLEDGE_OS_IMPORT_EXPORT_FORMAT_v1.0.md`
- `docs/KNOWLEDGE_QUALITY_MODEL_SPEC_v1.0.md`
- `docs/UNIVERSAL_KNOWLEDGE_DECISION_REGISTER_v1.0.md`
- `docs/REVISION_MODEL_PROPOSAL_v1.0.md`
- `docs/PHASE_1A_ARCHITECTURE_DECISION_PACKAGE_REPORT_v1.0.md`

## 2. Proposed architecture

The proposed core is a domain-neutral envelope (`sarcophagus.knowledge-core`, schema `1.0.0`) with project identity, nine epistemic kinds, separate verification/provenance/authority, evidence, explicit relationships, actions, namespaced extensions and recovery instructions. IDs are secure UUIDv4, unique across project entities; links must resolve. Unknown fields are retained and surfaced. No existing data shape is reinterpreted automatically.

The epistemic specification preserves the nine current values exactly and distinguishes classification from verification, source, support/challenge evidence and approver authority. AI cannot establish `VERIFIED`. The relationship specification defines allowed endpoint types and semantics; graph edges come only from valid stored relationships. The quality model separates completeness, evidence, verification, contradictions, dependency integrity and recovery readiness; it defines no aggregate truth score.

The proposed ZIP retains exactly four existing filenames. Canonical JSON is authoritative; both Markdown files are deterministic projections of the same snapshot. Import requires staging, validation, preview, backup, explicit apply and rollback. No current importer/exporter behavior is changed.

## 3. Compatibility findings

The Wizard draft and Knowledge OS storage can be preserved as raw legacy payloads, but their semantic conversion is not established. Existing templates are seed content, not reviewed knowledge. Existing KO kind values can be copied exactly, while verification, provenance, authority and evidence links cannot be synthesized. Existing Markdown cannot restore data omitted from it. No project-wide lossless semantic mapping is proven. Compatibility statuses and handling appear in the compatibility specification.

## 4. Module namespace resolution

Direct catalog comparison found identical ordered IDs M01–M30, while 29 of 30 names differ (M01 differs only by capitalization). Matching IDs are not evidence of matching meaning. All potential mappings require manual review. Preserve legacy IDs/definitions as `legacy:Mxx`; retain KO identifiers as raw legacy identifiers; assign new domain modules `ko-domain:v1/<slug>`. `library-v2.js` remains protected and unchanged.

## 5. Security design findings

Source review identified user/import-controlled text entering dynamic graph markup in `docs-app/knowledge-os.js`: `KOrenderGraph` builds SVG using `innerHTML` around lines 249, 294 and 367, with project name and kind values; recent-record markup around line 397 interpolates kind. The path includes persisted project input and shallow imported JSON (`KOimportData`, around lines 633–656), so values can survive reload and reach rendering. Potential impact is scriptable markup/DOM injection in the application origin. Exploitability was not tested in this phase. No code was changed.

Recommendation: render via DOM APIs (`textContent`, `createElementNS`), validate import shape/size/URLs and IDs, treat stored values as untrusted on every render. Isolated-browser tests must exercise hostile project name/kind/record/evidence strings including SVG foreignObject payloads, malformed/oversized JSON and dangling links; assert no executable nodes and no pre-approval persistence. These tests have not been run.

## 6. Revision recommendation

The proposal compares immutable snapshots, append-only events and a hybrid. Hybrid snapshots plus append-only events are recommended, but require separate owner approval for storage, retention, author trust, privacy/redaction, import authenticity and rollback semantics. No Revision is implemented or scheduled before that approval. No history may be inferred from existing data.

## 7. Roadmap with gates

| Phase | Scope and prerequisites | Expected files / tests | Data and regression risks | Acceptance / owner gate |
|---|---|---|---|---|
| 1A — architecture (this package) | Define models, compatibility, security and decisions | Nine docs; document consistency review | No runtime/data risk; preserve dirty worktree | Package complete; owner reviews/rejects individual proposals. |
| 1B — security and persistence foundation | Only after approval of security/persistence decisions; harden KO rendering and guarded storage without migration | `knowledge-os.js` and focused security/persistence tests | Stored hostile strings; preserve KO/Wizard keys and modes | Isolated-browser injection tests, storage failure tests, Wizard/Diagnost/KO regression; owner approves scope. |
| 1C — core validator and in-memory adapter | Approve schema/enums/relationship policy first; implement pure validation and serialization without writes | New core module and unit tests | Unknown field loss, mistaken mappings | Golden fixtures, round-trip and invalid reference tests; no persistent migration. |
| 1D — read-only compatibility preview | Depends on validator and approved mappings; inspect Wizard/KO/template/ZIP data | Import preview module/UI and fixtures | Privacy and false semantic mappings | All compatibility statuses visible; source untouched; owner approves importer design. |
| 1E — safe import/export | Depends on validated preview, backup/rollback strategy and storage transaction decision | Archive module/UI and adversarial tests | Overwrite, quota, interrupted apply | Four-file archive validation, verified backup and fault-injection rollback pass; explicit owner approval before write path. |
| 1F — quality reporting | Depends on accepted policy dimensions and thresholds | Quality evaluator and unit tests | Misleading score/denominators | Separate dimensions and explanations; completeness cannot mutate verification. |
| Revision — separately gated | No schedule until owner separately approves Revision proposal | Event/snapshot backend and replay tests | Irreversible privacy, storage and corruption risks | Explicit approval of semantics/storage/retention and recovery tests before implementation. |

Phase order is dependency-aware: security and preservation precede untrusted import or migration. No phase authorizes implementation without its listed owner gate.

## 8. Unresolved questions

1. Is project identity global across workspaces, or scoped to one local workspace?
2. Should domain tags be free-form, registered, or both?
3. What exact verifier roles and external verification sources are trusted?
4. Should ownership relations be stored explicitly or derived from collection membership?
5. What project/workspace selection model replaces the current single-project KO storage for multi-project archives?
6. Which transactional backend is acceptable: IndexedDB or an adapter abstraction?
7. What are archive size/count limits and accepted URL schemes?
8. Which domain rules determine required evidence and required fields?
9. Who approves individual module crosswalks and evidence type normalization?
10. For Revision, what retention, redaction, authorship trust and imported-history policy is acceptable?

Disagreements/open alternatives are not hidden: ownership storage, storage backend, multi-project import, semantic crosswalks and Revision policies remain unresolved.

## 9. Validation results and boundaries

Specifications use a shared schema version, field vocabulary, IDs, provenance and verification statuses; all nine classifications match the current UI inventory. Relationship endpoints/types agree with the quality and import/export contracts. The module crosswalk lists 30 rows and prohibits ID-only mapping. Compatibility statuses are explicit. Migration proposals require preservation and rollback; no migration is started.

This phase created documents only. No application code, tests, package/configuration, existing reports or data were edited; no dependencies were installed; no runtime tests or browser security tests were run. Prior dirty/untracked files were preserved. No commit, push or deployment was performed. Product test results in earlier reports are not re-claimed as Phase 1A execution.

## 10. Exact created files

Exactly the nine files listed in section 1 were created. The owner must review and approve/reject decisions before any implementation. **STOP — no runtime work has begun.**
