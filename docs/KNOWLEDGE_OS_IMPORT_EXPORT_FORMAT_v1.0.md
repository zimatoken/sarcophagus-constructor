# Knowledge OS Import/Export Format v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**  
**No import implementation or current export behavior change is authorized.**

## 1. Archive contract

The ZIP contains exactly the existing four root files:

1. `SHORT_CAPSULE.md`
2. `FULL_SARCOPHAGUS.md`
3. `KNOWLEDGE_CORE.json`
4. `README.txt`

`KNOWLEDGE_CORE.json` is canonical and authoritative: `formatId` is `sarcophagus.knowledge-core`, `schemaVersion` is `1.0.0`, with envelope and entities defined in `UNIVERSAL_KNOWLEDGE_CORE_SPEC_v1.0.md`. Markdown is generated deterministically from the same validated in-memory JSON snapshot; it is a readable projection, never an alternate import source. README identifies archive format/schema, export time and validation status without claiming verification beyond recorded data. No fifth manifest or executable archive member is proposed.

## 2. Export rules

Take one consistent project snapshot, validate schema, IDs, references and size limits, then derive all four files from that snapshot. JSON preserves provenance, evidence, relationships, actions, extension data and recovery instructions. Markdown may summarize these sections but must not imply omitted information or verified truth. All text is escaped for Markdown; JSON uses UTF-8 and deterministic key/collection ordering where practical. Preserve the existing four filenames and do not alter the current exporter in this phase.

## 3. Validation and unknown data

Before import apply: reject malformed JSON, unsupported format identifier, unknown major schema, duplicate archive paths, duplicate entity IDs, invalid endpoint/type pairs, dangling references, invalid required fields, excessive size/depth/count, unsafe URL schemes where URLs are consumed, and archive path traversal. Unknown noncritical fields/extensions are preserved byte/value-equivalently and shown in preview. Unknown critical schema requirements block apply. Never execute archive content. Unknown enum values are retained as opaque/manual-review values and cannot be treated as verified.

## 4. Preview, duplicates and conflicts

Read into an isolated staging object. Display source format/version, project identity, entity counts, validation findings, unknown fields, legacy mapping status, and proposed create/update/skip/conflict outcomes. Duplicate IDs with identical content may be reported as duplicates; they are not silently merged. Same ID with different content is a blocking conflict until owner chooses a reviewed resolution. Similar names/content do not establish identity. Current single-project Knowledge OS storage means multi-project selection/workspace handling is unresolved and requires owner decision before implementation.

## 5. Backup, apply, rollback and failure

Before apply, create and verify a backup of the exact target storage value plus metadata outside the overwrite operation. Confirm the target project and backup location. Apply only after explicit preview confirmation, using a staged validated snapshot. If any write or post-write validation fails, restore the verified prior value; report rollback success/failure and retain source archive for recovery. Never delete source records or silently overwrite. Browser localStorage writes are not transactional across keys; a robust implementation needs a journal or transactional storage adapter, an unresolved architecture choice. Do not claim safe rollback until interrupted-write cases are proven.

## 6. Schema evolution and failure handling

Known upgrades are explicit deterministic migrations on a copy, with original backup retained and a second preview. Unknown major version rejects apply. Newer minor schema can only be accepted when unknown fields are retained and recognized semantics remain valid; otherwise preview-only. Markdown inconsistency does not override canonical JSON; report mismatch. Any validation, quota, parse or write error leaves original data intact and gives an actionable error. No automatic migration occurs on page load.

Required future tests include malformed ZIP/JSON, duplicate paths/IDs, collisions, unknown fields, future schema versions, path traversal, oversized/deep inputs, interrupted writes, backup verification, rollback and four-file consistency. These tests are not run here.

