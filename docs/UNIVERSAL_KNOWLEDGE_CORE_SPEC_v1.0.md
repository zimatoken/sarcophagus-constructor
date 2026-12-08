# Universal Knowledge Core — Canonical Model v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**  
**Scope:** Architecture only. This specification does not authorize runtime changes or data migration.

## 1. Goals and boundaries

The Core is a portable, domain-neutral representation of project knowledge. Projects need no industry template. Domain-specific data belongs in namespaced, data-only extensions. The Core preserves the current Wizard, Diagnost, Knowledge OS, templates, local-storage keys, ZIP behavior, all A/B/C/D profiles and all legacy module meanings. It does not reinterpret or migrate them.

The canonical envelope uses `formatId: "sarcophagus.knowledge-core"` and semantic `schemaVersion: "1.0.0"`, independent of application versions. A project contains stable identity, domain/context/objectives, recovery guidance and timestamps. Typed collections contain records, evidence, relationships and action items. Decisions, constraints, risks, questions, plans and dependencies are represented as knowledge records or explicit relationships, not parallel competing stores.

## 2. Required and optional fields

Required envelope fields: `formatId`, `schemaVersion`, `exportedAt`, `project`, `records`, `evidence`, `relationships`, `actions`, `extensions`, `recovery`. Required project fields: `id`, `name`, `createdAt`, `updatedAt`. Required record fields: `id`, `kind`, `content`, `verification`, `provenance`, `createdAt`, `updatedAt`. Required evidence fields: `id`, `type`, `status`, `provenance`, `createdAt`. Required relationship fields are specified in the relationship model. Required action fields: `id`, `title`, `status`, `provenance`, `createdAt`, `updatedAt`.

Optional project fields include `description`, `domainTags`, `objectives`, `context`, `legacyProfile`, and project-level recovery instructions. Optional record fields include `confidence`, `decision`, `constraint`, `risk`, and namespaced extensions. Optional evidence fields include locator, captured time, method, result and limitations. Unknown fields must be preserved as raw JSON and surfaced in preview; they must never be silently discarded. `extensions` is an object keyed by reverse-domain or domain/version namespace, e.g. `agriculture.v1`; extension values are data only, never executable code.

`kind` is one of the nine current Knowledge OS values: `FACT`, `ASSUMPTION`, `PLAN`, `UNKNOWN`, `DECISION`, `REQUIREMENT`, `CONSTRAINT`, `RISK`, `QUESTION`. A decision record remains `kind: "DECISION"`; its optional `decision` payload may contain options, rationale, status, and approving authority. A constraint or risk may use kind plus optional structured details. An action is a task/plan with status and optional due date; no current data is automatically converted into one.

Verification status is independent of kind: `UNVERIFIED`, `SUPPORTED`, `VERIFIED`, `CHALLENGED`, `DISPUTED`, `REJECTED`, `REVIEW_REQUIRED`, `SUPERSEDED`. Only an authorized human owner/delegate or explicitly trusted external verifier may set `VERIFIED`; AI suggestions cannot. Missing legacy verification is `UNVERIFIED` or explicitly `UNSPECIFIED_LEGACY`, never inferred.

## 3. Identifiers, provenance and references

Entity IDs are UUIDv4 strings generated from a cryptographically secure random source and unique across all entity collections within one project. If secure generation is unavailable, creation must fail rather than use a weak fallback. Module identifiers are namespaced strings and are not entity IDs. Legacy `M01`…`M30` identifiers remain in their legacy namespace.

Every relationship endpoint is `{ "entityType": <allowed type>, "id": <entity UUID> }`. Validation rejects duplicate IDs, self-relations where prohibited, dangling endpoints, invalid endpoint/type combinations and malformed timestamps. Import validation runs on a staged copy before any apply. Provenance records origin/actor and optional source/attribution; absent legacy attribution is marked `UNSPECIFIED_LEGACY`, not fabricated.

## 4. Complete illustrative JSON

This example is a proposed shape, not a migration recipe. It illustrates a domain-neutral project, a verified fact with human authority and evidence, an unverified assumption, an unknown, a decision, a relation, an action, recovery guidance and a domain extension.

```json
{
  "formatId": "sarcophagus.knowledge-core",
  "schemaVersion": "1.0.0",
  "exportedAt": "2026-01-15T12:00:00.000Z",
  "project": {
    "id": "11111111-1111-4111-8111-111111111111",
    "name": "Example project",
    "description": "A domain-neutral illustrative project.",
    "domainTags": ["general"],
    "objectives": ["Preserve reviewed project knowledge"],
    "context": {"locale": "en"},
    "createdAt": "2026-01-01T09:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z"
  },
  "records": [
    {
      "id": "22222222-2222-4222-8222-222222222222",
      "kind": "FACT",
      "content": "The pilot contains three reviewed sample records.",
      "verification": {"status": "VERIFIED", "authority": {"type": "HUMAN", "id": "owner"}, "reviewedAt": "2026-01-15T10:00:00.000Z"},
      "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN", "actorId": "owner"},
      "createdAt": "2026-01-02T09:00:00.000Z",
      "updatedAt": "2026-01-15T10:00:00.000Z"
    },
    {
      "id": "33333333-3333-4333-8333-333333333333",
      "kind": "ASSUMPTION",
      "content": "The proposed workflow will reduce review time.",
      "verification": {"status": "UNVERIFIED"},
      "provenance": {"origin": "AI_SUGGESTION", "actorType": "AI"},
      "createdAt": "2026-01-03T09:00:00.000Z",
      "updatedAt": "2026-01-03T09:00:00.000Z"
    },
    {
      "id": "44444444-4444-4444-8444-444444444444",
      "kind": "UNKNOWN",
      "content": "Whether offline recovery is required remains unknown.",
      "verification": {"status": "UNVERIFIED"},
      "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN"},
      "createdAt": "2026-01-04T09:00:00.000Z",
      "updatedAt": "2026-01-04T09:00:00.000Z"
    },
    {
      "id": "55555555-5555-4555-8555-555555555555",
      "kind": "DECISION",
      "content": "Use a review-before-apply workflow for future imports.",
      "decision": {"status": "PROPOSED", "options": ["Immediate apply", "Review before apply"], "rationale": "Allows inspection and backup before writes."},
      "verification": {"status": "UNVERIFIED"},
      "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN"},
      "createdAt": "2026-01-05T09:00:00.000Z",
      "updatedAt": "2026-01-05T09:00:00.000Z"
    }
  ],
  "evidence": [{
    "id": "66666666-6666-4666-8666-666666666666",
    "type": "INSPECTION_NOTE",
    "source": {"uri": "urn:example:pilot-review-1"},
    "capturedAt": "2026-01-15T09:30:00.000Z",
    "result": "Three sample records were counted in the reviewed pilot.",
    "status": "ACTIVE",
    "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN", "actorId": "owner"},
    "createdAt": "2026-01-15T09:30:00.000Z"
  }],
  "relationships": [{
    "id": "77777777-7777-4777-8777-777777777777",
    "source": {"entityType": "EVIDENCE", "id": "66666666-6666-4666-8666-666666666666"},
    "target": {"entityType": "KNOWLEDGE", "id": "22222222-2222-4222-8222-222222222222"},
    "type": "SUPPORTS",
    "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN", "actorId": "owner"},
    "createdAt": "2026-01-15T10:00:00.000Z",
    "validation": "VALIDATED"
  }],
  "actions": [{
    "id": "88888888-8888-4888-8888-888888888888",
    "title": "Ask pilot users about offline recovery",
    "status": "OPEN",
    "provenance": {"origin": "USER_INPUT", "actorType": "HUMAN"},
    "createdAt": "2026-01-06T09:00:00.000Z",
    "updatedAt": "2026-01-06T09:00:00.000Z"
  }],
  "extensions": {"example-domain.v1": {"sampleCode": "X-1"}},
  "recovery": {"instructions": "Keep an independent backup and verify it before restore."}
}
```

## 5. Versioning and lifecycle

Unknown major versions are rejected for apply. A newer minor version may be previewed only when unknown fields are preserved and compatibility is explicitly reported. Known upgrades must be explicit, deterministic migrations on a staged copy, retaining the original backup; a migrated form is not saved until owner confirmation. This is a proposed contract: no migration exists today. Multi-project workspace identity and storage backend remain unresolved decisions.

## 6. Security and acceptance

Render imported/user text with DOM text APIs (`textContent`, `createElementNS`), never interpolate it into HTML or SVG markup. Validate sizes, shapes, identifiers, URLs and endpoint references before render or persistence. Isolated-browser tests must cover hostile project names and kinds in SVG, hostile record/evidence text, malformed/oversized JSON, dangling references, and a malicious string such as `</text><foreignObject>...`; assert no executable nodes/events and no persistence before preview approval. These are required future tests, not tests run by this architecture-only phase.

