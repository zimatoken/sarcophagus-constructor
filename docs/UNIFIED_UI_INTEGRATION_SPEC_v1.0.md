# Unified UI Integration Specification v1.0

**Date:** 2026-11-24. **Status:** proposed screen/service boundaries; implementation deferred.

## Ownership rule

Obsidian Gold is a presentation layer over target application services. It must not keep a parallel project model, write localStorage directly, or reimplement validation, module rules, template logic or document generation. Views render service state and dispatch actions.

## Screen map

| Screen | Content | Owner/service boundary |
|---|---|---|
| Dashboard | Identity, progress, recent knowledge, evidence count, save status and actions | Read-only view model from project and knowledge services; heuristic diagnostics labeled advisory. |
| Navigation | Overview, workspace, knowledge, evidence, modules, builder, import/export, settings | Routes to views while keeping the five-stage workflow accessible. |
| Project workspace | Existing name/version/type/status/date, philosophy, purpose and architecture | Existing v2 state, renderers, validation and save path. New fields require approved extension. |
| Knowledge editor | FACT/DECISION/ASSUMPTION/UNKNOWN/PLAN; HYPOTHESIS only if decided; links and source | New knowledge service owns IDs, validation, relationships and revisions. User-entered statements are not verified truth. |
| Knowledge graph | Nodes, edges, filters and selection details | Relationship service/query. Defer until relation schema exists; no decorative edges presented as data. |
| Evidence panel | Claim, type, source locator, result/limits and linked knowledge | Evidence service. A source citation is not proof. |
| Module workspace | Full target catalog, applicability, required/conditional rules, descriptions, examples and inputs | Target registry and existing rule logic. Display projection may simplify visuals but not stored semantics. |
| Interview/wizard | Existing five stages, progress, help, examples, validation, back/next | Existing workflow service. Navigation must preserve save/validation semantics. |
| Sarcophagus builder | SHORT/FULL preview, copy/download, AI handover text | Existing generation/export service. |
| Import/export | Detected format, preview, validation, mapped/unsupported/lossy report, confirm/cancel | Compatibility coordinator; candidate and recovery snapshot before commit. |
| Settings | Local-first status, storage health, backup/recovery, privacy and reset | Storage/recovery service; only expose controls backed by real behavior. |

## Proposed service contracts

Conceptual signatures only; not APIs currently present:

- ProjectService: snapshot, updateField, validateStage, applyTemplate, generate(short/full).
- ModuleRegistry: listForType and requirementFor(moduleId, type).
- KnowledgeService: list, create, update, link.
- EvidenceService: create, update, link.
- ImportExportService: inspect(file), commit(previewId, explicitConfirmation), export(format, lossPolicy).

Refine against existing functions before coding. Prefer a thin facade around current behavior. UI components must not mutate shared state or call localStorage directly.

## Interaction requirements

- Keep direct access to the existing five-stage wizard and diagnostic mode.
- Sidebar navigation must not silently bypass required validation.
- Preserve field help, examples, module selection, optional blocks and type-specific inputs.
- Show save/storage failures.
- Clearly distinguish knowledge kind and evidence provenance.
- Import preview shows format/version, mapped fields, unsupported data, invalid values and lossy projection before replacement.
- Export states schema and whether extension data is included.
- Later visual review covers responsive behavior, keyboard navigation, labels, focus and contrast.

## Prototype mapping and absent features

Reference Overview becomes a dashboard backed by services. Passport becomes the project workspace. Modules becomes a view over the target registry. Evidence becomes a new service-backed panel. Export calls target generators and compatibility services. Settings may adapt local-first guidance. Graph, history, an integrated AI assistant, evidence verification, migration preview and backup manager are not complete existing features; defer them until their service contracts exist.
