# UNIVERSALITY ARCHITECTURE BLUEPRINT v1.1

**Status:** PROPOSAL  
**Date:** 2024-11-24  
**Author:** Principal Software Architect  
**Target:** E:\sarcophagus-constructor (v2.4.0)  
**Reference:** E:\sarcophagus-constructor-v3.0-foundation

---

## EXECUTIVE SUMMARY

This document presents a validated architectural blueprint for evolving the Sarcophagus Constructor from v2.4.0 (software-project-focused) to v3.0 (universal knowledge preservation system). The blueprint corrects discrepancies in previous analysis, provides a complete dependency graph, defines a minimal core, and ensures backward compatibility through a dedicated Compatibility Layer.

**Key Corrections from v1.0:**
- Fixed arithmetic: 17 decisions without adapter, 21 with adapter, 2 requiring architectural change
- Identified 12 partially implemented features in v2.4.0
- Added evidence confidence dimension (33 VERIFIED, 7 NOT_VERIFIED)
- Clarified D21 dependencies (contract-level independence, implementation dependency)
- Clarified D38 versioning (minimal marker sufficient initially, full versioning later)
- Clarified D15/D16 relationship (D15 optional enhancement, not mandatory)
- Defined canonical terminology (KnowledgeObject, KnowledgeStatement)
- Added Revision entity definition to data model
- Added agricultural farm scenario for universality verification
- Qualified universality claims (conceptual independence verified, runtime extensibility not yet verified)

**Core Principle:** The Constructor must preserve the complete intellectual structure of any object—knowledge, facts, decisions, grounds, relationships, history, constraints, processes—while remaining independent of subject domain.

---

## 1. ARCHITECTURAL PRINCIPLES

### 1.1 Core Principles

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

### 1.2 Reliability Principles

**Epistemic Integrity:**
- FACT ≠ ASSUMPTION: System never auto-promotes ASSUMPTION to FACT
- Absence of information ≠ negative fact: Unknown is explicit state
- Confidence ≠ verification: High confidence does not mean verified fact
- Decision requires author and rationale: No anonymous decisions

**Data Integrity:**
- Contradictions not auto-resolved: System detects, user resolves
- Historical data not destroyed: Revisions preserved
- No silent data loss: All transformations require preview and confirmation
- Reproducible transformations: Same input → same output

**Authority:**
- AI not mandatory for core: System works without AI
- Export respects privacy: Confidential data not leaked
- User retains final authority: System recommends, user decides
- No automatic elevation: AI suggestions marked as suggestions

---

## 2. CONCEPTUAL ARCHITECTURE

### 2.1 Layered Architecture

```
┌─────────────────────────────────────────────────────────┐
│ LAYER 4: Compatibility Layer                             │
│ v2.4.0 support, legacy data, migration, validation       │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ LAYER 3: Representation & Transfer                      │
│ Document generation, export formats, AI handover        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ LAYER 2: Extensions                                      │
│ Modules, domain rules, interview, quality engine        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ LAYER 1: Universal Core                                  │
│ Objects, knowledge, relationships, IDs, provenance       │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Layer Responsibilities

**Layer 1: Universal Core**
- **Entities:** KnowledgeObject, KnowledgeStatement, Relationship, Evidence
- **Responsibilities:** Data storage, ID management, provenance tracking, history
- **Dependencies:** None (foundational)
- **Forbidden:** Domain-specific logic, UI dependencies, AI integration

**Layer 2: Extensions**
- **Entities:** ModuleDefinition, InterviewSession, ValidationResult
- **Responsibilities:** Domain rules, interview logic, quality checks
- **Dependencies:** Layer 1
- **Forbidden:** Core data model changes, direct UI access

**Layer 3: Representation & Transfer**
- **Entities:** DocumentArtifact, SchemaVersion
- **Responsibilities:** Document generation, export/import, templates
- **Dependencies:** Layer 1, Layer 2
- **Forbidden:** Core data modification, business logic

**Layer 4: Compatibility Layer**
- **Entities:** AuditEvent, MigrationLog
- **Responsibilities:** v2.4.0 support, data transformation, migration
- **Dependencies:** Layer 1
- **Forbidden:** Direct access to Layer 2/3 without transformation

### 2.3 Dependency Rules

**Allowed Dependencies:**
- Layer 4 → Layer 1 (for transformation)
- Layer 3 → Layer 1, Layer 2 (for document generation)
- Layer 2 → Layer 1 (for data access)

**Forbidden Dependencies:**
- Layer 1 → Layer 2/3/4 (core must be independent)
- Layer 2 → Layer 3/4 (extensions must not depend on presentation)
- Layer 3 → Layer 4 (representation must not depend on legacy)

---

## 3. UNIVERSAL DATA MODEL

### 3.1 Canonical Terminology

| Canonical Name | Definition | Deprecated/Alternative Names | Type |
|----------------|------------|------------------------------|------|
| KnowledgeObject | Any intellectual object (project, case, farm, study, etc.) | ProjectObject | Core |
| KnowledgeStatement | Atomic assertion about an object with epistemic status | KnowledgeItem | Core |
| KnowledgeSpace | Container for all knowledge about a domain | ProjectSpace | Core |
| Relationship | Typed connection between entities | - | Core |
| Evidence | Verification material for statements | - | Core |
| Provenance | Origin and history of knowledge | - | Core |
| Revision | Historical snapshot of knowledge state | - | Core |
| ModuleDefinition | Declarative module specification | - | Extension |
| DocumentArtifact | Generated document representation | - | Extension |

**Note:** This document uses canonical terminology consistently. Legacy names (e.g., ProjectObject) are preserved for backward compatibility reference only.

### 3.2 Core Entities

**KnowledgeObject**
```typescript
interface KnowledgeObject {
  id: string;                    // UUID
  objectType: string;            // Free-form, not enum
  name: string;
  description?: string;
  domainTags: string[];          // Multi-domain support
  statementIds: string[];        // References to KnowledgeStatement
  relationshipIds: string[];    // References to Relationship
  createdAt: ISO8601Date;
  updatedAt: ISO8601Date;
  extensions?: Record<string, unknown>; // Domain-specific data
}
```

**KnowledgeStatement**
```typescript
interface KnowledgeStatement<T = unknown> {
  id: string;
  subjectId: string;            // Reference to KnowledgeObject
  predicate: string;             // Property name
  value: T | null;
  epistemicStatus: EpistemicStatus; // FACT | ASSUMPTION | PLAN | UNKNOWN
  provenance: Provenance;
  evidenceIds: string[];         // References to Evidence
  confidence?: ConfidenceLevel;  // HIGH | MEDIUM | LOW
  tags: string[];
}
```

**Relationship**
```typescript
interface Relationship {
  id: string;
  fromId: string;               // Can be object, statement, decision, etc.
  toId: string;
  type: RelationshipType;       // PART_OF | DEPENDS_ON | IMPLEMENTS | CONTRADICTS | etc.
  metadata?: Record<string, unknown>;
}
```

**Evidence**
```typescript
interface Evidence {
  id: string;
  type: EvidenceType;          // DOCUMENT | LINK | IMAGE | TABLE | PROTOCOL | TEST_RESULT
  content?: string;            // Embedded content
  reference?: string;         // External reference
  timestamp: ISO8601Date;
}
```

**Provenance**
```typescript
interface Provenance {
  sourceKind: SourceKind;      // USER_INPUT | IMPORTED | AI_SUGGESTION | SYSTEM_DERIVATION
  sourceId?: string;
  authorId?: string;
  createdAt: ISO8601Date;
  updatedAt: ISO8601Date;
  verificationStatus: VerificationStatus; // UNVERIFIED | VERIFIED | REJECTED | STALE
}
```

### 3.3 Extension Entities

**ModuleDefinition**
```typescript
interface ModuleDefinition {
  id: string;
  version: string;
  title: string;
  description: string;
  domainTags: string[];
  fields: ModuleField[];
  dependencies: string[];
  conflicts: string[];
  applicability?: ApplicabilityRules;
}
```

**Decision (special KnowledgeStatement)**
```typescript
interface Decision extends KnowledgeStatement {
  formulation: string;
  rationale: string;
  alternatives: string[];
  consequences: string[];
  decisionStatus: DecisionStatus; // PROPOSED | APPROVED | REJECTED | SUPERSEDED
}
```

**Requirement (special KnowledgeStatement)**
```typescript
interface Requirement extends KnowledgeStatement {
  priority: Priority;           // CRITICAL | HIGH | MEDIUM | LOW
  source: string;               // Who originated requirement
}
```

**Risk (special KnowledgeStatement)**
```typescript
interface Risk extends KnowledgeStatement {
  impact: ImpactLevel;          // CRITICAL | HIGH | MEDIUM | LOW
  probability: ProbabilityLevel; // CERTAIN | LIKELY | POSSIBLE | UNLIKELY
  mitigationPlan?: string;
}
```

### 3.4 History Model

**Revision Entity**

```typescript
interface Revision {
  id: string;                    // UUID
  knowledgeSpaceId: string;      // Reference to KnowledgeSpace
  revisionNumber: number;        // Sequential version
  createdAt: ISO8601Date;
  createdBy?: string;            // User or system identifier
  changeReason?: string;         // Why this revision was created
  snapshot: KnowledgeSpaceSnapshot; // Complete state at this revision
  parentRevisionId?: string;     // Previous revision
  metadata?: Record<string, unknown>;
}

interface KnowledgeSpaceSnapshot {
  objectIds: string[];           // All objects in this revision
  statementIds: string[];        // All statements in this revision
  relationshipIds: string[];     // All relationships in this revision
  schemaVersion: string;          // Schema version at this revision
}
```

**History Ownership:**
- Current knowledge: KnowledgeSpace (mutable working state)
- Historical knowledge: Revision entities (immutable snapshots)
- Change attribution: Provenance on each KnowledgeStatement
- Reproducibility: Revision snapshots enable restoration

**Alternative Considered:** AuditEvent-based append-only history. Rejected because Revision snapshots provide clearer restoration capability for knowledge spaces.

### 3.5 Model Boundaries

**What KnowledgeStatement IS:**
- Atomic assertion about an object
- Has epistemic status
- Has provenance
- Can have evidence

**What KnowledgeStatement IS NOT:**
- Container for all data (avoid God Object)
- Relationship between objects (use Relationship entity)
- Historical record (use Revision entity)
- Document artifact (use DocumentArtifact)

**Separation of Concerns:**
- Knowledge content → KnowledgeStatement
- Knowledge origin → Provenance
- Knowledge verification → Evidence + VerificationStatus
- Knowledge confidence → ConfidenceLevel (optional)
- Knowledge history → Revision (immutable snapshots)
- Knowledge connections → Relationship
- Current state → KnowledgeSpace (mutable)
- Historical state → Revision (immutable)

---

## 4. ARCHITECTURAL DEPENDENCIES

### 4.1 Critical Path

**Sequence:**
1. **D38 Schema Versioning** - Minimal schema marker (foundation)
2. **D01 Universal Project Model** - Core data structure
3. **D06 Knowledge Type Separation** - Epistemic foundation
4. **D21 Declarative Module Registry** - Module system foundation
5. **D02 Flexible Classification** - Compatibility with v2.4.0
6. **D05 Object Relationships** - Dependency graph foundation
7. **D07 Provenance Tracking** - Knowledge origin
8. **D16 Adaptive Interview Engine** - UX improvement
9. **D26 Knowledge Quality Engine** - Quality measurement
10. **D31 Universal Document Generator** - Multi-format export

**Rationale:**
- D38 minimal marker must come first to enable safe evolution (full migration infrastructure can be added later)
- D01 is the data model foundation
- D06 is epistemic foundation (depends on D01)
- D21 contracts can be defined independently after D38 (contract-level independence), but integration requires D01 (implementation dependency)
- D02 preserves v2.4.0 compatibility (depends on D01)
- D05 enables relationships (depends on D01)
- D07 tracks knowledge origin (depends on D01, D06)
- D16 refactors interview (depends on D21, D23; D15 is optional enhancement)
- D26 measures quality (depends on D06, D07)
- D31 generates documents (depends on D01)

**D38 Versioning Clarification:**
- **Minimum required initially:** Schema identifier field (e.g., "3.0.0") with compatibility rules
- **What it guarantees:** Ability to distinguish schema versions, prevent incompatible data loading
- **What it does NOT guarantee initially:** Full migration infrastructure, rollback capability, migration history
- **When full versioning becomes mandatory:** Before first schema-breaking change
- **What must never change without version control:** Core entity structure, epistemic status semantics, provenance format

### 4.2 Parallel Development Paths

**Path A: Knowledge Model (D01, D05, D06, D07, D09, D10)**
- Can be developed independently after D38 minimal marker
- Foundation for all other features

**Path B: Module System (D21, D22, D23, D24, D25)**
- **Contract-level:** Can be developed in parallel with Path A after D38
- **Implementation-level:** Requires D01 for integration
- **Runtime-level:** Requires D01 for execution

**Path C: Quality Engine (D26, D27, D28, D29, D30)**
- Depends on Path A (D06, D07)
- Can start after D06, D07 implemented

**Path D: Document Generation (D31, D32, D33, D34, D35)**
- Depends on Path A (D01)
- Can start after D01 implemented

**Path E: Interview Engine (D16, D17, D18, D19, D20)**
- Depends on Path B (D21, D23)
- Can start after D21, D23 implemented
- D15 (Knowledge Gap Detection) is optional enhancement, not in critical path

### 4.3 Blocking Dependencies

**D38 blocks:**
- All data model changes (D01, D06, D07, D09, D10)
- All migration-dependent features

**D01 blocks:**
- D02, D04, D05, D06, D07, D09, D10, D13, D14, D31

**D06 blocks:**
- D07, D11, D13, D14, D26, D35

**D21 blocks:**
- D22, D23, D24, D25, D16, D18

**D26 blocks:**
- D27, D28, D29, D30

**D31 blocks:**
- D32, D33, D34, D35

### 4.4 Circular Dependencies

**None detected.** The architecture is designed to avoid circular dependencies through clear layer separation.

**D15/D16 Clarification:** D16 (Adaptive Interview) can operate with basic question selection without D15 (Knowledge Gap Detection). D15 is an optional enhancement for advanced adaptive behavior. This removes the potential dependency chain concern.

---

## 5. MINIMAL CORE DEFINITION

### 5.1 Obligatory Core (Must Implement First)

**Purpose:** Enable basic universal knowledge storage and retrieval.

**Components:**
1. **D38 Schema Versioning** - Migration foundation
2. **D01 Universal Project Model** - Core data structure
3. **D06 Knowledge Type Separation** - Epistemic status
4. **D07 Provenance Tracking** - Knowledge origin
5. **D40 Human Authority** - User control principle

**Justification:**
- Without D38, no safe migration possible
- Without D01, no universal model
- Without D06, no epistemic integrity
- Without D07, no knowledge verification
- Without D40, no user sovereignty

### 5.2 Basic Extensions (Implement After Core)

**Purpose:** Enable module system and basic quality checks.

**Components:**
1. **D21 Declarative Module Registry** - Module foundation
2. **D22 Module Metadata** - Module information
3. **D23 Conditional Modules** - Smart activation
4. **D02 Flexible Classification** - v2.4.0 compatibility
5. **D05 Object Relationships** - Dependency graph
6. **D26 Knowledge Quality Engine** - Quality measurement

**Justification:**
- D21-D23 enable module system (critical for extensibility)
- D02 preserves v2.4.0 compatibility (critical for migration)
- D05 enables relationships (critical for complexity)
- D26 enables quality checks (critical for reliability)

### 5.3 Additional Capabilities (Implement As Needed)

**Purpose:** Enhance UX and advanced features.

**Components:**
1. **D16 Adaptive Interview Engine** - UX improvement
2. **D31 Universal Document Generator** - Multi-format export
3. **D36 Data Safety** - Backup and validation
4. **D03 Multi-Domain Objects** - Flexibility
5. **D04 Object Hierarchy** - Advanced structure
6. **D09 Evidence System** - Verification
7. **D10 Knowledge History** - Audit trail
8. **D11 Contradiction Detection** - Quality check
9. **D13 Decision Register** - Decision tracking
10. **D14 Requirement Traceability** - Traceability

**Justification:**
- These are valuable but not blocking
- Can be implemented incrementally
- User value varies by use case

### 5.4 Optional Features (Implement Later)

**Purpose:** Nice-to-have enhancements.

**Components:**
1. **D08 Confidence Level** - Optional metadata
2. **D12 Dependency Graph** - Analysis tool
3. **D15 Knowledge Gap Detection** - Quality check
4. **D17 Dynamic Question Generation** - Advanced interview
5. **D18 Skip Intelligence** - UX improvement
6. **D19 Interview Memory** - UX improvement
7. **D20 Interview Depth** - UX improvement
8. **D24 Custom Modules** - User extensibility
9. **D25 Module Compatibility** - Validation
10. **D27 Completeness Matrix** - Quality visualization
11. **D28 Freshness Control** - Quality check
12. **D29 Validation Profiles** - Domain-specific rules
13. **D30 Quality Gates** - Readiness checks
14. **D32 Multiple Output Formats** - Document variety
15. **D33 Audience-Aware Export** - Privacy
16. **D34 Handover Protocol** - Document template
17. **D35 Context Compression** - Document feature
18. **D37 Privacy Levels** - Classification
19. **D39 Object Lifecycle** - State management

**Justification:**
- These provide incremental value
- Not critical for core functionality
- Can be deferred indefinitely if not needed

---

## 6. UNIVERSALITY VERIFICATION

### 6.1 Scenario 1: Software Project

**Universal Entities Used:**
- KnowledgeObject (project)
- KnowledgeStatement (architecture, decisions, requirements)
- Relationship (DEPENDS_ON, PART_OF)
- Evidence (commits, test results)
- ModuleDefinition (M01-M30 applicable modules)

**Modules Activated:**
- M01: Philosophy and Principles
- M02: Architecture and Stack
- M03: Git Baseline & Evidence
- M04: RBAC and Security
- M06: Bug Database
- M07: Open Questions
- M10: Roadmap

**Knowledge to Preserve:**
- Architecture layers and folders
- Technology stack
- Component dependencies
- Git history and commits
- Bug fixes and lessons
- Requirements and decisions
- Test coverage
- Deployment pipeline

**Relationships Needed:**
- Component → PART_OF → Module
- Feature → DEPENDS_ON → Library
- Bug → CONTRADICTS → Fix
- Decision → IMPLEMENTS → Requirement

**Documents to Generate:**
- SHORT CAPSULE (quick context)
- FULL SARCOPHAGUS (complete documentation)
- TECHNICAL BLUEPRINT (architecture focus)
- AI HANDOVER (for AI context)

**Domain-Specific Rules:**
- None required for core
- Optional: software-specific validation profiles

**Limitations:**
- None identified
- Universal core handles software naturally

### 6.2 Scenario 2: Manufacturing Company

**Universal Entities Used:**
- KnowledgeObject (company, factory, product line)
- KnowledgeStatement (processes, equipment, regulations)
- Relationship (PART_OF, OWNS, SUPPLIES)
- Evidence (certificates, inspection reports)
- ModuleDefinition (custom manufacturing modules)

**Modules Activated:**
- M01: Philosophy and Principles (company values)
- M02: Architecture (organizational structure)
- M10: Roadmap (production phases)
- Custom modules: Equipment, Supply Chain, Quality Control

**Knowledge to Preserve:**
- Organizational structure
- Production processes
- Equipment specifications
- Supplier relationships
- Quality standards
- Regulatory compliance
- Production capacity
- Risk assessments

**Relationships Needed:**
- Factory → PART_OF → Company
- Product → PRODUCED_BY → Factory
- Supplier → SUPPLIES → Material
- Regulation → APPLIES_TO → Process

**Documents to Generate:**
- BUSINESS PASSPORT (company overview)
- OPERATIONAL MANUAL (process documentation)
- AUDIT REPORT (compliance status)

**Domain-Specific Rules:**
- Custom modules for manufacturing
- Validation profiles for quality standards

**Limitations:**
- None identified
- Universal core handles organizational structures

### 6.3 Scenario 3: Legal Project

**Universal Entities Used:**
- KnowledgeObject (case, contract, client)
- KnowledgeStatement (legal positions, obligations)
- Relationship (REPRESENTS, OBLIGATED_TO, CITED_BY)
- Evidence (documents, precedents, statutes)
- ModuleDefinition (custom legal modules)

**Modules Activated:**
- M01: Philosophy and Principles (legal strategy)
- M02: Architecture (case structure)
- M07: Open Questions (unresolved issues)
- Custom modules: Parties, Claims, Evidence, Precedents

**Knowledge to Preserve:**
- Parties and relationships
- Legal claims and positions
- Evidence and precedents
- Obligations and deadlines
- Court decisions
- Settlement terms
- Risk assessments

**Relationships Needed:**
- Lawyer → REPRESENTS → Client
- Claim → CITED_BY → Precedent
- Party → OBLIGATED_TO → Obligation
- Document → EVIDENCED_BY → Fact

**Documents to Generate:**
- LEGAL DOSSIER (case summary)
- AUDIT REPORT (compliance status)
- HANDOVER PROTOCOL (attorney transition)

**Domain-Specific Rules:**
- Custom modules for legal workflows
- Validation profiles for compliance

**Limitations:**
- None identified
- Universal core handles legal structures

### 6.4 Scenario 4: Scientific Research

**Universal Entities Used:**
- KnowledgeObject (study, experiment, hypothesis)
- KnowledgeStatement (hypotheses, methods, results)
- Relationship (TESTS, SUPPORTS, CONTRADICTS)
- Evidence (data, observations, publications)
- ModuleDefinition (custom research modules)

**Modules Activated:**
- M01: Philosophy and Principles (research methodology)
- M02: Architecture (study structure)
- M07: Open Questions (research questions)
- Custom modules: Hypotheses, Methods, Data, Analysis

**Knowledge to Preserve:**
- Research questions and hypotheses
- Experimental methods
- Data and observations
- Analysis and results
- Conclusions and limitations
- Publications and citations
- Reproducibility information

**Relationships Needed:**
- Hypothesis → TESTED_BY → Experiment
- Result → SUPPORTS → Hypothesis
- Study → CITED_BY → Publication
- Data → COLLECTED_IN → Experiment

**Documents to Generate:**
- RESEARCH DOSSIER (study summary)
- TECHNICAL BLUEPRINT (methods)
- AI HANDOVER (for AI analysis)

**Domain-Specific Rules:**
- Custom modules for research workflows
- Validation profiles for scientific rigor

**Limitations:**
- None identified
- Universal core handles research structures

### 6.5 Scenario 5: Personal Project

**Universal Entities Used:**
- KnowledgeObject (project, goal, habit)
- KnowledgeStatement (plans, decisions, constraints)
- Relationship (PART_OF, LEADS_TO)
- Evidence (notes, observations)
- ModuleDefinition (custom personal modules)

**Modules Activated:**
- M01: Philosophy and Principles (personal values)
- M02: Architecture (project structure)
- M10: Roadmap (milestones)
- Custom modules: Goals, Habits, Resources, Progress

**Knowledge to Preserve:**
- Goals and objectives
- Plans and milestones
- Resources and constraints
- Decisions and rationale
- Progress tracking
- Lessons learned
- Open questions

**Relationships Needed:**
- Goal → PART_OF → Project
- Task → LEADS_TO → Goal
- Resource → REQUIRED_FOR → Task
- Decision → AFFECTS → Plan

**Documents to Generate:**
- SHORT CAPSULE (quick context)
- PERSONAL PLAN (action items)
- HANDOVER PROTOCOL (self-transition)

**Domain-Specific Rules:**
- Custom modules for personal workflows
- Lightweight validation profiles

**Limitations:**
- None identified
- Universal core handles personal projects

### 6.6 Universality Criterion

**Verification:** All 5 scenarios can be conceptually represented using the universal core without requiring changes to the core model.

**Domain-Specific Requirements:**
- Custom modules for domain-specific workflows (declarative extensibility)
- Validation profiles for domain-specific rules (runtime extensibility)
- Document templates for domain-specific outputs (presentation extensibility)

**Core Independence:** The universal core does not contain domain-specific logic, rules, or constraints. All domain specificity is added through extensions (modules, profiles, templates).

**Qualified Conclusion:**
- **Conceptual domain independence:** VERIFIED - The core model can represent any domain
- **Representational capability:** VERIFIED - The entity model supports required abstractions
- **Declarative extensibility:** PROPOSED/NOT_YET_VERIFIED - Module system not yet implemented
- **Runtime extensibility:** PROPOSED/NOT_YET_VERIFIED - Validation profiles not yet implemented

**Limitation:** The architecture supports domain independence conceptually, but runtime extensibility (custom modules, validation profiles) has not been prototyped or verified.

### 6.7 Scenario 6: Agricultural Farm (Additional Verification)

**Universal Entities Used:**
- KnowledgeObject (farm, field, crop, equipment, supplier)
- KnowledgeStatement (soil conditions, weather patterns, harvest data, decisions)
- Relationship (OWNS, GROWS, SUPPLIES, CROP_ROTATION)
- Evidence (soil tests, weather reports, harvest records)
- ModuleDefinition (custom agricultural modules)

**Modules Activated:**
- M01: Philosophy and Principles (farming principles)
- M02: Architecture (farm structure)
- Custom modules: Soil Management, Crop Planning, Equipment Maintenance, Supplier Relations

**Knowledge to Preserve:**
- Field boundaries and characteristics
- Crop varieties and planting schedules
- Soil observations and test results
- Weather observations and impact
- Harvest yields and quality
- Equipment specifications and maintenance
- Supplier relationships and contracts
- Crop rotation plans
- Risk assessments (weather, pests, market)
- Decisions (planting, harvesting, resource allocation)

**Relationships Needed:**
- Field → PART_OF → Farm
- Crop → GROWS_IN → Field
- Equipment → USED_FOR → Field
- Supplier → SUPPLIES → Farm
- Crop → ROTATES_WITH → Crop (next season)
- Decision → AFFECTS → Field

**Documents to Generate:**
- FARM PASSPORT (farm overview)
- OPERATIONAL PLAN (seasonal plan)
- AUDIT REPORT (compliance status)

**Domain-Specific Rules:**
- Custom modules for agricultural workflows
- Validation profiles for agricultural standards (organic, GAP)
- Document templates for agricultural reporting

**Classification:**
- Universal core: KnowledgeObject, KnowledgeStatement, Relationship, Evidence, Revision
- Domain module: Soil Management, Crop Planning
- Domain validation profile: Organic certification rules
- Document template: Farm Passport
- External integration: Weather API, soil testing service

**Limitations:**
- None identified in core model
- Domain-specific value requires custom modules and profiles (not yet implemented)

**Conclusion:** The agricultural farm scenario confirms conceptual domain independence. Runtime extensibility requires implementation of module system and validation profiles.

---

## 7. DEVELOPMENT SEQUENCE

### 7.1 Gate-Based Roadmap

**Gate 0: Architecture Validation (CURRENT)**
- Validate blueprint v1.1
- Fix discrepancies from v1.0
- Owner approval of decisions
- **Output:** Approved blueprint and decision register

**Gate 1: Domain Contracts**
- Implement TypeScript contracts for core entities
- Implement schema versioning (D38)
- Implement universal project model (D01)
- Implement knowledge type separation (D06)
- Implement provenance tracking (D07)
- **Output:** Type-safe core with versioning

**Gate 2: Serialization**
- Implement JSON serialization/deserialization
- Implement round-trip validation
- Implement malformed input handling
- Implement unknown field preservation
- **Output:** Reliable data persistence

**Gate 3: Storage Adapter**
- Implement localStorage adapter
- Implement backup system (D36)
- Implement integrity checking
- Implement quota management
- **Output:** Reliable local storage

**Gate 4: Module Registry**
- Implement declarative module registry (D21)
- Implement module metadata (D22)
- Implement conditional modules (D23)
- Implement module compatibility (D25)
- Migrate M01-M30 to new format
- **Output:** Extensible module system

**Gate 5: v2.4.0 Inventory & Migration**
- Inventory M01-M30 with full documentation
- Implement Compatibility Layer
- Implement migration preview
- Implement migration execution
- Implement rollback capability
- **Output:** Working v2.4.0 import

**Gate 6: Interview Engine**
- Implement adaptive interview (D16)
- Implement interview memory (D19)
- Implement skip intelligence (D18)
- Preserve static wizard as fallback
- **Output:** Improved UX

**Gate 7: Quality Engine**
- Implement knowledge quality engine (D26)
- Implement completeness matrix (D27)
- Implement freshness control (D28)
- Implement quality gates (D30)
- **Output:** Quality measurement

**Gate 8: Templates**
- Implement document generator refactoring (D31)
- Implement multiple output formats (D32)
- Implement handover protocol (D34)
- Preserve SHORT/FULL generators
- **Output:** Multi-format export

**Gate 9: Optional Features**
- Implement evidence system (D09)
- Implement decision register (D13)
- Implement requirement traceability (D14)
- Implement audience-aware export (D33)
- Implement privacy levels (D37)
- **Output:** Enhanced capabilities

**Gate 10: UI & AI Integration**
- Implement UI updates for new features
- Implement AI adapters (optional)
- Implement privacy controls
- **Output:** Complete application

**Gate 11: Release Hardening**
- Implement regression tests
- Implement migration tests
- Implement backup/restore tests
- Update documentation
- **Output:** Stable release

### 7.2 Parallel Development Opportunities

**After Gate 1:**
- Path A: Module System (Gate 4) - can start in parallel
- Path B: Serialization (Gate 2) - can start in parallel
- Path C: Storage Adapter (Gate 3) - depends on Gate 2

**After Gate 4:**
- Path A: Interview Engine (Gate 6) - can start
- Path B: Quality Engine (Gate 7) - can start in parallel
- Path C: Document Generator (Gate 8) - can start in parallel

**After Gate 5:**
- Path A: v2.4.0 Migration - complete
- Path B: UI Integration - can start

---

## 8. RISKS AND LIMITATIONS

### 8.1 Architectural Risks

**God Object Risk:**
- **Risk:** KnowledgeStatement becomes container for all data
- **Mitigation:** Separate entities for Evidence, Relationship, Revision
- **Status:** Mitigated in design

**Schema Drift Risk:**
- **Risk:** Incompatible schema versions without migration
- **Mitigation:** D38 implemented first, migration paths required
- **Status:** Addressed in critical path

**Hidden Data Loss Risk:**
- **Risk:** Silent data loss during transformation
- **Mitigation:** Migration preview, backup, user confirmation
- **Status:** Addressed in Compatibility Layer

**Circular Dependency Risk:**
- **Risk:** Modules depend on each other in cycles
- **Mitigation:** Dependency checking, conflict detection
- **Status:** Addressed in D25

**Domain Leakage Risk:**
- **Risk:** Domain-specific logic enters core
- **Mitigation:** Strict layer boundaries, extension-only domain rules
- **Status:** Addressed in layer design

### 8.2 Implementation Risks

**Migration Complexity:**
- **Risk:** v2.4.0 migration more complex than anticipated
- **Mitigation:** Extensive testing, fallback to static wizard
- **Status:** Risk acknowledged, testing required

**Performance Risk:**
- **Risk:** Quality engine slow on large projects
- **Mitigation:** Lazy evaluation, optional checks
- **Status:** Risk acknowledged, optimization required

**UI Complexity:**
- **Risk:** Adaptive interview UI becomes complex
- **Mitigation:** Preserve static wizard, incremental UI changes
- **Status:** Risk acknowledged, UX design required

**Storage Limits:**
- **Risk:** localStorage quota exceeded
- **Mitigation:** IndexedDB fallback, compression
- **Status:** Risk acknowledged, storage abstraction required

### 8.3 Limitations

**Reverse Migration Losses:**
- **Limitation:** Epistemic status lost in v2.4.0 format
- **Impact:** Users cannot round-trip without loss
- **Mitigation:** Clear warnings, backup preservation

**Custom Module Portability:**
- **Limitation:** Custom modules not portable between users
- **Impact:** Sharing requires manual export/import
- **Mitigation:** Module export/import format

**AI Dependency:**
- **Limitation:** Some features work better with AI
- **Impact:** Degraded experience without AI
- **Mitigation:** All core features work without AI

**Domain Interpretation:**
- **Limitation:** Universal core stores data, but interpretation requires domain rules
- **Impact:** Raw data may not be meaningful without context
- **Mitigation:** Domain profiles and modules

---

## 9. OPEN QUESTIONS

### 9.1 Technical Questions

1. **Storage Mechanism:** Should we use localStorage or IndexedDB? localStorage is simpler but has size limits. IndexedDB is more complex but handles larger data.

2. **Relationship Storage:** Should relationships be embedded in objects or stored as separate entities? Embedded is simpler but separate entities scale better.

3. **History Storage:** Revision snapshots (selected approach) vs audit event log. Snapshots provide clearer restoration capability.

4. **Document Formats:** Should we support only Markdown or also PDF, HTML, JSON? Markdown is simplest, PDF requires libraries.

5. **Module Granularity:** Should M01-M30 be preserved as-is, split into smaller modules, or consolidated? Some current modules are quite large.

### 9.2 Architectural Questions

6. **Minimal Versioning:** RESOLVED - Minimal schema marker sufficient initially. Full migration infrastructure required before first schema-breaking change.

7. **AI Integration:** Should we design AI interfaces now or defer until after core features are implemented?

8. **Privacy Classification:** Who classifies privacy levels? User or system? Should classification be manual or automatic?

9. **Migration Policy:** How long should v2.4.0 import be supported? Indefinitely or with a deprecation timeline?

10. **Quality Gate Strictness:** Should quality gates block actions or just warn? Blocking ensures quality but may be frustrating.

### 9.3 Strategic Questions

11. **Framework Choice:** Should we commit to TypeScript now or prototype with vanilla JS first?

12. **UI Framework:** Should we use a UI framework (React, Vue) or stick with vanilla JS?

13. **Multi-User Support:** Should we design for single-user first with future multi-user extension, or design multi-user from start?

14. **Cloud Sync:** Should cloud sync be in initial scope or deferred until after core features are stable?

15. **Module Sharing:** Should custom modules be shareable between users? This introduces security considerations.

---

## 10. ARCHITECT RECOMMENDATIONS

### 10.1 Immediate Actions

1. **Approve Blueprint v1.1** - Review and approve the corrected architecture
2. **Approve Decision Register v1.1** - Review and approve the 40 decisions with corrected classifications
3. **Approve Compatibility Strategy v1.0** - Review and approve the migration approach
4. **Begin Gate 1** - Start with domain contracts and schema versioning

### 10.2 Strategic Recommendations

1. **Start with Minimal Core** - Implement D38, D01, D06, D07, D40 first. This provides the foundation for everything else.

2. **Preserve v2.4.0 Compatibility** - Use the Compatibility Layer. Do not break existing functionality. Maintain A/B/C/D as legacy profiles.

3. **Prototype Before Committing** - For high-risk decisions (adaptive interview, quality engine), create prototypes before full implementation.

4. **Incremental Migration** - Do not attempt big-bang migration. Migrate features incrementally with fallback to v2.4.0 behavior.

5. **Test with Non-Software Use Cases** - Validate universal model with business, research, or personal projects to ensure true universality.

6. **Defer Framework Decisions** - Do not commit to React, Vite, or monorepo until prototyping reveals actual needs. Start with vanilla TypeScript.

7. **Implement Schema Versioning Early** - D38 is critical for safe migration. Implement in Gate 1.

8. **Quality Engine as Separate Module** - Keep quality checks decoupled from core model. This allows independent evolution.

9. **Module Migration Requires Manual Review** - Do not auto-classify M01-M30 as universal. Each module needs human evaluation.

10. **Human Authority as Non-Negotiable** - All significant changes must require explicit user confirmation. This is a core principle.

### 10.3 Risk Mitigation Priorities

**HIGH Priority:**
1. D38 Schema Versioning - implement early
2. D01 Universal Project Model - prototype with non-software cases
3. D06 Knowledge Type Separation - core epistemic principle
4. D16 Adaptive Interview Engine - prototype before full implementation

**MEDIUM Priority:**
5. D26 Quality Engine - implement as separate module
6. D21 Module System Refactoring - preserve M01-M30 content
7. D36 Data Safety - backup and validation
8. D02 Flexible Classification - v2.4.0 compatibility

**LOW Priority:**
9. D37 Privacy Levels - can be added later
10. D24 Custom Modules - nice-to-have, not critical

### 10.4 Success Criteria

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
**Next Step:** Await owner approval for Gate 0 (Architecture Validation) and begin Gate 1 (Domain Contracts).
