# Product Interaction Contract v1.0

**Status:** OWNER-AUTHORIZED CONTRACT — documentation only; authorizes no implementation.
**Scope:** Unified interaction rules (navigation, terminology, progressive disclosure) and hard "rails" for AI agents across the three Sarcophagus runtimes.
**Sources:** `docs/SARCOPHAGUS_KNOWLEDGE_MASTER_STANDARD_v1.0.md` (note: filename contains a soft hyphen U+00AD — do not rename or normalize), `docs-app/CANONICAL_3D_SPEC.md`, Cursor FINAL REPORTs for V6.2 and V6.2+, and the approved decision registers listed therein.

---

## 1. PHILOSOPHY & RUNTIME INDEPENDENCE

### 1.1 Why this ecosystem exists

Sarcophagus Constructor is a local-first family of tools for fixing context, structuring knowledge, and handing a project to the next reader or AI agent without losing intent. The product philosophy is "Руль у пользователя" (the user holds the wheel): the human decides, the system records, AI assists but never silently decides.

### 1.2 Three architecturally independent runtimes

The ecosystem consists of three runtimes that are **architecturally independent** (UOD-01 C — approved):

| Runtime | Role | Status |
|---|---|---|
| **Canonical Runtime** (`docs-app/index.html` + `constructor-v2.js`) | Primary constructor for beginners: guided wizard, doors, hints, SHORT/FULL/JSON export | Operational; V5.1/V5.2/V6.2 layers integrated |
| **Knowledge OS** | Independent visual and functional reference for knowledge work | Operational (visual reference) |
| **Universal Constructor** (`docs-app/universal-constructor.html`) | Independent advanced constructor: domains, knowledge records, evidence, relationships, decisions, portability | Operational (Beta); V6.2+ visual alignment applied |

**This contract does NOT imply:** shared runtime state, shared storage, automatic project synchronization, automatic cross-runtime import/export, runtime merging, a shared application shell, or implicit schema compatibility. Any cross-runtime data transfer requires a separately approved compatibility contract. None exists today.

### 1.3 Progressive disclosure of complexity

The product path is conceptual: a beginner starts in Canonical Runtime (guided doors and hints), may grow into Knowledge OS concepts, and an advanced user may move to Universal Constructor for domain modeling and evidence tracking. This is a **conceptual progression path**, not an implemented navigation or data-transfer mechanism. Progressive disclosure must never hide real system limitations or present demo capabilities as implemented functionality.

---

## 2. HUMAN UX & NAVIGATION (User Path)

### 2.1 Beginner path — Canonical Runtime

- Entry via landing → Construction Mode wizard (5 stages).
- The spatial scene (V6.2 Spatial Shell) shows 4 doors (A–D project types) as semantic buttons; clicking a door selects the project branch and reveals its applicable modules.
- Contextual hints ("Doors of Requirements", V5.2) explain fields without blocking input.
- Result Mode produces SHORT CAPSULE / FULL SARCOPHAGUS / JSON exports and a read-only spatial map (V5.1).

### 2.2 Knowledge OS role

Knowledge OS provides the visual and functional language for knowledge-centric work (entities, evidence, quality). It is an independent reference runtime; its presence does not add features to Canonical or Universal runtimes.

### 2.3 Advanced path — Universal Constructor

Universal Constructor serves users who need explicit domain models, typed knowledge records, evidence registries, relationship graphs, decision/risk logs, and ZIP/JSON portability. It is reached as a separate application, not as a mode of Canonical Runtime.

### 2.4 Unified terminology (glossary)

| Term | Meaning |
|---|---|
| **Саркофаг / Sarcophagus** | A structured project snapshot: philosophy, purpose, architecture, modules, optional blocks, AI memo. |
| **Дверь / Door** | One of 4 canonical project-type branches (A–D) in `DOOR_REGISTRY`; a navigation anchor, not a data owner. |
| **Модуль / Module** | A unit in `MODULE_LIBRARY` (30 modules) with fields, requirements class, and `type[]` applicability. |
| **Требование / Requirement** | `required` / `conditional` / `optional` classification of a module for a project type. |
| **Применимость / Applicability** | `module.type[] → door.type` means the module *may apply* to that project type — never ownership or containment. |
| **Результат / Result** | The generated export (SHORT/FULL/JSON) or the read-only Result Mode view. |
| **UNASSIGNED** | Explicit state for data whose canonical relationship is unknown; never silently guessed. |

---

## 3. CLASSIFICATION OF SOURCES & EVIDENCE

### 3.1 Four source classes

| Class | Definition | Examples |
|---|---|---|
| `CANONICAL_REGISTRY` | Approved canonical metadata and registries | `FIELD_META`, `MODULE_LIBRARY`, `HINTS`, `DOOR_REGISTRY`, `CANONICAL_3D_SPEC.md` |
| `RUNTIME_PROJECT_DATA` | User-created project data inside a specific runtime | `state.data`, drafts in `localStorage`, UC project records |
| `APPROVED_CONTRACTS` | Approved architecture and product specifications | Master Standard, UNIFIED_* specs, this contract |
| `VERIFICATION_EVIDENCE` | Test results, audits, implementation reports, recorded limitations | Cursor FINAL REPORTs, npm test output, SHA256 export comparisons |

### 3.2 Evidence status classification

Every material claim about implementation or verification MUST be classified:

| Status | Meaning |
|---|---|
| `APPROVED` | Owner-approved decision or contract |
| `VERIFIED` | Independently confirmed by an authorized check |
| `REPORTED` | Claimed by an implementation report (e.g., Cursor FINAL REPORT) — not an independent review by this document's author |
| `PROPOSED` | Designed but not approved/implemented |
| `NOT VERIFIED` | Attempted or required but not confirmed |
| `NOT IMPLEMENTED` | Does not exist in code |

Known limitations that MUST be preserved in any derived work:

- V6.2 full-page reload with active WebGL: **NOT VERIFIED** (headless swiftshader teardown artifact; `WEBGL_lose_context` unblocks navigation; engine-level destroy/re-init verified instead) — `REPORTED`.
- Cross-runtime data transfer: **NOT IMPLEMENTED** — no approved compatibility contract exists.
- Smart Input Memory: **PROPOSED — not implemented** (per Master Standard §10).
- Unified Design System: partially applied per-runtime (V6.2+ UC alignment `REPORTED`); no shared global stylesheet exists or is implied.

---

## 4. AI RAILS

These rails are binding for any AI agent operating on or proposing changes to this ecosystem.

### 4.1 Mutability & Human Authority

**AI MAY:**

- Analyze canonical registries (`CANONICAL_REGISTRY`).
- Explain existing runtime data (`RUNTIME_PROJECT_DATA`).
- Propose changes to user project data.
- Create structured change proposals for existing supported processes.

**AI MUST NOT:**

- Directly mutate runtime state or persistent storage.
- Modify canonical registries.
- Fabricate modules, doors, fields, requirements, or relationships.
- Silently convert user input or AI-generated content into approved canonical data.
- Apply material changes without the required user authorization.

> A proposal is not an applied change. An applied change is not automatically a verified change.

### 4.2 Semantic Integrity

- `module.type[] → door.type` means **applicability**, not ownership, containment, or nesting.
- AI MUST preserve the distinction between: applicability, requirement, ownership, containment, completion, and result. No relation may be derived from another.
- Unknown relationships remain unknown or `UNASSIGNED`. AI MUST NOT fabricate missing links.

### 4.3 Validation Responsibility

- `validateHintsData` validates **hint data only**, within its actual implementation scope.
- `computeReadiness` computes readiness; it is **not** a universal validator for AI output.
- If no suitable validator exists for a given data type, the correct answer is `VALIDATION NOT AVAILABLE`. AI MUST NOT invent validation functions or guarantees.

---

## 5. TRANSITION & DATA PORTABILITY

### 5.1 Internal transitions (confirmed to exist)

- Construction Mode → Result Mode inside Canonical Runtime (`REPORTED`/`VERIFIED` per V5.x/V6.2 audits).
- Wizard stage navigation, draft save/restore via `localStorage` (`REPORTED`).
- UC internal section navigation and project create/import/export flows (`REPORTED`).

### 5.2 Cross-runtime interaction

Cross-runtime data transfer is **unavailable and undefined** unless a concrete compatible mechanism is confirmed. No automatic migration, synchronization, or storage merging is implied. Any future cross-runtime transfer requires a separately approved compatibility contract.

### 5.3 Local-first guarantees

- No hidden synchronization or undisclosed transmission of user data.
- Persistence is per-runtime and per-browser (`localStorage`/IndexedDB as implemented); there is no shared store.
- Export is explicit and user-initiated (SHORT/FULL/JSON in Canonical; ZIP/JSON in UC).

---

## 6. COMPLIANCE & VERIFICATION (for future audits)

This section defines criteria for FUTURE compliance checks. It does not claim any such check has been performed.

A future audit SHOULD verify:

1. No AI agent path mutates canonical registries or runtime state without explicit user authorization.
2. No fabricated modules/doors/fields/relationships exist in canonical data or AI proposals.
3. `module.type[] → door.type` is described only as applicability in UI copy, docs, and AI output.
4. `UNASSIGNED`/unknown states are preserved rather than guessed.
5. Validation claims name the actual validator and its scope, or state `VALIDATION NOT AVAILABLE`.
6. Cross-runtime transfer claims reference an approved compatibility contract, or are marked unavailable.
7. Evidence claims carry correct status classification (`APPROVED`/`VERIFIED`/`REPORTED`/`PROPOSED`/`NOT VERIFIED`/`NOT IMPLEMENTED`).
8. Local-first guarantees hold: no undisclosed network transmission of user data.

---

*End of Product Interaction Contract v1.0. This document fixes interaction rules and AI rails only. It authorizes no implementation, no V6.3 work, and no cross-runtime integration.*
