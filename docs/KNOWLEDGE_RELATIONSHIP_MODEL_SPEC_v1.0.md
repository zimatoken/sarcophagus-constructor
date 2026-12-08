# Knowledge Relationship Model v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**

**Owner operating rule (Phase 1B, decisions P1-02–P1-05):** Ownership is determined by collection membership — `project.records`, `project.evidence`, and `project.actions` belong to the containing PROJECT, which is the root entity. HAS_* relationships are not a mandatory ownership mechanism; no ownership cardinality enforcement is introduced; no ownership migration is performed. This operating rule records current behavior and does not approve this specification's explicit-ownership proposal (§2), which remains PROPOSED — OWNER APPROVAL REQUIRED.

## 1. Relationship entity

Every semantic edge is a stored relationship entity with `id` (UUIDv4), `source` and `target` typed endpoints, `type`, optional human-readable `description`, `provenance`, `createdAt`, and `validation` (`DRAFT`, `VALIDATED`, `REJECTED`). The endpoint shape is `{ "entityType": "PROJECT|KNOWLEDGE|EVIDENCE|ACTION", "id": "<UUID>" }`. `KNOWLEDGE` includes any epistemic kind, including a decision. Project and entity IDs share the project-wide uniqueness domain. Every reference must resolve within the same portable project.

## 2. Proposed relationship registry

| Type | Source → target | Cardinality and validation |
|---|---|---|
| `HAS_KNOWLEDGE` | PROJECT → KNOWLEDGE | One project may contain many; each record has at most one owning project in an envelope. |
| `HAS_EVIDENCE` | PROJECT → EVIDENCE | One project may contain many; each evidence has at most one owning project. |
| `HAS_ACTION` | PROJECT → ACTION | One project may contain many; each action has at most one owning project. |
| `SUPPORTS` | EVIDENCE → KNOWLEDGE | Many-to-many; evidence must be active for current support coverage. |
| `CHALLENGES` | EVIDENCE → KNOWLEDGE | Many-to-many; preserve alongside support, do not auto-resolve conflict. |
| `DEPENDS_ON` | KNOWLEDGE/ACTION → KNOWLEDGE/ACTION | Many-to-many; no self-reference; cycles are allowed but surfaced for review unless a future policy rejects them. |
| `CONTRADICTS` | KNOWLEDGE ↔ KNOWLEDGE | Symmetric; canonical endpoint ordering prevents duplicate reversed edges; no self-reference. |
| `AFFECTS` | KNOWLEDGE(kind=DECISION) → KNOWLEDGE/ACTION | Many-to-many; source must be a decision record. |
| `RELATED_TO` | KNOWLEDGE ↔ KNOWLEDGE | Symmetric, no self-reference; use only when a more precise type does not apply. |
| `IMPLEMENTS` | ACTION → KNOWLEDGE | Many-to-many; action implements the target record. |

An implementation may also define `HAS_*` containment by collection membership rather than edges; it must choose one representation consistently. The proposal uses explicit ownership relationships in the portable model, with validation ensuring exactly one owner for each top-level record. Visual grouping by kind is not a semantic relationship.

## 3. Graph contract

Graph edges derive only from stored relationships passing endpoint, type, uniqueness and validation checks. Invalid or dangling relationships are reported in import preview and excluded from graph rendering; they are not silently repaired or synthesized. Existing Knowledge OS graph edges (project→kind buckets, bucket→sampled records, project→module/evidence counts) are inferred display groupings, not stored semantic links and cannot be migrated as relationships. The graph must be honest about isolated nodes and must not display fictional links.

## 4. Validation and open decisions

IDs are UUIDv4 and project-wide unique; relation IDs are unique too. Allowed endpoint pairs are exactly those in the registry. `CONTRADICTS`/`RELATED_TO` canonical order uses lexical UUID order. Timestamps are ISO-8601 UTC. `DRAFT` can be preserved but is not rendered as an asserted edge; only `VALIDATED` relationships render. Whether owner links are stored or derived from collection membership is a schema decision requiring approval; the current proposal retains explicit ownership for portable integrity.

Future tests must cover allowed/forbidden endpoint pairs, duplicate and dangling IDs, symmetry/canonicalization, excluded drafts, rejected relations, evidence effects, and graph parity against stored valid edges. No implementation or graph test was run in this specification phase.

