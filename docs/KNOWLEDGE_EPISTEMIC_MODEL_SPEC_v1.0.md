# Knowledge Epistemic Model v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**

## 1. Five separate questions

Every record keeps five concepts distinct: **classification** (what kind of statement), **verification** (review state), **provenance** (where/how it originated), **evidence** (what supports or challenges it), and **authority** (who may approve a verification state). None is inferred from another. A `FACT` can be unverified; evidence does not itself grant verification; an AI suggestion is never `VERIFIED` solely because an AI produced it.

## 2. Repository inventory and proposed classification set

The current Knowledge OS UI (`docs-app/index.html`, `ko-newKind`) exposes exactly these values; its `ASSUMPTION` label is displayed in Russian as “Гипотеза”. Preserve values as stored:

| Stable value | Current label/meaning |
|---|---|
| `FACT` | Fact |
| `ASSUMPTION` | Гипотеза / assumption |
| `PLAN` | Plan |
| `UNKNOWN` | Unknown |
| `DECISION` | Decision |
| `REQUIREMENT` | Requirement |
| `CONSTRAINT` | Constraint |
| `RISK` | Risk |
| `QUESTION` | Question |

These are classification values, not verification states. Legacy evidence type options currently have no explicit stable `value` attributes, so the browser submits visible labels. Treat imported values as opaque legacy strings; do not invent a normalization mapping. Unknown future values must be retained unchanged and marked for manual review, never mapped by guess.

## 3. Verification states and authority

Proposed statuses: `UNVERIFIED`, `SUPPORTED`, `VERIFIED`, `CHALLENGED`, `DISPUTED`, `REJECTED`, `REVIEW_REQUIRED`, `SUPERSEDED`. `SUPPORTED` means active evidence supports the record but an authorized review has not attested to it. `VERIFIED` requires a human owner/delegate or a separately defined trusted external verifier with recorded identity and review time. AI actors may propose records or evidence summaries but cannot approve. A retracted verification stores its history/event only when a future approved revision system exists; today do not invent historical audit facts.

Provenance origin values proposed: `USER_INPUT`, `IMPORTED`, `AI_SUGGESTION`, `SYSTEM_DERIVED`, `EXTERNAL_SOURCE`, and `UNSPECIFIED_LEGACY`. Record actor type (`HUMAN`, `AI`, `SYSTEM`, `IMPORT`) and optional actor/source identifiers. Missing source metadata is explicitly unspecified.

Evidence records have status `ACTIVE`, `WITHDRAWN`, or `INVALIDATED`, with reason/time when withdrawn or invalidated. Evidence relates to a record only through a stored `SUPPORTS` or `CHALLENGES` relationship. When linked evidence is withdrawn/invalidated, affected verified claims become effectively `REVIEW_REQUIRED`; preserve the claim and evidence and require authorized human review. A `CONTRADICTS` relationship marks an unresolved conflict and the affected claims are surfaced as disputed/review-required; the system must not choose a winner automatically.

## 4. Compatibility and test requirements

Current KO records contain `{id, kind, text, createdAt}` and evidence `{id, claim, type, source, result, createdAt}`. They lack verification, explicit provenance, authority and evidence links. A future importer can preserve originals in a legacy extension, but cannot claim these semantics were present. No automatic assignment of `VERIFIED`, actor, timestamp, or support relation is allowed.

Required tests before implementation: all nine values round-trip unchanged; unknown values remain opaque; malformed/absent provenance is flagged; AI origin cannot create verified state; evidence withdrawal/invalidation triggers review state; contradiction remains visible; authority validation rejects unauthorized verification. These are proposed tests, not executed here.

