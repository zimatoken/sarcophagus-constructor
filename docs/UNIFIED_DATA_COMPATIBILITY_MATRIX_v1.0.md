# Unified Data Compatibility Matrix v1.0

**Date:** 2026-11-24. **Status:** design only; no migration implemented.

## Current contracts

| Property | Target v2 | Obsidian Gold reference | Compatibility |
|---|---|---|---|
| Version | Envelope numeric schemaVersion 2; draft wrapper also 2 | meta.schemaVersion string "1.0"; manifest prototype 3.0.0 | Different location/type/meaning; not interchangeable. |
| JSON root | app, schemaVersion, exportedAt, data | meta, project, modules, knowledge, evidence | Explicit adapter required. |
| Storage | localStorage key sarcophagus_draft_v2; stage and data wrapper | localStorage key sarcophagus-v3; direct prototype model | Separate stores; no automatic migration. |
| Project identity | name, version, type, date, status | project.name/version/type/status | Some fields align by name; status representations differ; date is not meta timestamp. |
| Narrative | philosophy, purpose, architecture, typeSpecific, optional and optionalText | mission, principles, currentState, architecture, nextSteps | No complete one-to-one mapping. |
| Modules | booleans and text keyed in typeSpecific, including module_Mxx/input_Mxx | modules array of IDs | Selected boolean can map only after registry/type validation; module text has no destination. |
| Knowledge/evidence | Absent from base v2 data | Arrays of records | Requires versioned extension or companion artifact. |
| Unknown data | normalizeProjectData rebuilds known fields and filters module keys | Prototype importer assigns permissive object | Both unsafe as cross-format preservation. |
| History/relations | Not present in inspected target runtime | Not present in prototype runtime/schema | Proposed only. |

## Proposed field mapping

All mappings below are PROPOSED and require preview. “Lossless” means preservation in an extension-aware unified object, not necessarily projection into legacy fields.

| Source | Candidate destination | Class and risk |
|---|---|---|
| name, version | Unified project identity | Potentially lossless; preserve exact values and origin. |
| type A-D | Unified profile | Lossless only if enum and module applicability validate; otherwise retain unsupported value and report. |
| target date | Project date | Do not map to reference createdAt/updatedAt. Different meaning. |
| status | Unified status | Lossy: target uses constrained values; reference has text. Preserve original and ask user to map. |
| philosophy / principles | Principles | Candidate text mapping; preserve source label/value. |
| purpose / mission | Purpose | Similar but not proven equivalent; preview. |
| architecture | Architecture | Plain text mapping candidate; do not infer structured architecture. |
| reference currentState/nextSteps | Extension fields | Unsupported by legacy projection; preserve or report. |
| module_Mxx selection / reference modules IDs | Module selection | Potentially lossless only after validating IDs, profile and required rules. |
| target input_Mxx, optional, optionalText | Legacy payload or opaque extension | No direct prototype field; preserve exactly. |
| reference knowledge record | Candidate data.extensions.knowledgeCore.knowledge[] | Migration required; preserve ID/kind/text/time, validate enum/date, retain unsupported kinds. |
| reference evidence record | Candidate data.extensions.knowledgeCore.evidence[] | Migration required; preserve ID/claim/type/source/result/time; do not claim truth verification. |
| reference meta | Extension migration metadata | Preserve original schema/version/timestamps; do not collapse into target date. |
| Unknown keys | Opaque JSON or retained original file | Unsupported-data preservation; report where retained and whether re-exported. |

## Conversion classes

**Lossless conversion:** only documented one-to-one fields with identifiers and exact values preserved. Record source format/version and adapter version.

**Lossy projection:** preview exact omitted or transformed values and require explicit confirmation. Keep the original extension or import artifact. Legacy-compatible export must not silently omit knowledge/evidence.

**Unsupported-data preservation:** preserve unknown JSON where safe. Otherwise retain original bytes as a recovery artifact and disclose that the data is not represented in the target model.

**Migration required:** detect formats by signatures. Target uses app plus numeric schemaVersion/data; prototype uses meta.schemaVersion plus project/modules/knowledge/evidence. Loose project/meta checks are insufficient.

## Versioning and recovery requirements

- Keep target envelope version and current draft key stable.
- Version knowledge extension independently; do not conflate with target schemaVersion 2.
- Preserve M01-M30 IDs and valid prototype record IDs. Never merge records by text similarity.
- Decide ID scope, relationships, edit/delete behavior, timestamps, ordering, validation bounds and unknown-field policy before implementation.
- Parse into temporary candidate; snapshot current draft and retain source bytes; validate and preview mapped/unmapped/lossy/invalid data; require confirmation; commit recoverably; leave active state unchanged on failure or cancel.
- Require round-trip fixtures for target root-shaped legacy JSON, v2 envelope/draft, and reference data.
- Export must include extension data or report the exact loss and provide recovery of the original artifact.

These are future requirements, not existing behavior. Phase 1 performed no migration.
