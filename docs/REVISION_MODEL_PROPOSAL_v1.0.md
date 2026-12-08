# Revision Model Proposal v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**  
**No Revision/history implementation is authorized.**

## 1. Models compared

| Model | Storage | Compare | Rollback | Retention / failure concerns |
|---|---|---|---|---|
| Immutable snapshots | Full project copy per save | Straightforward snapshot diff | Restore by selecting snapshot and writing a new current snapshot | Storage grows rapidly; interrupted snapshot write can corrupt latest pointer; simple recovery if checksummed. |
| Append-only event log | Initial state plus every mutation | Precise event sequence, harder materialized diff | Replay inverse/compensating events; schema changes complicate replay | Compact storage until long history; event loss/order/corruption can make all later state unusable; import IDs and idempotency are complex. |
| Hybrid snapshots + append-only events | Periodic full snapshot plus changes since it | Event-level detail and bounded replay | Restore snapshot and replay to chosen point; rollback is a new state, never erase history | More moving parts; requires atomic checkpoint, integrity hash, retention and recovery rules. |

## 2. Recommendation

Recommend a hybrid of immutable snapshots plus append-only change events, subject to separate owner approval. It balances readable restore points with change comparison and limits replay length. A rollback creates a new current state referencing the chosen point; it does not delete the later history. Until approved, current data has no revision history and no historical claims may be fabricated from current drafts, ZIPs or timestamps.

## 3. Required design before implementation

- **Stable identity:** entity UUIDs persist across revisions; edits do not mint new IDs. Event IDs are separately unique; imported history preserves source IDs and source namespace.
- **Atomicity:** event append and snapshot/checkpoint update need transactional storage or a write-ahead journal; localStorage multi-key updates are not assumed atomic. IndexedDB versus adapter remains unresolved.
- **Comparison:** show field/entity additions, edits, removals, provenance and verification changes, with explicit redaction semantics. Never infer author/reason.
- **Retention:** owner-configured policy, pinned recovery points, export before pruning, and a minimum recoverable checkpoint. No automatic deletion policy is proposed.
- **Interrupted writes:** detect incomplete event/checkpoint boundaries using sequence numbers and integrity hashes; restore last verified checkpoint and preserve corrupt bytes for recovery.
- **Imported history:** treat as untrusted; validate chain, schema and identities; namespace colliding IDs; never merge automatically or claim authenticity without signatures/trusted source.
- **Corruption recovery:** validate checksums and references, offer last known-good checkpoint, preserve the corrupt source, and require explicit user choice.
- **Privacy:** define sensitive-field redaction and retention before event logging, because immutable history retains deleted values.

## 4. Approval gate and tests

Before implementation, owner must approve event semantics, authorship/trust, storage backend, retention, rollback meaning, imported-history trust, privacy/redaction and backup format. Future acceptance tests must cover ordered replay, interrupted writes, hash failure, duplicate/out-of-order/imported event IDs, schema upgrades, restore as compensating current state, pruning with pinned checkpoints and quota exhaustion. Revision must not be scheduled before these decisions; it is excluded from the Phase 1A implementation roadmap until approval.

