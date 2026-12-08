# UNIVERSALITY ARCHITECTURE BLUEPRINT v1.0

**Status:** PROPOSAL  
**Date:** 2024-11-23  
**Author:** Principal Software Architect  
**Target:** E:\sarcophagus-constructor (v2.4.0)  
**Reference:** E:\sarcophagus-constructor-v3.0-foundation

---

## EXECUTIVE SUMMARY

This document proposes a strategic architectural evolution of the Sarcophagus Constructor from v2.4.0 toward a truly universal knowledge preservation system. The goal is to transform the Constructor from a software-project-focused tool into a system capable of describing, structuring, verifying, saving, transferring, and restoring knowledge about any type of intellectual object—software, businesses, organizations, research, legal projects, education, personal initiatives, complex ecosystems, and beyond.

**Key Principle:** The Constructor should store not just descriptions, but the entire intellectual structure: knowledge, facts, decisions, grounds, relationships, history, constraints, processes, and development plans.

---

## 1. CURRENT STATE OF TARGET (v2.4.0)

### 1.1 Project Structure

**FACT:** TARGET is a production-ready application deployed via GitHub Pages.

**Structure:**
```
E:\sarcophagus-constructor/
├── docs/                    # Documentation (9 files)
├── docs-app/                # Main v2.4.0 interface
│   ├── constructor-v2.js   # Wizard logic (1340 lines)
│   ├── library-v2.js       # Module library (325 lines)
│   ├── index.html          # Entry point
│   ├── styles.css          # Styles (1115 lines, untracked)
│   └── assets/             # Icons
├── web/                     # Legacy v1.4 (preserved)
├── src/                     # Templates, prompts, examples
├── scripts/                 # Server and checks
├── tests/                  # Node.js tests
├── index.html              # Version selector
└── package.json            # Dependencies
```

### 1.2 Uncommitted Changes (Protected Work)

**FACT:** TARGET has uncommitted changes that must be preserved:

**Modified: `docs-app/constructor-v2.js`**
- CSS injection minified (module card styles compressed to single line)
- Removed help button event handler
- Support block functions preserved (copySBP, copyCrypto, trackSupport)
- No functional changes to core logic

**Modified: `docs-app/index.html`**
- Support block redesigned with new structure
- Result actions simplified (removed SHORT download button)
- Support section moved inside container
- New support-grid layout with monochrome text labels
- Script loading order preserved (library-v2.js before constructor-v2.js)

**Untracked: `docs-app/styles.css`**
- New external stylesheet (1115 lines)
- Contains all styles previously in constructor-v2.js injection
- Support block styles (lines 650-793)
- Template and field guide styles
- Responsive design improvements
- Accessibility enhancements (focus-visible)

**Assessment:** These changes represent a support block redesign and CSS extraction. No core functionality changes. Must be preserved.

### 1.3 Current Functionality

**FACT:** v2.4.0 implements:

- **30 modules (M01-M30)** with hardcoded project types A/B/C/D
- **Two parallel workflows:** browser wizard vs system prompt
- **localStorage persistence** with JSON import/export
- **SHORT CAPSULE and FULL SARCOPHAGUS** document generation
- **Diagnostic mode:** keyword matching (not AI)
- **Template system:** pre-filled examples (tax_shield, golden_investor, etc.)
- **Help texts:** contextual guidance (HELP_TEXTS)
- **Support block:** donation methods (SBP, T-Bank, crypto)
- **Static tests:** 5/5 test suite (syntax, structure, module IDs, assets)

### 1.4 Current Limitations

**FACT:** v2.4.0 has architectural constraints:

- **Rigid classification:** A/B/C/D types are fixed and software-centric
- **Hardcoded modules:** M01-M30 embedded in code, not extensible
- **No epistemic status:** FACT/ASSUMPTION/PLAN/UNKNOWN not distinguished
- **No provenance tracking:** knowledge origin not recorded
- **No contradiction detection:** conflicts not identified
- **No dependency graph:** relationships not modeled
- **No decision register:** decisions not formally tracked
- **No quality engine:** completeness/consistency not systematically checked
- **Single document format:** SHORT/FULL only, no audience-aware exports
- **No object hierarchy:** flat structure, no parent-child relationships
- **No multi-domain support:** objects cannot belong to multiple domains

---

## 2. ANALYSIS OF SOURCE (v3.0-foundation)

### 2.1 Structure

**FACT:** SOURCE is an architectural foundation with TypeScript contracts and documentation.

```
E:\sarcophagus-constructor-v3.0-foundation/
├── docs/                    # Architecture documents (9 files)
│   ├── CONSTRUCTOR_V3_ARCHITECTURE_FREEZE_v1.1.md
│   ├── DECISION_REGISTER.md
│   ├── UNIVERSAL_KNOWLEDGE_MODEL.md
│   ├── MODULE_SYSTEM.md
│   ├── ADAPTIVE_INTERVIEW.md
│   ├── KNOWLEDGE_QUALITY.md
│   ├── DOCUMENT_GENERATION.md
│   ├── DATA_SAFETY_AND_MIGRATION.md
│   └── IMPLEMENTATION_ROADMAP.md
├── src/
│   ├── index.ts            # Entry point
│   └── core/
│       ├── knowledge-types.ts    # EpistemicStatus, KnowledgeStatement, etc.
│       ├── module-types.ts       # ModuleDefinition, ModuleField
│       └── document-types.ts     # DocumentKind, DocumentExportMetadata
├── package.json
├── tsconfig.json
└── README.md
```

### 2.2 Implemented Contracts

**FACT:** SOURCE provides TypeScript type contracts only (no runtime):

**knowledge-types.ts:**
- `EpistemicStatus`: FACT | ASSUMPTION | PLAN | UNKNOWN
- `VerificationStatus`: UNVERIFIED | UNDER_REVIEW | VERIFIED | REJECTED | STALE
- `KnowledgeSourceKind`: USER_INPUT | IMPORTED | DOCUMENT_EXTRACTION | AI_SUGGESTION | SYSTEM_DERIVATION
- `Provenance`: source tracking with author, timestamps, verification
- `KnowledgeStatement<T>`: atomic assertion with epistemic status
- `KnowledgeObject`: project/organization/product with domain tags
- `Relationship`: typed connections (PART_OF, DEPENDS_ON, CONTRADICTS, etc.)
- `KnowledgeSpace`: container with schema versioning

**module-types.ts:**
- `ModuleField`: declarative field definition
- `ModuleDefinition`: module with domain tags, dependencies, applicability rules

**document-types.ts:**
- `DocumentKind`: SHORT_CAPSULE | FULL_SARCOPHAGUS | TECHNICAL_BLUEPRINT | AI_HANDOVER | PROJECT_AUDIT | CHANGELOG | CUSTOM
- `DocumentExportMetadata`: generation metadata with warnings

### 2.3 Architectural Decisions (SOURCE Decision Register)

**FACT:** SOURCE has 16 decisions registered:

**APPROVED AS PRINCIPLE (8):**
- D-001: Universality (not limited to software)
- D-002: A/B/C/D as profiles, not closed classification
- D-003: Single source of truth
- D-004: FACT/ASSUMPTION/PLAN/UNKNOWN separation
- D-005: Module registry with safe validation
- D-006: AI optional
- D-007: Offline-first
- D-008: v2.4.0 import supported, M01-M30 preserved

**PROPOSED (1):**
- D-009: TypeScript recommended

**DEFERRED (7):**
- D-010: React (not approved)
- D-011: Vite (not approved)
- D-012: Monorepo/shared core (not approved until boundaries verified)
- D-013: Cloud sync (not in first mandatory scope)
- D-014: 27-week plan (not approved, requires stage-by-stage evaluation)
- D-015: v2.4.0 import indefinitely (compatibility mandatory, support policy requires separate decision)
- D-016: Backend/database (not to choose until confirmed need)

### 2.4 Documentation Status

**FACT:** SOURCE has conceptual documentation but no implementation:

- **CONSTRUCTOR_V3_ARCHITECTURE_FREEZE_v1.1.md:** 10 architectural principles frozen
- **UNIVERSAL_KNOWLEDGE_MODEL.md:** Concept contract for knowledge entities
- **MODULE_SYSTEM.md:** Declarative module contracts, safety rules
- **ADAPTIVE_INTERVIEW.md:** Interview requirements, safe behavior
- **KNOWLEDGE_QUALITY.md:** Quality checks (completeness, consistency, evidence, freshness)
- **DOCUMENT_GENERATION.md:** Multi-format export concept
- **DATA_SAFETY_AND_MIGRATION.md:** Validation, backup, migration rules
- **IMPLEMENTATION_ROADMAP.md:** Phased development plan

---

## 3. TARGET UNIVERSAL ARCHITECTURE

### 3.1 Vision

The Constructor should become a universal intellectual structure preservation system that:

- Stores the complete knowledge structure of any object
- Distinguishes facts from assumptions, plans, and unknowns
- Tracks provenance and evidence for every claim
- Models relationships and dependencies
- Detects contradictions and knowledge gaps
- Generates audience-appropriate documents
- Transfers context to humans and AI systems
- Works offline-first with optional cloud sync
- Preserves v2.4.0 compatibility

### 3.2 Core Architectural Principles

1. **Single Source of Truth:** One structured knowledge base, multiple representations
2. **Universal Core:** No mandatory assumptions about domain
3. **Explicit Epistemic Status:** FACT, ASSUMPTION, PLAN, UNKNOWN structurally separated
4. **Provenance Tracking:** Knowledge origin and history recorded
5. **Human Authority:** System does not substitute owner in final decisions
6. **AI Optional:** AI is pluggable helper, not mandatory dependency
7. **Offline-First:** Basic scenarios work locally without cloud
8. **Safe Evolution:** Schemas versioned, migrations testable and reversible
9. **Extensibility:** New modules added via descriptions, not core rewrites
10. **Preservation:** v2.4.0 legacy not lost without separate migration plan

---

## 4. FORTY ARCHITECTURAL DECISIONS

### BLOCK A: UNIVERSAL OBJECT MODEL

#### Decision 01: Universal Project Model

**Status:** PROPOSED

**Purpose:** Create a domain-agnostic object model that can represent software, businesses, organizations, research, legal projects, games, education, personal initiatives, and complex systems.

**Problem Solved:** Current v2.4.0 is software-centric with A/B/C/D types. Cannot represent multi-domain objects (e.g., TAX SHIELD is simultaneously software, legal, financial, and business).

**How It Works:**
- `KnowledgeObject` with `objectType` (string, not enum)
- `domainTags` (array of strings) for multi-domain classification
- Extensible via `extensions` field
- Core fields universal: identity, participants, architecture, decisions, risks, history

**Data Required:**
- objectType: free-form string
- domainTags: array of domain identifiers
- extensions: domain-specific metadata

**Relationships:**
- Enables Decision 02 (flexible classification)
- Enables Decision 03 (multi-domain)
- Enables Decision 04 (hierarchy)

**Implementation Without Breaking TARGET:**
- Add new data model alongside existing v2.4.0 model
- Create adapter layer to map v2.4.0 data to universal model
- Preserve existing A/B/C/D as domain tags
- Gradual migration path

**Risk:** HIGH - requires data model migration

---

#### Decision 02: Flexible Classification

**Status:** PROPOSED

**Purpose:** Replace rigid A/B/C/D types with flexible, extensible classification system.

**Problem Solved:** A/B/C/D are hardcoded and software-centric. Users cannot create new categories or mixed profiles.

**How It Works:**
- Preserve A/B/C/D as "legacy profiles" or "domain tags"
- Allow custom classification via `domainTags`
- Support mixed profiles (e.g., ["software", "legal", "financial"])
- Classification becomes metadata, not structural constraint

**Data Required:**
- domainTags: string array
- legacyType: optional A/B/C/D for compatibility

**Relationships:**
- Builds on Decision 01 (universal model)
- Enables Decision 03 (multi-domain)

**Implementation Without Breaking TARGET:**
- Add `domainTags` field to existing data structure
- Keep A/B/C/D as computed from domainTags
- Backward compatible: if no domainTags, infer from legacy type

**Risk:** MEDIUM - requires data structure extension

---

#### Decision 03: Multi-Domain Objects

**Status:** PROPOSED

**Purpose:** Allow objects to belong to multiple domains simultaneously.

**Problem Solved:** Real-world objects are multi-disciplinary. TAX SHIELD is software + legal + financial + business. Current v2.4.0 forces single type.

**How It Works:**
- `domainTags` array supports multiple values
- Module applicability checks against array, not single value
- UI shows all applicable domains

**Data Required:**
- domainTags: string array (already in Decision 02)

**Relationships:**
- Builds on Decision 01 and 02
- Affects module applicability (Decision 23)

**Implementation Without Breaking TARGET:**
- Module library already has `type: ["A", "B", "C", "D"]` arrays
- Extend to support arbitrary domain tags
- Backward compatible: single value still works

**Risk:** LOW - data structure already supports arrays

---

#### Decision 04: Object Hierarchy

**Status:** PROPOSED

**Purpose:** Support hierarchical structure: Organization → Program → Project → Subproject → Component → Element.

**Problem Solved:** Current v2.4.0 is flat. Cannot represent nested projects or component hierarchies.

**How It Works:**
- `Relationship` type: "PART_OF"
- Bidirectional relationships with automatic inference
- Depth not limited
- Optional feature (not all projects need hierarchy)

**Data Required:**
- relationships: array of Relationship objects
- Relationship: { id, fromId, toId, type: "PART_OF" }

**Relationships:**
- Builds on Decision 01 (Relationship type already defined)
- Enables Decision 12 (dependency graph)

**Implementation Without Breaking TARGET:**
- Add relationships array to data model
- Existing flat projects work (no relationships)
- Optional feature, no breaking change

**Risk:** MEDIUM - requires relationship storage and UI

---

#### Decision 05: Object Relationships

**Status:** PROPOSED

**Purpose:** Support typed relationships: depends on, part of, replaces, extends, contradicts, uses, based on, transferred to.

**Problem Solved:** No way to model connections between objects or decisions. Cannot trace dependencies or contradictions.

**How It Works:**
- `Relationship` entity with typed connections
- Predefined types: PART_OF, DEPENDS_ON, IMPLEMENTS, RELATED_TO, CONTRADICTS, SUPERSEDES, EVIDENCED_BY, OWNED_BY
- Custom types allowed via string union
- Relationships have own identity and metadata

**Data Required:**
- relationships: array of Relationship objects
- Relationship: { id, fromId, toId, type, metadata }

**Relationships:**
- Builds on Decision 01 (Relationship already defined in SOURCE)
- Enables Decision 11 (contradiction detection)
- Enables Decision 12 (dependency graph)

**Implementation Without Breaking TARGET:**
- Add relationships array to data model
- Existing projects work (no relationships)
- Optional feature

**Risk:** MEDIUM - requires relationship storage and UI

---

### BLOCK B: UNIVERSAL KNOWLEDGE MODEL

#### Decision 06: Knowledge Type Separation

**Status:** PROPOSED

**Purpose:** Explicitly distinguish FACT, ASSUMPTION, PLAN, UNKNOWN, DECISION, REQUIREMENT, CONSTRAINT, RISK, QUESTION.

**Problem Solved:** v2.4.0 does not distinguish epistemic status. Assumptions can be mistaken for facts. Unknowns are not explicitly marked.

**How It Works:**
- Every `KnowledgeStatement` has `epistemicStatus`
- Status is structural, not textual annotation
- System never auto-promotes ASSUMPTION to FACT
- UI clearly distinguishes status with visual indicators

**Data Required:**
- epistemicStatus: FACT | ASSUMPTION | PLAN | UNKNOWN | DECISION | REQUIREMENT | CONSTRAINT | RISK | QUESTION

**Relationships:**
- Builds on Decision 01 (KnowledgeStatement already defined)
- Enables Decision 07 (provenance)
- Enables Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add epistemicStatus to existing data fields
- Default to FACT for backward compatibility
- UI can show status selector

**Risk:** MEDIUM - requires data migration and UI changes

---

#### Decision 07: Provenance Tracking

**Status:** PROPOSED

**Purpose:** Track origin of every significant record: source, author, dates, method, verification status.

**Problem Solved:** No way to verify where information came from. Cannot distinguish user input from import from AI suggestion.

**How It Works:**
- `Provenance` object attached to each statement
- Fields: sourceKind, sourceId, authorId, createdAt, updatedAt, verificationStatus
- sourceKind: USER_INPUT | IMPORTED | DOCUMENT_EXTRACTION | AI_SUGGESTION | SYSTEM_DERIVATION
- History of changes preserved

**Data Required:**
- provenance: Provenance object
- Provenance: { sourceKind, sourceId?, authorId?, createdAt, updatedAt, verificationStatus }

**Relationships:**
- Builds on Decision 01 (Provenance already defined)
- Enables Decision 26 (quality engine - evidence check)

**Implementation Without Breaking TARGET:**
- Add provenance to data model
- For existing data, infer provenance as USER_INPUT with current timestamp
- Optional field for backward compatibility

**Risk:** MEDIUM - requires data migration

---

#### Decision 08: Confidence Level

**Status:** PROPOSED

**Purpose:** Track confidence in information separate from verification status.

**Problem Solved:** Confidence and verification are conflated. High confidence does not mean verified fact.

**How It Works:**
- `confidence` field: HIGH | MEDIUM | LOW
- Separate from `verificationStatus`
- Confidence can be user-assigned or system-calculated
- Does not substitute for evidence

**Data Required:**
- confidence: HIGH | MEDIUM | LOW

**Relationships:**
- Builds on Decision 06 and 07
- Affects Decision 26 (quality scoring)

**Implementation Without Breaking TARGET:**
- Add confidence field to data model
- Default to MEDIUM for existing data
- Optional field

**Risk:** LOW - optional field with default

---

#### Decision 09: Evidence System

**Status:** PROPOSED

**Purpose:** Support evidence and supporting materials: documents, links, images, tables, protocols, test results, observations.

**Problem Solved:** No way to attach evidence to claims. Facts cannot be verified against sources.

**How It Works:**
- `Evidence` entity with attachments
- Types: DOCUMENT, LINK, IMAGE, TABLE, PROTOCOL, TEST_RESULT, OBSERVATION
- Evidence linked to KnowledgeStatements via evidenceIds
- Evidence can be external reference or embedded content

**Data Required:**
- evidence: array of Evidence objects
- Evidence: { id, type, content, reference, timestamp }
- KnowledgeStatement.evidenceIds: string[]

**Relationships:**
- Builds on Decision 01 (Evidence concept)
- Enables Decision 26 (quality engine - evidence check)

**Implementation Without Breaking TARGET:**
- Add evidence array to data model
- Add evidenceIds to statements
- Optional feature

**Risk:** MEDIUM - requires storage and UI for evidence management

---

#### Decision 10: Knowledge History

**Status:** PROPOSED

**Purpose:** Store history of knowledge changes. Do not destroy previous versions of important information on update.

**Problem Solved:** No audit trail. Cannot see how knowledge evolved. Cannot revert mistakes.

**How It Works:**
- `Revision` entity with change log
- Each significant change creates new revision
- Revisions linked to KnowledgeStatements
- Optional: immutable journal pattern

**Data Required:**
- revisions: array of Revision objects
- Revision: { id, timestamp, authorId, changeType, affectedIds, description }

**Relationships:**
- Builds on Decision 01 (conceptual)
- Enables Decision 38 (schema versioning)

**Implementation Without Breaking TARGET:**
- Add revisions array to data model
- Optional feature (can be disabled for performance)
- Existing projects start with empty history

**Risk:** MEDIUM - requires storage strategy and performance consideration

---

### BLOCK C: INTELLECTUAL CONNECTIONS & VALIDATION

#### Decision 11: Contradiction Detection

**Status:** PROPOSED

**Purpose:** Detect contradictions between records. Do not fix automatically.

**Problem Solved:** Conflicting information not identified. User may have contradictory facts without awareness.

**How It Works:**
- Rule-based contradiction detection
- Examples: same field has different values, decision contradicts requirement, risk contradicts plan
- Signals flagged for user resolution
- No automatic correction

**Data Required:**
- contradictionRules: array of validation rules
- ContradictionSignal: { severity, code, affectedIds, explanation }

**Relationships:**
- Builds on Decision 05 (relationships)
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add quality engine module
- Run checks on demand or on save
- Optional feature

**Risk:** MEDIUM - requires rule engine and UI for signals

---

#### Decision 12: Dependency Graph

**Status:** PROPOSED

**Purpose:** Create concept of dependency graph between decisions, requirements, facts, risks, and components.

**Problem Solved:** No way to trace dependencies. Cannot understand impact of changes.

**How It Works:**
- Use Relationship type DEPENDS_ON
- Build graph from relationships
- Visualize or analyze dependencies
- Detect circular dependencies

**Data Required:**
- relationships with type DEPENDS_ON (already in Decision 05)

**Relationships:**
- Builds on Decision 05
- Enables Decision 15 (gap detection)

**Implementation Without Breaking TARGET:**
- Add dependency analysis to quality engine
- Optional visualization

**Risk:** LOW - uses existing relationship structure

---

#### Decision 13: Decision Register

**Status:** PROPOSED

**Purpose:** Every important decision must contain: formulation, author, date, rationale, alternatives, consequences, status, revision history.

**Problem Solved:** Decisions not formally tracked. No rationale recorded. Cannot understand why decisions were made.

**How It Works:**
- `Decision` entity (special type of KnowledgeStatement)
- Required fields: formulation, author, date, rationale, alternatives, consequences, status
- Status: PROPOSED | APPROVED | REJECTED | SUPERSEDED | UNDER_REVIEW
- Revision history for changes

**Data Required:**
- decisions: array of Decision objects
- Decision extends KnowledgeStatement with decision-specific fields

**Relationships:**
- Builds on Decision 01 and 06
- Enables Decision 14 (requirement traceability)

**Implementation Without Breaking TARGET:**
- Add Decision entity to data model
- Optional feature

**Risk:** MEDIUM - requires UI for decision management

---

#### Decision 14: Requirement Traceability

**Status:** PROPOSED

**Purpose:** Link requirements to decisions, components, evidence, and tests. Enable tracing why a specific function or rule exists.

**Problem Solved:** Requirements not linked to implementation. Cannot verify if requirements are met.

**How It Works:**
- `Requirement` entity (special type of KnowledgeStatement)
- Relationships: IMPLEMENTS, EVIDENCED_BY, TESTED_BY
- Traceability queries: "show all requirements for this component"
- Impact analysis: "what breaks if this requirement changes"

**Data Required:**
- requirements: array of Requirement objects
- relationships with types IMPLEMENTS, EVIDENCED_BY, TESTED_BY

**Relationships:**
- Builds on Decision 05 and 13
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add Requirement entity
- Use existing relationship types
- Optional feature

**Risk:** MEDIUM - requires UI for traceability

---

#### Decision 15: Knowledge Gap Detection

**Status:** PROPOSED

**Purpose:** Detect knowledge gaps: decision without rationale, requirement without verification, risk without response plan, component without purpose.

**Problem Solved:** Gaps not identified. User may have incomplete knowledge without awareness.

**How It Works:**
- Rule-based gap detection
- Examples: DECISION without rationale, RISK without mitigation, REQUIREMENT without evidence
- Signals flagged for user
- Not automatic fixes

**Data Required:**
- gapRules: array of validation rules
- GapSignal: { severity, code, affectedIds, explanation }

**Relationships:**
- Builds on Decision 13 and 14
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add gap detection to quality engine
- Optional feature

**Risk:** LOW - rule-based, no data structure changes

---

### BLOCK D: ADAPTIVE INTERVIEW

#### Decision 16: Adaptive Interview Engine

**Status:** PROPOSED

**Purpose:** System should ask questions based on object type, user answers, and detected gaps.

**Problem Solved:** Current v2.4.0 has static wizard. Questions not adaptive to context or gaps.

**How It Works:**
- Question queue generated from active modules and applicability rules
- Conditional branching based on previous answers
- Gap detection triggers additional questions
- Skip questions already answered with sufficient status

**Data Required:**
- interviewState: { currentStep, completedSteps, skippedSteps, answers }
- Module applicability rules (already in Decision 23)

**Relationships:**
- Builds on Decision 23 (conditional modules)
- Builds on Decision 15 (gap detection)

**Implementation Without Breaking TARGET:**
- Add interview state machine
- Preserve existing static wizard as fallback
- Gradual migration

**Risk:** HIGH - requires significant logic changes

---

#### Decision 17: Dynamic Question Generation

**Status:** PROPOSED

**Purpose:** Do not use exclusively fixed question list. Allow forming additional questions from context and object structure.

**Problem Solved:** Fixed questions cannot cover all scenarios. Cannot ask about specific gaps or contradictions.

**How It Works:**
- Template-based question generation
- Context-aware questions (e.g., "You mentioned X, how does it relate to Y?")
- Gap-driven questions (e.g., "Decision D has no rationale, please provide")

**Data Required:**
- questionTemplates: array of templates
- dynamicQuestionRules: generation logic

**Relationships:**
- Builds on Decision 16 (adaptive interview)
- Builds on Decision 11 and 15 (contradictions and gaps)

**Implementation Without Breaking TARGET:**
- Add dynamic question generator
- Optional feature
- Preserve fixed questions as baseline

**Risk:** MEDIUM - requires template system

---

#### Decision 18: Skip Intelligence

**Status:** PROPOSED

**Purpose:** Do not force user to answer questions that do not apply to their object.

**Problem Solved:** Current v2.4.0 shows all modules for a type. User must manually skip irrelevant ones.

**How It Works:**
- Applicability rules evaluated before showing question
- User can mark as NOT_APPLICABLE
- System learns from NOT_APPLICABLE choices
- Skip based on domain tags, object type, existing data

**Data Required:**
- applicability rules (already in Decision 23)
- skipPatterns: learned preferences

**Relationships:**
- Builds on Decision 23 (conditional modules)

**Implementation Without Breaking TARGET:**
- Add applicability evaluation to wizard
- Backward compatible: all modules shown if rules fail

**Risk:** LOW - logic enhancement, no breaking changes

---

#### Decision 19: Interview Memory

**Status:** PROPOSED

**Purpose:** Save answers and interview progress. User can continue work later.

**Problem Solved:** Current v2.4.0 saves draft but not interview state. Cannot resume from specific question.

**How It Works:**
- Save interview state with draft
- Resume from last answered question
- Show progress indicators
- Allow jumping to any answered question

**Data Required:**
- interviewState (already in Decision 16)
- Save to localStorage with draft

**Relationships:**
- Builds on existing localStorage persistence

**Implementation Without Breaking TARGET:**
- Add interview state to draft structure
- Backward compatible: if no interview state, start from beginning

**Risk:** LOW - extends existing persistence

---

#### Decision 20: Interview Depth

**Status:** PROPOSED

**Purpose:** Support depth modes: EXPRESS (quick creation), STANDARD (normal), DEEP (detailed), EXPERT (expert structuring). Modes change depth, not data meaning.

**Problem Solved:** One-size-fits-all interview. Cannot balance speed vs detail.

**How It Works:**
- Depth mode selector at start
- EXPRESS: only required fields
- STANDARD: required + recommended
- DEEP: all fields + evidence
- EXPERT: all fields + evidence + traceability
- Same data model, different question sets

**Data Required:**
- depthMode: EXPRESS | STANDARD | DEEP | EXPERT
- module depth configurations

**Relationships:**
- Builds on Decision 16 (adaptive interview)

**Implementation Without Breaking TARGET:**
- Add depth mode selector
- Default to STANDARD for backward compatibility
- Filter question queue based on mode

**Risk:** LOW - UI addition, no data model changes

---

### BLOCK E: MODULE SYSTEM

#### Decision 21: Declarative Module Registry

**Status:** PROPOSED

**Purpose:** Transition from hardcoded scenarios to declarative module registry. Module description separated from execution mechanism.

**Problem Solved:** v2.4.0 has modules hardcoded in library-v2.js. Cannot add modules without code changes.

**How It Works:**
- Module definitions as JSON data
- Registry loads modules from files
- Module execution via generic engine
- No arbitrary code execution from imported JSON

**Data Required:**
- moduleRegistry: array of ModuleDefinition objects
- ModuleDefinition already defined in SOURCE

**Relationships:**
- Builds on SOURCE module-types.ts
- Enables Decision 24 (custom modules)

**Implementation Without Breaking TARGET:**
- Extract module definitions from library-v2.js to JSON
- Add module loader
- Backward compatible: embedded modules still work

**Risk:** MEDIUM - requires refactoring module loading

---

#### Decision 22: Module Metadata

**Status:** PROPOSED

**Purpose:** Each module must have: unique ID, name, purpose, applicability, version, dependencies, activation conditions, mandatory status, compatibility status.

**Problem Solved:** Current v2.4.0 modules have partial metadata. No versioning, no dependency tracking, no compatibility status.

**How It Works:**
- Extend ModuleDefinition with full metadata
- version: semantic versioning
- dependencies: array of module IDs
- conflicts: array of module IDs
- mandatory: boolean
- compatibility: status for different schema versions

**Data Required:**
- Extended ModuleDefinition structure

**Relationships:**
- Builds on Decision 21 (declarative registry)
- Enables Decision 25 (module compatibility)

**Implementation Without Breaking TARGET:**
- Add metadata fields to module definitions
- Default values for backward compatibility
- Existing modules work with minimal metadata

**Risk:** LOW - metadata extension, no breaking changes

---

#### Decision 23: Conditional Modules

**Status:** PROPOSED

**Purpose:** Modules activate based on object context.

**Problem Solved:** Current v2.4.0 modules activate by project type A/B/C/D only. No fine-grained control.

**How It Works:**
- Applicability rules in ModuleDefinition
- Conditions: objectTypes, domainTags, data presence, dependencies
- Modules evaluated before inclusion in interview
- User can override

**Data Required:**
- applicability: { objectTypes?, requiredDomainTags?, excludedDomainTags?, dataConditions? }

**Relationships:**
- Builds on Decision 21 and 22
- Enables Decision 18 (skip intelligence)

**Implementation Without Breaking TARGET:**
- Add applicability evaluation
- Backward compatible: if no rules, show module
- Existing type-based rules converted to domainTags

**Risk:** LOW - logic enhancement

---

#### Decision 24: Custom Modules

**Status:** PROPOSED

**Purpose:** User can create own modules without changing application core.

**Problem Solved:** Users cannot extend module library. Limited to 30 predefined modules.

**How It Works:**
- Module editor UI
- Custom modules saved to localStorage or separate file
- Custom modules validated against schema
- Custom modules marked with source: "user"

**Data Required:**
- customModules: array of ModuleDefinition
- Module validation schema

**Relationships:**
- Builds on Decision 21 (declarative registry)
- Builds on Decision 22 (metadata)

**Implementation Without Breaking TARGET:**
- Add module editor UI
- Add custom module storage
- Optional feature

**Risk:** MEDIUM - requires UI and validation

---

#### Decision 25: Module Compatibility

**Status:** PROPOSED

**Purpose:** Support module compatibility checking: versions, dependencies, conflicts.

**Problem Solved:** No way to verify if modules work together. Dependencies not tracked.

**How It Works:**
- Compatibility checker before module activation
- Version constraints: semver ranges
- Dependency resolution
- Conflict detection
- Compatibility matrix

**Data Required:**
- Module dependencies and conflicts (already in Decision 22)
- compatibilityRules: validation logic

**Relationships:**
- Builds on Decision 22 (metadata)

**Implementation Without Breaking TARGET:**
- Add compatibility checker
- Run on module load or interview start
- Optional feature with warnings

**Risk:** LOW - validation logic

---

### BLOCK F: KNOWLEDGE QUALITY

#### Decision 26: Knowledge Quality Engine

**Status:** PROPOSED

**Purpose:** Create system for evaluating completeness, consistency, freshness, and verifiability of knowledge.

**Problem Solved:** No systematic quality checks. User has no visibility into knowledge quality.

**How It Works:**
- Quality checks run on demand or on save
- Dimensions: completeness, consistency, evidence, freshness, traceability, dependency integrity, schema validity
- Each check produces signals with severity
- Overall score as explainable indicator

**Data Required:**
- qualityReport: { completeness, consistency, evidence, freshness, signals }
- QualitySignal: { severity, code, affectedIds, explanation, recommendedAction }

**Relationships:**
- Builds on Decisions 11, 15 (contradiction and gap detection)
- Builds on Decisions 06, 07 (epistemic status and provenance)

**Implementation Without Breaking TARGET:**
- Add quality engine module
- Run checks on demand
- Optional feature

**Risk:** MEDIUM - requires rule engine and UI

---

#### Decision 27: Completeness Matrix

**Status:** PROPOSED

**Purpose:** Show which parts of object are described, partially filled, or missing.

**Problem Solved:** No visibility into completeness. User doesn't know what's missing.

**How It Works:**
- Completeness calculation per section
- Visual matrix: complete / partial / missing
- Required vs optional fields distinguished
- Progress indicators

**Data Required:**
- completenessReport: { sections: { id: { status, filled, total, required } } }

**Relationships:**
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add completeness calculation to quality engine
- Add UI for matrix display
- Optional feature

**Risk:** LOW - calculation logic and UI

---

#### Decision 28: Freshness Control

**Status:** PROPOSED

**Purpose:** Track outdated information. Distinguish: current, needs review, stale, historical.

**Problem Solved:** No way to identify stale data. Old information may be mistaken for current.

**How It Works:**
- Freshness status per statement
- Rules: age thresholds, verification expiration
- Visual indicators for stale data
- Review reminders

**Data Required:**
- freshnessStatus: CURRENT | NEEDS_REVIEW | STALE | HISTORICAL
- lastVerifiedAt timestamp

**Relationships:**
- Builds on Decision 07 (provenance)
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add freshness status to data model
- Add freshness rules to quality engine
- Default to CURRENT for existing data

**Risk:** LOW - status field and rules

---

#### Decision 29: Validation Profiles

**Status:** PROPOSED

**Purpose:** Allow different validation rules for different domains. Legal project requires different checks than game development.

**Problem Solved:** One-size-fits-all validation. Domain-specific requirements not addressed.

**How It Works:**
- Validation profiles per domain or object type
- Profile selection based on domainTags
- Custom rule sets per profile
- User can create custom profiles

**Data Required:**
- validationProfiles: { [domain]: rules }
- activeProfile: string

**Relationships:**
- Builds on Decision 02 (flexible classification)
- Part of Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add validation profile system
- Default profile for backward compatibility
- Optional feature

**Risk:** MEDIUM - requires profile management UI

---

#### Decision 30: Quality Gates

**Status:** PROPOSED

**Purpose:** Define readiness conditions. Cannot declare object fully documented if critical requirements unknown.

**Problem Solved:** No quality gates. User can export incomplete or inconsistent knowledge.

**How It Works:**
- Quality gate definitions
- Gates checked before export or handoff
- Gates block action if not met
- User can override with explicit confirmation

**Data Required:**
- qualityGates: { [gateId]: { conditions, severity } }

**Relationships:**
- Builds on Decision 26 (quality engine)

**Implementation Without Breaking TARGET:**
- Add quality gate checks
- Run before export
- Optional feature with override

**Risk:** LOW - validation logic

---

### BLOCK G: DOCUMENTS & KNOWLEDGE TRANSFER

#### Decision 31: Universal Document Generator

**Status:** PROPOSED

**Purpose:** Support generating different representations of same knowledge base.

**Problem Solved:** Current v2.4.0 generates only SHORT and FULL. Cannot produce audience-specific documents.

**How It Works:**
- Document generator takes KnowledgeSpace and configuration
- Templates for different document types
- Single source of truth: KnowledgeSpace
- No independent data sources per document type

**Data Required:**
- DocumentKind already defined in SOURCE
- documentTemplates: { [kind]: template }

**Relationships:**
- Builds on Decision 01 (universal model)
- Builds on SOURCE document-types.ts

**Implementation Without Breaking TARGET:**
- Add document generator module
- Preserve existing SHORT/FULL generators
- Add new document types gradually

**Risk:** MEDIUM - requires template system

---

#### Decision 32: Multiple Output Formats

**Status:** PROPOSED

**Purpose:** Support: SHORT CAPSULE, FULL SARCOPHAGUS, TECHNICAL BLUEPRINT, BUSINESS PASSPORT, LEGAL DOSSIER, RESEARCH DOSSIER, OPERATIONAL MANUAL, DEVELOPMENT PLAN, AUDIT REPORT.

**Problem Solved:** Limited to SHORT/FULL. Cannot produce domain-specific documents.

**How It Works:**
- DocumentKind enum extended
- Template per document type
- Audience-specific content selection
- Privacy level filtering

**Data Required:**
- DocumentKind: extended enum
- documentTemplates: per-type templates

**Relationships:**
- Builds on Decision 31 (universal generator)

**Implementation Without Breaking TARGET:**
- Add new document types
- Preserve existing SHORT/FULL
- Optional feature

**Risk:** LOW - additive feature

---

#### Decision 33: Audience-Aware Export

**Status:** PROPOSED

**Purpose:** Generate representations for different recipients: owner, developer, auditor, lawyer, manager, new participant, AI system.

**Problem Solved:** One document for all audiences. Cannot filter content by recipient needs.

**How It Works:**
- Audience parameter in document generation
- Content filtering based on audience
- Privacy level respect (PUBLIC/INTERNAL/CONFIDENTIAL/RESTRICTED)
- Audience-specific emphasis

**Data Required:**
- audience: audience type
- privacyLevel: per-statement or per-section

**Relationships:**
- Builds on Decision 32 (multiple formats)
- Builds on Decision 37 (privacy levels)

**Implementation Without Breaking TARGET:**
- Add audience parameter to generator
- Add privacy levels to data model
- Optional feature

**Risk:** MEDIUM - requires privacy classification

---

#### Decision 34: Handover Protocol

**Status:** PROPOSED

**Purpose:** Create standard for transferring object to another person, team, or AI system. Include context, current status, constraints, decisions, open questions, next actions.

**Problem Solved:** No structured handover. Context transfer ad-hoc and incomplete.

**How It Works:**
- Handover document template
- Required sections: context, status, constraints, decisions, questions, next actions
- Handover checklist
- Version tracking of handovers

**Data Required:**
- handoverTemplate: document template
- handoverHistory: array of past handovers

**Relationships:**
- Builds on Decision 31 (document generator)
- Builds on Decision 13 (decision register)

**Implementation Without Breaking TARGET:**
- Add handover document type
- Add handover UI
- Optional feature

**Risk:** LOW - document template and UI

---

#### Decision 35: Context Compression

**Status:** PROPOSED

**Purpose:** Support compact representation of large knowledge volumes without losing critical connections and constraints. Compression must not turn unknown into known or remove important caveats.

**Problem Solved:** Large documents hard to digest. No way to create summary without losing nuance.

**How It Works:**
- Compression algorithms preserve epistemic status
- Critical constraints always included
- Unknown explicitly marked in compressed form
- User controls compression level

**Data Required:**
- compressionLevel: LOW | MEDIUM | HIGH
- compressionRules: what to preserve at each level

**Relationships:**
- Builds on Decision 06 (epistemic status)
- Builds on Decision 31 (document generator)

**Implementation Without Breaking TARGET:**
- Add compression logic to generator
- Optional feature

**Risk:** MEDIUM - requires careful rule design

---

### BLOCK H: SAFETY & LIFECYCLE

#### Decision 36: Data Safety

**Status:** PROPOSED

**Purpose:** Ensure: local work, backup, restore, integrity check, import control, protection from corrupted files.

**Problem Solved:** v2.4.0 has basic JSON export/import. No integrity checks, no backups, no corruption recovery.

**How It Works:**
- Automatic backup before destructive operations
- Schema validation on import
- Integrity checksums
- Corruption detection and recovery
- Import preview and confirmation

**Data Required:**
- backupHistory: array of backups
- integrityChecksum: hash of data
- validationSchema: JSON schema

**Relationships:**
- Builds on existing JSON import/export
- Enables Decision 38 (schema versioning)

**Implementation Without Breaking TARGET:**
- Add backup system
- Add validation to import
- Enhance existing export/import

**Risk:** MEDIUM - requires storage and validation logic

---

#### Decision 37: Privacy Levels

**Status:** PROPOSED

**Purpose:** Support information classification: PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED. Export must respect access restrictions.

**Problem Solved:** No privacy classification. Risk of leaking sensitive data in exports.

**How It Works:**
- Privacy level per statement or section
- Export filtering based on target audience
- Privacy warnings before export
- Audit log of exports

**Data Required:**
- privacyLevel: PUBLIC | INTERNAL | CONFIDENTIAL | RESTRICTED
- exportTarget: audience type

**Relationships:**
- Builds on Decision 33 (audience-aware export)

**Implementation Without Breaking TARGET:**
- Add privacy level to data model
- Add filtering to export
- Default to INTERNAL for existing data

**Risk:** MEDIUM - requires classification and filtering

---

#### Decision 38: Schema Versioning

**Status:** PROPOSED

**Purpose:** Introduce schema versioning. Old versions must remain recognizable. Migrations must have compatibility check and clear report.

**Problem Solved:** No schema versioning. Cannot detect data format changes. Migration risky.

**How It Works:**
- schemaVersion field in KnowledgeSpace
- Migration paths between versions
- Compatibility check before load
- Migration report with changes
- Rollback capability

**Data Required:**
- schemaVersion: string
- migrationPaths: { [from]: { to: migrationFunction } }

**Relationships:**
- Builds on Decision 36 (data safety)
- Enables v2.4.0 migration

**Implementation Without Breaking TARGET:**
- Add schemaVersion to data model
- Add migration system
- Default to "2.4.0" for existing data
- Critical for compatibility

**Risk:** HIGH - requires migration system

---

#### Decision 39: Object Lifecycle

**Status:** PROPOSED

**Purpose:** Support states: DRAFT, ACTIVE, ON_HOLD, UNDER_REVIEW, COMPLETED, ARCHIVED, TRANSFERRED. Completed object must not automatically lose history.

**Problem Solved:** Current v2.4.0 has basic status (emoji + text). No formal lifecycle. History not preserved on completion.

**How It Works:**
- Lifecycle state machine
- State transitions with rules
- History preserved in all states
- Archive on completion (not delete)

**Data Required:**
- lifecycleState: DRAFT | ACTIVE | ON_HOLD | UNDER_REVIEW | COMPLETED | ARCHIVED | TRANSFERRED
- stateHistory: array of state transitions

**Relationships:**
- Builds on Decision 10 (knowledge history)

**Implementation Without Breaking TARGET:**
- Add lifecycle state to data model
- Add state transition rules
- Map existing status to lifecycle state
- Backward compatible

**Risk:** LOW - state field with mapping

---

#### Decision 40: Human Authority

**Status:** PROPOSED

**Purpose:** Final decisions remain with authorized human. System can analyze, recommend, detect contradictions, show risks, prepare options. System must not silently change confirmed facts, make legally significant decisions, or claim owner authority.

**Problem Solved:** System could inadvertently make decisions. User sovereignty not protected.

**How It Works:**
- All significant changes require explicit confirmation
- AI suggestions marked as suggestions, not facts
- Legal/financial decisions require explicit user approval
- Audit log of system actions vs user actions

**Data Required:**
- actionLog: { actor: SYSTEM | USER, action, timestamp, approvedBy }
- approvalRequired: boolean flag for sensitive operations

**Relationships:**
- Cross-cutting principle affecting all decisions

**Implementation Without Breaking TARGET:**
- Add confirmation dialogs for destructive operations
- Add action logging
- Mark AI suggestions clearly
- No breaking changes

**Risk:** LOW - UI and logging additions

---

## 5. IMPLEMENTATION MATRIX

### 5.1 Current Implementation Status

| Decision | Status in v2.4.0 | Status in SOURCE | Implementation Complexity |
|----------|------------------|------------------|---------------------------|
| D01 Universal Model | ❌ Partial (A/B/C/D) | ✅ Concept (KnowledgeObject) | HIGH |
| D02 Flexible Classification | ❌ Fixed A/B/C/D | ✅ Principle (domainTags) | MEDIUM |
| D03 Multi-Domain | ❌ Single type | ✅ Principle (domainTags array) | LOW |
| D04 Object Hierarchy | ❌ Flat | ❌ Not defined | MEDIUM |
| D05 Object Relationships | ❌ None | ✅ Concept (Relationship) | MEDIUM |
| D06 Knowledge Types | ❌ None | ✅ Contract (EpistemicStatus) | MEDIUM |
| D07 Provenance | ❌ None | ✅ Contract (Provenance) | MEDIUM |
| D08 Confidence | ❌ None | ❌ Not defined | LOW |
| D09 Evidence | ❌ None | ❌ Not defined | MEDIUM |
| D10 Knowledge History | ❌ None | ❌ Not defined | MEDIUM |
| D11 Contradiction Detection | ❌ None | ❌ Not defined | MEDIUM |
| D12 Dependency Graph | ❌ None | ❌ Not defined | LOW |
| D13 Decision Register | ❌ None | ❌ Not defined | MEDIUM |
| D14 Requirement Traceability | ❌ None | ❌ Not defined | MEDIUM |
| D15 Gap Detection | ❌ None | ✅ Concept (quality engine) | LOW |
| D16 Adaptive Interview | ❌ Static wizard | ✅ Concept (adaptive) | HIGH |
| D17 Dynamic Questions | ❌ Fixed questions | ❌ Not defined | MEDIUM |
| D18 Skip Intelligence | ❌ Manual skip | ✅ Concept (applicability) | LOW |
| D19 Interview Memory | ⚠️ Partial (draft) | ❌ Not defined | LOW |
| D20 Interview Depth | ❌ None | ❌ Not defined | LOW |
| D21 Declarative Modules | ❌ Hardcoded | ✅ Contract (ModuleDefinition) | MEDIUM |
| D22 Module Metadata | ⚠️ Partial (version, type) | ✅ Contract (extended metadata) | LOW |
| D23 Conditional Modules | ⚠️ Partial (type-based) | ✅ Concept (applicability rules) | LOW |
| D24 Custom Modules | ❌ None | ❌ Not defined | MEDIUM |
| D25 Module Compatibility | ❌ None | ✅ Concept (dependencies/conflicts) | LOW |
| D26 Quality Engine | ❌ None | ✅ Concept (quality checks) | MEDIUM |
| D27 Completeness Matrix | ❌ None | ❌ Not defined | LOW |
| D28 Freshness Control | ❌ None | ❌ Not defined | LOW |
| D29 Validation Profiles | ❌ None | ❌ Not defined | MEDIUM |
| D30 Quality Gates | ❌ None | ❌ Not defined | LOW |
| D31 Universal Document Generator | ⚠️ Partial (SHORT/FULL) | ✅ Contract (DocumentKind) | MEDIUM |
| D32 Multiple Output Formats | ❌ Only SHORT/FULL | ✅ Contract (extended kinds) | LOW |
| D33 Audience-Aware Export | ❌ None | ❌ Not defined | MEDIUM |
| D34 Handover Protocol | ❌ None | ❌ Not defined | LOW |
| D35 Context Compression | ❌ None | ❌ Not defined | MEDIUM |
| D36 Data Safety | ⚠️ Partial (JSON export) | ✅ Concept (backup, validation) | MEDIUM |
| D37 Privacy Levels | ❌ None | ❌ Not defined | MEDIUM |
| D38 Schema Versioning | ❌ None | ❌ Not defined | HIGH |
| D39 Object Lifecycle | ⚠️ Partial (status emoji) | ❌ Not defined | LOW |
| D40 Human Authority | ⚠️ Partial (user control) | ✅ Principle | LOW |

**Legend:**
- ✅ Fully implemented or defined
- ⚠️ Partially implemented
- ❌ Not implemented

### 5.2 Compatibility Assessment

**Decisions that can be added WITHOUT breaking v2.4.0:**
- D03 Multi-Domain (data structure already supports arrays)
- D08 Confidence (optional field with default)
- D12 Dependency Graph (uses existing relationship structure)
- D15 Gap Detection (rule-based, no data changes)
- D18 Skip Intelligence (logic enhancement)
- D19 Interview Memory (extends existing persistence)
- D20 Interview Depth (UI addition)
- D22 Module Metadata (metadata extension)
- D23 Conditional Modules (logic enhancement)
- D25 Module Compatibility (validation logic)
- D27 Completeness Matrix (calculation logic)
- D28 Freshness Control (status field)
- D30 Quality Gates (validation logic)
- D32 Multiple Output Formats (additive feature)
- D34 Handover Protocol (document template)
- D39 Object Lifecycle (state field with mapping)
- D40 Human Authority (UI and logging)

**Decisions that require ADAPTER for compatibility:**
- D01 Universal Model (need adapter from v2.4.0 structure)
- D02 Flexible Classification (map A/B/C/D to domainTags)
- D04 Object Hierarchy (add relationship support)
- D05 Object Relationships (add relationship storage)
- D06 Knowledge Types (add epistemicStatus to existing fields)
- D07 Provenance (add provenance to existing data)
- D09 Evidence (add evidence storage)
- D10 Knowledge History (add revision tracking)
- D11 Contradiction Detection (add quality engine)
- D13 Decision Register (add decision entity)
- D14 Requirement Traceability (add requirement entity)
- D16 Adaptive Interview (refactor wizard logic)
- D17 Dynamic Questions (add template system)
- D21 Declarative Modules (refactor module loading)
- D24 Custom Modules (add module editor)
- D26 Quality Engine (add quality module)
- D29 Validation Profiles (add profile system)
- D31 Universal Document Generator (refactor generator)
- D33 Audience-Aware Export (add privacy classification)
- D35 Context Compression (add compression logic)
- D36 Data Safety (enhance import/export)
- D37 Privacy Levels (add privacy fields)

**Decisions that require ARCHITECTURAL PHASE:**
- D38 Schema Versioning (critical for migration strategy)

---

## 6. ARCHITECTURAL RISKS

### 6.1 God Object Risk

**Risk:** Single KnowledgeSpace entity becomes too large and complex.

**Mitigation:**
- Keep KnowledgeSpace as container only
- Logic in separate engines (quality, interview, document)
- Modular design with clear boundaries

### 6.2 Hardcoded Domain Logic Risk

**Risk:** Universal model still contains software-centric assumptions.

**Mitigation:**
- Domain rules in profiles/modules, not core
- Review core model for domain assumptions
- Test with non-software use cases

### 6.3 Duplicate Source of Truth Risk

**Risk:** Multiple independent data sources for different document types.

**Mitigation:**
- Single KnowledgeSpace as source of truth
- All documents generated from KnowledgeSpace
- No independent storage per document type

### 6.4 Schema Drift Risk

**Risk:** Incompatible schema versions without migration path.

**Mitigation:s**
- Schema versioning (D38) as priority
- Migration paths with tests
- Compatibility checks before load
- Migration reports

### 6.5 Hidden Data Loss Risk

**Risk:** Silent data loss during migration or transformation.

**Mitigation:**
- Migration preview and confirmation
- Backup before migration
- Migration report with changes
- No silent transformations

### 6.6 Unverifiable Knowledge Risk

**Risk:** Facts without provenance treated as verified.

**Mitigation:**
- Epistemic status separation (D06)
- Provenance tracking (D07)
- Quality engine evidence checks (D26)
- UI clearly distinguishes status

### 6.7 False Certainty Risk

**Risk:** Assumptions presented as facts.

**Mitigation:**
- Strict epistemic status enforcement
- No auto-promotion of ASSUMPTION to FACT
- Visual indicators for status
- AI suggestions marked as suggestions

### 6.8 Module Coupling Risk

**Risk:** Excessive dependencies between modules.

**Mitigation:**
- Module dependency tracking (D22)
- Compatibility checking (D25)
- Minimize required dependencies
- Circular dependency detection

### 6.9 AI Dependency Risk

**Risk:** System cannot work without AI.

**Mitigation:**
- AI optional principle (D006)
- All core functions work without AI
- AI as enhancement, not dependency
- Offline-first design

### 6.10 Export Leakage Risk

**Risk:** Sensitive data leaked in exports.

**Mitigation:**
- Privacy levels (D37)
- Audience-aware export (D33)
- Export preview
- Privacy warnings

### 6.11 Migration Lock-in Risk

**Risk:** Cannot update old data.

**Mitigation:**
- Schema versioning (D38)
- Migration paths for all versions
- Backward compatibility
- v2.4.0 import support

### 6.12 Feature Regression Risk

**Risk:** Loss of existing v2.4.0 functionality.

**Mitigation:**
- Preservation principle (D008)
- Adapter layer for compatibility
- Comprehensive testing
- No removal without explicit decision

### 6.13 Uncontrolled Automation Risk

**Risk:** Automatic decisions without user approval.

**Mitigation:**
- Human authority principle (D40)
- Confirmation for significant changes
- Action logging
- AI suggestions marked

### 6.14 UI-Driven Architecture Risk

**Risk:** Core model driven by UI requirements.

**Mitigation:**
- Core model independent of UI
- UI as presentation layer
- Multiple UI implementations possible
- Core contracts in SOURCE

### 6.15 Unbounded Complexity Risk

**Risk:** System complexity grows without measurable benefit.

**Mitigation:**
- Progressive complexity principle
- Each decision requires clear benefit
- Phased implementation
- Regular complexity review

---

## 7. TARGET DATA MODEL

### 7.1 Proposed Universal Project Structure

```typescript
interface UniversalProject {
  // === IDENTITY ===
  id: string;
  name: string;
  version: string;
  checkpointDate: ISO8601Date;
  
  // === CLASSIFICATION ===
  objectType: string;              // Free-form, not enum
  domainTags: string[];           // Multi-domain support
  legacyType?: "A" | "B" | "C" | "D";  // For v2.4.0 compatibility
  
  // === LIFECYCLE ===
  lifecycleState: "DRAFT" | "ACTIVE" | "ON_HOLD" | "UNDER_REVIEW" | "COMPLETED" | "ARCHIVED" | "TRANSFERRED";
  statusEmoji: string;
  statusText: string;
  
  // === ESSENTIAL CORE ===
  purpose: string;
  principles: Principle[];
  identityAnchor: string;
  
  // === PARTICIPANTS ===
  participants: Participant[];
  
  // === ARCHITECTURE ===
  architecture: Architecture;
  
  // === MODULES ===
  modules: ModuleInstance[];
  
  // === PROCESSES ===
  processes: Process[];
  
  // === DATA ===
  dataAssets: DataAsset[];
  
  // === TECHNOLOGIES ===
  technologies: Technology[];
  
  // === INTEGRATIONS ===
  integrations: Integration[];
  
  // === DOCUMENTS ===
  documents: Document[];
  
  // === DECISIONS ===
  decisions: Decision[];
  
  // === TASKS ===
  tasks: Task[];
  
  // === RISKS ===
  risks: Risk[];
  
  // === DEPENDENCIES ===
  dependencies: Dependency[];
  
  // === RELATIONSHIPS ===
  relationships: Relationship[];
  
  // === HISTORY ===
  history: HistoryEntry[];
  revisions: Revision[];
  
  // === KNOWLEDGE STATEMENTS ===
  statements: KnowledgeStatement[];
  
  // === EVIDENCE ===
  evidence: Evidence[];
  
  // === METADATA ===
  metadata: {
    createdAt: ISO8601Date;
    updatedAt: ISO8601Date;
    schemaVersion: string;
    privacyLevel: "PUBLIC" | "INTERNAL" | "CONFIDENTIAL" | "RESTRICTED";
    tags: string[];
    customFields: Record<string, any>;
  };
}
```

### 7.2 v2.4.0 to Universal Mapping

| v2.4.0 Field | Universal Field | Notes |
|--------------|-----------------|-------|
| type | domainTags + legacyType | A/B/C/D preserved as legacyType, converted to domainTags |
| name | name | Direct mapping |
| version | version | Direct mapping |
| date | checkpointDate | Direct mapping |
| status | lifecycleState + statusEmoji + statusText | Parse emoji/text, map to lifecycleState |
| philosophy | principles | Convert string to array |
| purpose | purpose | Direct mapping |
| architecture | architecture | Direct mapping |
| typeSpecific.module_MXX | modules | Map to module instances |
| optional.* | Optional fields | Preserve if filled |

---

## 8. MODULE SYSTEM CONCEPT

### 8.1 Module Definition Structure

```typescript
interface ModuleDefinition {
  // === IDENTITY ===
  id: string;
  version: string;
  title: string;
  description: string;
  
  // === APPLICABILITY ===
  domainTags: string[];
  objectType?: string[];
  requiredDomainTags?: string[];
  excludedDomainTags?: string[];
  
  // === CONTENT ===
  fields: ModuleField[];
  instructions: string[];
  examples: ModuleExample[];
  
  // === DEPENDENCIES ===
  dependencies: string[];
  conflicts: string[];
  
  // === COMPLETENESS ===
  completenessCriteria: string[];
  
  // === METADATA ===
  required: boolean;
  source: string[];
  author?: string;
  license?: string;
  
  // === COMPATIBILITY ===
  compatibility: {
    minSchemaVersion?: string;
    maxSchemaVersion?: string;
  };
}
```

### 8.2 M01-M30 Migration Strategy

**FACT:** v2.4.0 has 30 modules with valuable content.

**Strategy:**
1. Inventory each module individually
2. Preserve ID, name, description, fields, examples
3. Convert `type: ["A", "B", "C", "D"]` to `domainTags`
4. Convert `conditional_required_for` to applicability rules
5. Mark source projects
6. Review for universal applicability
7. Flag domain-specific modules
8. Create migration report per module

**No automatic universal classification.** Each module requires manual review.

---

## 9. ADAPTIVE INTERVIEW CONCEPT

### 9.1 Interview State Structure

```typescript
interface InterviewState {
  currentStep: string;
  completedSteps: string[];
  skippedSteps: string[];
  answers: Record<string, Answer>;
  depthMode: "EXPRESS" | "STANDARD" | "DEEP" | "EXPERT";
  confidence: Record<string, "HIGH" | "MEDIUM" | "LOW">;
  startedAt: ISO8601Date;
  lastActivityAt: ISO8601Date;
}

interface Answer {
  value: any;
  epistemicStatus: "FACT" | "ASSUMPTION" | "PLAN" | "UNKNOWN";
  provenance: Provenance;
  timestamp: ISO8601Date;
  confidence?: "HIGH" | "MEDIUM" | "LOW";
}
```

### 9.2 Question Queue Generation

**Algorithm:**
1. Start with required modules
2. Evaluate applicability rules for each module
3. Add conditional modules based on domainTags and existing data
4. Run gap detection to identify missing information
5. Generate dynamic questions for gaps and contradictions
6. Filter by depth mode
7. Remove questions already answered with sufficient status
8. Sort by priority and dependencies

### 9.3 Skip Intelligence

**Rules:**
- Skip if module not applicable (domainTags mismatch)
- Skip if field already has value with epistemicStatus FACT
- Skip if user previously marked as NOT_APPLICABLE
- Show skip reason to user

---

## 10. KNOWLEDGE QUALITY ENGINE CONCEPT

### 10.1 Quality Dimensions

```typescript
interface QualityReport {
  completeness: CompletenessScore;
  consistency: ConsistencyReport;
  evidence: EvidenceReport;
  freshness: FreshnessReport;
  traceability: TraceabilityReport;
  dependencyIntegrity: DependencyReport;
  schemaValidity: SchemaValidityReport;
  signals: QualitySignal[];
  overallScore: number;
}

interface QualitySignal {
  id: string;
  severity: "INFO" | "WARNING" | "ERROR";
  code: string;
  affectedIds: string[];
  explanation: string;
  context: any;
  recommendedAction: string;
  status: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
}
```

### 10.2 Completeness Scoring

**Rules:**
- Required fields: 100% weight
- Recommended fields: 50% weight
- Optional fields: 10% weight
- Per-section scoring
- Overall score as weighted average

### 10.3 Consistency Checking

**Rules:**
- Same field has different values in different statements
- Decision contradicts requirement
- Risk has no mitigation plan
- Requirement has no evidence
- Circular dependencies

### 10.4 Evidence Checking

**Rules:**
- FACT statements must have evidence
- ASSUMPTION statements marked as such
- UNKNOWN explicitly marked
- Evidence source verification (if possible)

---

## 11. DOCUMENT GENERATION & HANDOVER CONCEPT

### 11.1 Document Generation Pipeline

```
KnowledgeSpace → Document Configuration → Template Engine → Document
```

**Components:**
- Document Generator: orchestrates generation
- Template Engine: applies templates to data
- Privacy Filter: filters based on audience
- Compression Engine: compresses if requested
- Export Formatter: outputs final format (Markdown, PDF, etc.)

### 11.2 Document Types

**SHORT CAPSULE:**
- Purpose: Quick context transfer
- Length: 1-2 pages
- Content: Identity, status, purpose, key principles, architecture summary, next step

**FULL SARCOPHAGUS:**
- Purpose: Complete project documentation
- Length: Comprehensive
- Content: All sections from KnowledgeSpace

**TECHNICAL BLUEPRINT:**
- Purpose: Architecture and implementation details
- Audience: Developers
- Content: Architecture, components, technologies, integrations, decisions

**AI HANDOVER:**
- Purpose: Transfer to AI system
- Audience: AI
- Content: Context, status, constraints, decisions, questions, next actions, instructions

**PROJECT AUDIT:**
- Purpose: State and quality assessment
- Audience: Auditors, managers
- Content: Status, risks, quality report, evidence, gaps

**CHANGELOG:**
- Purpose: History of changes
- Content: Revision history, decision changes, status changes

**CUSTOM:**
- Purpose: User-defined documents
- Content: User-specified template

### 11.3 Handover Protocol

**Required Sections:**
1. Context: What is this object?
2. Current Status: Where are we now?
3. Constraints: What cannot be changed?
4. Decisions: What has been decided?
5. Open Questions: What is unknown?
6. Next Actions: What to do next?
7. Instructions: How to continue?

**Handover Checklist:**
- [ ] Context provided
- [ ] Status current
- [ ] Constraints listed
- [ ] Key decisions included
- [ ] Open questions explicit
- [ ] Next actions specific
- [ ] Contact information provided

---

## 12. SAFETY & MIGRATION CONCEPT

### 12.1 Schema Versioning Strategy

**Version Format:** Semantic versioning (MAJOR.MINOR.PATCH)

**Migration Rules:**
- MAJOR: Breaking changes, requires migration
- MINOR: Additive changes, backward compatible
- PATCH: Bug fixes, no data changes

**Migration Process:**
1. Detect schema version on load
2. Check if migration path exists
3. Show migration preview
4. Create backup
5. Execute migration
6. Validate result
7. Show migration report
8. User confirms

### 12.2 v2.4.0 Migration Path

**Steps:**
1. Recognize v2.4.0 format (no schemaVersion field)
2. Validate v2.4.0 structure
3. Map fields to universal model
4. Convert A/B/C/D to domainTags
5. Convert modules to new format
6. Add schemaVersion: "3.0.0"
7. Generate migration report
8. Show preview
9. User confirms
10. Save as universal format
11. Keep original v2.4.0 backup

**Migration Report Contents:**
- Fields mapped
- Fields transformed
- Fields lost (if any)
- Fields added with defaults
- Modules converted
- Warnings

### 12.3 Data Safety Measures

**Backup:**
- Automatic backup before any destructive operation
- Backup history with timestamps
- Manual backup on user request
- Backup validation

**Import Validation:**
- Schema validation before applying
- Type checking
- Size limits
- Malformed data detection
- Preview before confirmation

**Corruption Recovery:**
- Integrity checksums
- Corruption detection on load
- Partial recovery from last valid state
- Error reporting

---

## 13. ROADMAP

### PHASE 0: PRESERVATION

**Goal:** Protect existing TARGET, document uncommitted changes, baseline current behavior.

**Result:**
- Uncommitted changes documented and preserved
- Current behavior baseline recorded
- v2.4.0 test suite verified
- Backup of current state created

**Dependencies:** None

**Risks:** Low

**Completion Criteria:**
- Uncommitted changes documented in this blueprint
- v2.4.0 tests pass
- Current behavior documented
- Backup created

**Tests:** Existing v2.4.0 test suite

**Affected Functions:** None (documentation only)

---

### PHASE 1: UNIVERSAL KNOWLEDGE MODEL

**Goal:** Implement universal object model, knowledge types, provenance, relationships.

**Result:**
- UniversalProject data structure defined
- EpistemicStatus implemented
- Provenance tracking implemented
- Relationship types implemented
- v2.4.0 adapter created

**Dependencies:** PHASE 0

**Risks:** HIGH (data model changes)

**Completion Criteria:**
- TypeScript contracts defined
- Adapter layer passes v2.4.0 data
- New data structure can store v2.4.0 data without loss
- Migration path defined

**Tests:**
- Adapter tests for v2.4.0 data
- Round-trip tests (v2.4.0 → universal → v2.4.0)
- Schema validation tests

**Affected Functions:**
- Data storage
- Import/export
- Document generation (partial)

---

### PHASE 2: UNIVERSAL MODULE SYSTEM

**Goal:** Implement declarative module registry, profiles, custom modules, compatibility checking.

**Result:**
- Module registry implemented
- M01-M30 migrated to new format
- Custom module editor implemented
- Compatibility checking implemented
- Applicability rules implemented

**Dependencies:** PHASE 1

**Risks:** MEDIUM (module refactoring)

**Completion Criteria:**
- All 30 modules migrated
- Module registry loads modules
- Custom modules can be created
- Compatibility checks pass
- Applicability rules work

**Tests:**
- Module migration tests
- Module loading tests
- Compatibility check tests
- Custom module validation tests

**Affected Functions:**
- Module loading
- Interview wizard
- Library management

---

### PHASE 3: ADAPTIVE INTERVIEW

**Goal:** Implement adaptive questions, depth modes, progress saving, skip intelligence.

**Result:**
- Interview state machine implemented
- Adaptive question queue implemented
- Depth modes implemented
- Interview memory implemented
- Skip intelligence implemented

**Dependencies:** PHASE 2

**Risks:** HIGH (wizard logic changes)

**Completion Criteria:**
- Interview state saved and restored
- Question queue adapts to context
- Depth modes filter questions correctly
- Skip intelligence works
- Progress tracking accurate

**Tests:**
- Interview state tests
- Question queue tests
- Depth mode tests
- Skip logic tests

**Affected Functions:**
- Interview wizard
- Draft persistence
- User experience

---

### PHASE 4: KNOWLEDGE QUALITY ENGINE

**Goal:** Implement completeness, consistency, evidence, freshness, gap detection.

**Result:**
- Quality engine implemented
- Completeness matrix implemented
- Consistency checks implemented
- Evidence checks implemented
- Freshness tracking implemented
- Gap detection implemented

**Dependencies:** PHASE 1

**Risks:** MEDIUM (new module)

**Completion Criteria:**
- Quality report generated
- All quality dimensions checked
- Signals actionable
- Quality gates implemented

**Tests:**
- Quality check tests
- Signal generation tests
- Gate validation tests

**Affected Functions:**
- Quality checks (new)
- Export (gates)
- UI (quality display)

---

### PHASE 5: DOCUMENT & HANDOVER ENGINE

**Goal:** Implement multi-format generation, audience-aware export, handover protocol, compression.

**Result:**
- Document generator refactored
- Multiple output formats implemented
- Audience-aware export implemented
- Handover protocol implemented
- Context compression implemented

**Dependencies:** PHASE 1, PHASE 4

**Risks:** MEDIUM (generator refactoring)

**Completion Criteria:**
- All document types generate correctly
- Audience filtering works
- Handover document complete
- Compression preserves critical info

**Tests:**
- Document generation tests
- Audience filtering tests
- Handover tests
- Compression tests

**Affected Functions:**
- Document generation
- Export
- Import (new formats)

---

### PHASE 6: DATA SAFETY & MIGRATION

**Goal:** Implement schema versioning, import validation, backup, recovery, v2.4.0 migration.

**Result:**
- Schema versioning implemented
- Import validation implemented
- Backup system implemented
- Recovery tools implemented
- v2.4.0 migration implemented

**Dependencies:** PHASE 1

**Risks:** HIGH (migration critical)

**Completion Criteria:**
- Schema version tracked
- Import validated before application
- Backups created automatically
- v2.4.0 data migrates correctly
- Migration report accurate

**Tests:**
- Schema versioning tests
- Import validation tests
- Backup tests
- Migration tests (v2.4.0 → universal)

**Affected Functions:**
- Import/export
- Data storage
- Migration

---

### PHASE 7: INTEGRATION

**Goal:** Gradual integration with main application after separate approval.

**Result:**
- Universal model integrated
- v2.4.0 compatibility maintained
- UI updated for new features
- User migration path provided

**Dependencies:** PHASES 1-6

**Risks:** HIGH (integration complexity)

**Completion Criteria:**
- v2.4.0 still works
- New features accessible
- Migration path clear
- No data loss
- All tests pass

**Tests:**
- Integration tests
- Regression tests (v2.4.0)
- Migration tests
- E2E tests

**Affected Functions:**
- All functions
- UI
- User experience

---

## 14. OPEN ARCHITECTURAL QUESTIONS

1. **Universal Model Scope:** Is the proposed UniversalProject model truly universal, or does it still carry software-centric bias? Should we test with non-software use cases during prototyping?

2. **Technology Stack:** SOURCE proposes TypeScript as recommended, but React, Vite, and monorepo are DEFERRED. Should we prototype with vanilla JS/TypeScript first before committing to a framework?

3. **Module Granularity:** Should M01-M30 be preserved as-is, split into smaller modules, or consolidated? Some current modules are quite large (e.g., M06 covers bugs, lessons, fixes).

4. **Relationship Storage:** Should relationships be stored as embedded arrays or separate entities? Embedded is simpler but separate entities scale better.

5. **History Storage:** Should we use full history (all changes) or snapshot history (key versions)? Full history provides audit trail but grows storage.

6. **AI Integration:** Should we design AI interfaces now or defer until after core features are implemented? SOURCE has AI as optional principle.

7. **Privacy Classification:** Who classifies privacy levels? User or system? Should classification be manual or automatic?

8. **Migration Policy:** How long should v2.4.0 import be supported? Indefinitely or with a deprecation timeline?

9. **Performance:** With quality engine, relationship graph, and history, will performance degrade for large projects? Should we implement lazy loading or pagination?

10. **Offline-First Storage:** Should we use localStorage or IndexedDB? localStorage is simpler but has size limits. IndexedDB is more complex but handles larger data.

11. **Document Formats:** Should we support only Markdown or also PDF, HTML, JSON? Markdown is simplest, PDF requires libraries.

12. **Handover Automation:** Should handover be manual document generation or automated protocol with AI assistance?

13. **Quality Gate Strictness:** Should quality gates block actions or just warn? Blocking ensures quality but may be frustrating.

14. **Custom Module Sharing:** Should custom modules be shareable between users? This introduces security considerations.

15. **Multi-User Collaboration:** Should we design for single-user first with future multi-user extension, or design multi-user from start?

---

## 15. ARCHITECTOR RECOMMENDATIONS

### 15.1 Immediate Actions (PHASE 0)

1. **Preserve uncommitted changes:** The support block redesign and CSS extraction in TARGET represent user work that must be committed or documented before any migration.

2. **Verify v2.4.0 baseline:** Run existing test suite to confirm current state. Document any failures.

3. **Create backup:** Full backup of TARGET before any architectural changes.

4. **Document current behavior:** Create detailed documentation of v2.4.0 behavior for comparison.

### 15.2 Strategic Recommendations

1. **Start with PHASE 1 (Universal Knowledge Model):** This is the foundation. Without a universal data model, other decisions cannot be implemented cleanly.

2. **Preserve v2.4.0 compatibility:** Use adapter pattern. Do not break existing functionality. Maintain A/B/C/D as legacy profiles.

3. **Prototype before committing:** For high-risk decisions (adaptive interview, quality engine), create prototypes before full implementation.

4. **Incremental migration:** Do not attempt big-bang migration. Migrate features incrementally with fallback to v2.4.0 behavior.

5. **Test with non-software use cases:** Validate universal model with business, research, or personal projects to ensure true universality.

6. **Defer framework decisions:** Do not commit to React, Vite, or monorepo until prototyping reveals actual needs. Start with vanilla TypeScript.

7. **Implement schema versioning early:** This is critical for safe migration. Implement in PHASE 1 or early PHASE 2.

8. **Quality engine as separate module:** Keep quality checks decoupled from core model. This allows independent evolution.

9. **Module migration requires manual review:** Do not auto-classify M01-M30 as universal. Each module needs human evaluation.

10. **Human authority as non-negotiable:** All significant changes must require explicit user confirmation. This is a core principle.

### 15.3 Risk Mitigation Priorities

1. **HIGH:** Schema versioning and migration (D38) - implement early
2. **HIGH:** Universal data model (D01) - prototype with non-software cases
3. **HIGH:** Adaptive interview (D16) - prototype before full implementation
4. **MEDIUM:** Quality engine (D26) - implement as separate module
5. **MEDIUM:** Module system refactoring (D21) - preserve M01-M30 content
6. **LOW:** Privacy levels (D37) - can be added later
7. **LOW:** Custom modules (D24) - nice-to-have, not critical

### 15.4 Success Criteria

The architecture is successful when:

1. **Universality:** System can represent non-software objects without forcing software-centric structure
2. **Compatibility:** v2.4.0 data can be imported without loss
3. **Quality:** Knowledge quality is measurable and explainable
4. **Flexibility:** New domains can be added without core changes
5. **Safety:** No silent data loss, all migrations reversible
6. **Sovereignty:** User retains final authority over all decisions
7. **Offline-First:** Core functionality works without internet
8. **Extensibility:** New modules and document types can be added by users

---

## END OF DOCUMENT

**Status:** PROPOSAL  
**Next Step:** Await owner approval for PHASE 0 (Preservation) and architectural direction.
