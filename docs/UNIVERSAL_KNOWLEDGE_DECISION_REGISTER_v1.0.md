# Universal Knowledge Architecture — Decision Register v1.0

Every entry is **PROPOSED — OWNER APPROVAL REQUIRED**. No decision is approved by this package.

## UKD-001 — Canonical envelope and schema version

- **Problem:** Existing app versions and stored shapes do not define one portable core.
- **Context:** Future project-wide records need a stable interchange contract.
- **Options:** Reuse KO object; version app runtime; define independent core envelope.
- **Recommendation:** `sarcophagus.knowledge-core`, schema `1.0.0`, versioned independently.
- **Consequences:** Explicit validator and future migration work required.
- **Compatibility implications:** Existing formats remain intact and are not canonical implicitly.
- **Migration risks:** Unknown field loss and accidental overwrite; require staged copy and backup.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-002 — Separate epistemic kind, verification, provenance and authority

- **Problem:** Current records primarily store kind and text.
- **Context:** Classification cannot express review state or origin.
- **Options:** Expand kinds; add independent metadata; infer state from evidence.
- **Recommendation:** Keep nine kind strings and add separate verification/provenance/authority fields.
- **Consequences:** Legacy data lacks those fields and stays unverified/unspecified.
- **Compatibility implications:** Preserve exact kind values; no automatic verification mapping.
- **Migration risks:** False confidence if missing metadata is fabricated.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-003 — Human-gated verification

- **Problem:** Machine suggestions could be mistaken for verified facts.
- **Context:** Authority must be auditable and distinct from provenance.
- **Options:** Any editor may verify; AI may verify; authorized human/external reviewer only.
- **Recommendation:** AI cannot set `VERIFIED`; record verifier identity and time.
- **Consequences:** Human review workflow needed.
- **Compatibility implications:** Existing entries remain unverified unless reviewed.
- **Migration risks:** Imported “verified” labels require source/authority review.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-004 — Explicit relationships

- **Problem:** Current graph creates visual groupings rather than stored semantic edges.
- **Context:** Evidence, contradiction and dependency reasoning needs explicit links.
- **Options:** Keep inferred graph; embed link arrays; separate relationship entities.
- **Recommendation:** Stable relationship entities with typed endpoints and validation.
- **Consequences:** More entities and integrity checks.
- **Compatibility implications:** Existing visual edges are not migrated as facts.
- **Migration risks:** Dangling/ambiguous links; preview and rejection required.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-005 — Namespace modules

- **Problem:** All M01–M30 IDs occur in both catalogs while most meanings differ.
- **Context:** Exact direct inventory finds identical IDs but 29 distinct labels.
- **Options:** Reuse Mxx; remap by label; preserve legacy namespace and create namespaced IDs.
- **Recommendation:** Keep legacy IDs/meanings; use `legacy:Mxx` and `ko-domain:v1/<slug>`; manual review only.
- **Consequences:** Existing catalogs remain protected; crosswalk grows only by owner review.
- **Compatibility implications:** No ID-based mapping.
- **Migration risks:** Silent semantic change if IDs are reused.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-006 — Portable archive contract

- **Problem:** Current ZIP does not establish a versioned validated import contract.
- **Context:** Existing four filenames are required to remain stable.
- **Options:** Change current exporter; add canonical JSON under same names; add archive member.
- **Recommendation:** Preserve four names; canonical JSON is source, Markdown projections from same snapshot.
- **Consequences:** Importer must validate and preview without changing current behavior first.
- **Compatibility implications:** Existing archives need version-aware review.
- **Migration risks:** Markdown/JSON divergence and overwrite; backup, staging and rollback required.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-007 — Explainable multi-dimension quality

- **Problem:** A single completeness percentage can be mistaken for truth.
- **Context:** Current percentage is based on eight project fields.
- **Options:** Single score; separate dimension reports; no quality reporting.
- **Recommendation:** Structural, evidence, verification, contradiction, dependency and recovery dimensions.
- **Consequences:** More transparent findings and denominators.
- **Compatibility implications:** Current percentage remains labeled structural completion only.
- **Migration risks:** Misleading score if rules/denominators are hidden.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-008 — Import safety and unknown fields

- **Problem:** Current KO import performs shallow shape checks before replacing data.
- **Context:** Archives may be malformed, hostile, newer or ambiguous.
- **Options:** Immediate replace; reject all unknown fields; stage, validate, preserve and preview.
- **Recommendation:** Staged validation, backup, explicit preview/apply and rollback; preserve unknown noncritical fields.
- **Consequences:** Requires robust storage transaction design.
- **Compatibility implications:** No current import changes; unknown values remain opaque.
- **Migration risks:** Interrupted writes, quotas and collisions remain open until proven.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-009 — Safe rendering of untrusted data

- **Problem:** KO project/kind values enter SVG `innerHTML`; imported values can persist.
- **Context:** Source locations are documented in the package report.
- **Options:** Sanitize interpolated strings; render with DOM APIs/textContent; disable graph.
- **Recommendation:** DOM APIs and strict validation, plus isolated-browser security tests.
- **Consequences:** Targeted renderer work and security regression suite.
- **Compatibility implications:** No current rendering change authorized in Phase 1A.
- **Migration risks:** Stored payloads must be treated as untrusted on every render.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-010 — Revision architecture

- **Problem:** No trusted history exists, but future changes may need recovery/audit.
- **Context:** Existing snapshots cannot be treated as historical events.
- **Options:** Immutable snapshots; append-only events; hybrid snapshots plus events.
- **Recommendation:** Hybrid only after separate owner approval and storage design.
- **Consequences:** Storage, retention, migration and conflict policy needed.
- **Compatibility implications:** Never fabricate prior history.
- **Migration risks:** Corrupt/incomplete event chain and localStorage limits.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-011 — Identity and secure IDs

- **Problem:** Entity identity must survive export/import without collisions.
- **Context:** Current KO uses `crypto.randomUUID`; browser capability assumptions need fallback policy.
- **Options:** Weak random fallback; timestamp IDs; secure UUIDv4 or block.
- **Recommendation:** Secure UUIDv4; refuse creation if unavailable.
- **Consequences:** Capability error path required.
- **Compatibility implications:** Existing IDs remain untouched as legacy values.
- **Migration risks:** Duplicate IDs must block apply; no silent regeneration of linked IDs.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

## UKD-012 — Storage and multi-project strategy

- **Problem:** KO currently stores one project under one localStorage key.
- **Context:** Core and import proposal allow richer project envelopes.
- **Options:** Keep one-project key; IndexedDB; storage adapter with later backend choice.
- **Recommendation:** Defer backend choice; prototype transactional adapter options before importer.
- **Consequences:** Multi-project import is blocked pending decision.
- **Compatibility implications:** Preserve `sarcophagus-knowledge-os` unchanged until approved migration.
- **Migration risks:** Quota, atomicity and rollback cannot be assumed from localStorage.
- **Approval status:** PROPOSED — OWNER APPROVAL REQUIRED.

