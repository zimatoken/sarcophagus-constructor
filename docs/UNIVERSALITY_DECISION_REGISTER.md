# UNIVERSALITY DECISION REGISTER v1.0

**Status:** PROPOSAL  
**Date:** 2024-11-23  
**Author:** Principal Software Architect  
**Related Document:** UNIVERSALITY_ARCHITECTURE_BLUEPRINT_v1.0.md

---

## DECISION STATUS LEGEND

- **PROPOSED:** Decision proposed for consideration, not yet approved
- **APPROVED:** Decision approved for implementation
- **DEFERRED:** Decision deferred to later phase
- **REJECTED:** Decision rejected
- **IMPLEMENTED:** Decision implemented in code

**Note:** All decisions in this register are currently PROPOSED unless explicitly marked otherwise from SOURCE Decision Register.

---

## BLOCK A: UNIVERSAL OBJECT MODEL

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-A01 | Universal Project Model | PROPOSED | Create domain-agnostic object model to represent any intellectual object |
| D-A02 | Flexible Classification | PROPOSED | Replace rigid A/B/C/D with flexible domainTags, preserve legacy types as profiles |
| D-A03 | Multi-Domain Objects | PROPOSED | Allow objects to belong to multiple domains simultaneously via domainTags array |
| D-A04 | Object Hierarchy | PROPOSED | Support hierarchical structure via PART_OF relationships |
| D-A05 | Object Relationships | PROPOSED | Support typed relationships: DEPENDS_ON, CONTRADICTS, IMPLEMENTS, etc. |

---

## BLOCK B: UNIVERSAL KNOWLEDGE MODEL

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-B06 | Knowledge Type Separation | PROPOSED | Explicitly distinguish FACT, ASSUMPTION, PLAN, UNKNOWN, DECISION, REQUIREMENT, CONSTRAINT, RISK, QUESTION |
| D-B07 | Provenance Tracking | PROPOSED | Track origin of every record: source, author, dates, method, verification status |
| D-B08 | Confidence Level | PROPOSED | Track confidence separate from verification: HIGH, MEDIUM, LOW |
| D-B09 | Evidence System | PROPOSED | Support evidence attachments: documents, links, images, tables, protocols, test results |
| D-B10 | Knowledge History | PROPOSED | Store history of changes, preserve previous versions of important information |

---

## BLOCK C: INTELLECTUAL CONNECTIONS & VALIDATION

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-C11 | Contradiction Detection | PROPOSED | Detect contradictions between records, do not fix automatically |
| D-C12 | Dependency Graph | PROPOSED | Create dependency graph between decisions, requirements, facts, risks, components |
| D-C13 | Decision Register | PROPOSED | Every important decision must have formulation, author, date, rationale, alternatives, consequences |
| D-C14 | Requirement Traceability | PROPOSED | Link requirements to decisions, components, evidence, tests |
| D-C15 | Knowledge Gap Detection | PROPOSED | Detect gaps: decision without rationale, requirement without verification, risk without plan |

---

## BLOCK D: ADAPTIVE INTERVIEW

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-D16 | Adaptive Interview Engine | PROPOSED | Questions adapt to object type, user answers, and detected gaps |
| D-D17 | Dynamic Question Generation | PROPOSED | Form additional questions from context and object structure, not fixed list only |
| D-D18 | Skip Intelligence | PROPOSED | Skip questions that do not apply to user's object based on context |
| D-D19 | Interview Memory | PROPOSED | Save answers and interview progress, allow resumption later |
| D-D20 | Interview Depth | PROPOSED | Support depth modes: EXPRESS, STANDARD, DEEP, EXPERT - changes depth, not meaning |

---

## BLOCK E: MODULE SYSTEM

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-E21 | Declarative Module Registry | PROPOSED | Transition from hardcoded scenarios to declarative module registry (JSON data, not code) |
| D-E22 | Module Metadata | PROPOSED | Each module must have ID, version, purpose, applicability, dependencies, mandatory status, compatibility |
| D-E23 | Conditional Modules | PROPOSED | Modules activate based on object context: domainTags, data presence, dependencies |
| D-E24 | Custom Modules | PROPOSED | User can create own modules without changing application core |
| D-E25 | Module Compatibility | PROPOSED | Support module compatibility checking: versions, dependencies, conflicts |

---

## BLOCK F: KNOWLEDGE QUALITY

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-F26 | Knowledge Quality Engine | PROPOSED | System for evaluating completeness, consistency, freshness, verifiability of knowledge |
| D-F27 | Completeness Matrix | PROPOSED | Show which parts are described, partially filled, or missing |
| D-F28 | Freshness Control | PROPOSED | Track outdated information: CURRENT, NEEDS_REVIEW, STALE, HISTORICAL |
| D-F29 | Validation Profiles | PROPOSED | Allow different validation rules for different domains (legal vs game vs research) |
| D-F30 | Quality Gates | PROPOSED | Define readiness conditions, block export if critical requirements unknown |

---

## BLOCK G: DOCUMENTS & KNOWLEDGE TRANSFER

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-G31 | Universal Document Generator | PROPOSED | Support generating different representations from single knowledge base |
| D-G32 | Multiple Output Formats | PROPOSED | Support SHORT, FULL, TECHNICAL BLUEPRINT, BUSINESS PASSPORT, LEGAL DOSSIER, etc. |
| D-G33 | Audience-Aware Export | PROPOSED | Generate for different recipients: owner, developer, auditor, lawyer, AI system |
| D-G34 | Handover Protocol | PROPOSED | Standard for transferring to person, team, or AI with context, status, decisions, questions |
| D-G35 | Context Compression | PROPOSED | Compact representation without losing critical connections or turning unknown to known |

---

## BLOCK H: SAFETY & LIFECYCLE

| ID | Decision | Status | Rationale |
|----|----------|--------|-----------|
| D-H36 | Data Safety | PROPOSED | Local work, backup, restore, integrity check, import control, corruption protection |
| D-H37 | Privacy Levels | PROPOSED | Support classification: PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED. Export respects restrictions |
| D-H38 | Schema Versioning | PROPOSED | Schema versioning with migration paths, compatibility checks, clear reports |
| D-H39 | Object Lifecycle | PROPOSED | Support states: DRAFT, ACTIVE, ON_HOLD, UNDER_REVIEW, COMPLETED, ARCHIVED, TRANSFERRED |
| D-H40 | Human Authority | PROPOSED | Final decisions remain with authorized human. System analyzes, recommends, does not decide |

---

## SOURCE DECISION REGISTER (Already Documented)

The following decisions are already documented in SOURCE (E:\sarcophagus-constructor-v3.0-foundation\docs\DECISION_REGISTER.md):

| ID | Question | Decision | Status |
|----|----------|----------|--------|
| D-001 | Universality | Not limited to software; support different intellectual object types | APPROVED AS PRINCIPLE |
| D-002 | A/B/C/D | Preserve as profiles/compatibility, not as closed classification | APPROVED AS PRINCIPLE |
| D-003 | Knowledge Core | Single source of truth, multiple representations | APPROVED AS PRINCIPLE |
| D-004 | Knowledge Status | FACT/ASSUMPTION/PLAN/UNKNOWN as separate states | APPROVED AS PRINCIPLE |
| D-005 | Modules | Registry and declarative descriptions, safe validation | APPROVED AS PRINCIPLE |
| D-006 | AI | Optional; interfaces can be designed | APPROVED AS PRINCIPLE |
| D-007 | Storage | Offline-first; specific mechanism to be determined by requirements | APPROVED AS PRINCIPLE |
| D-008 | v2.4.0 | Import supported; M01-M30 inventoried and preserved | APPROVED AS PRINCIPLE |
| D-009 | TypeScript | Recommended | PROPOSED |
| D-010 | React | Not approved | DEFERRED |
| D-011 | Vite | Not approved | DEFERRED |
| D-012 | Monorepo/shared core | Not approved until boundaries and scale verified | DEFERRED |
| D-013 | Cloud sync | Not in first mandatory scope | DEFERRED |
| D-014 | 27-week plan | Not approved; requires stage-by-stage evaluation | DEFERRED |
| D-015 | v2.4.0 import indefinitely | Compatibility mandatory; support policy requires separate decision | DEFERRED |
| D-016 | Backend/database | Not to choose until confirmed need appears | DEFERRED |

---

## MAPPING BETWEEN REGISTERS

The 40 decisions in this document (D-A01 through D-H40) expand upon the high-level principles in SOURCE (D-001 through D-016).

**Mapping:**
- D-001 (Universality) → D-A01, D-A02, D-A03
- D-003 (Knowledge Core) → D-B06 through D-B10
- D-004 (Knowledge Status) → D-B06
- D-005 (Modules) → D-E21 through D-E25
- D-008 (v2.4.0) → Migration strategy in PHASE 6

---

## DECISION APPROVAL WORKFLOW

1. **PROPOSED:** Decision documented in this register
2. **REVIEW:** Architect and owner review decision
3. **APPROVED/DEFERRED/REJECTED:** Owner makes decision
4. **IMPLEMENTED:** Decision implemented in code
5. **VERIFIED:** Implementation tested and verified

**Current State:** All 40 decisions (D-A01 through D-H40) are PROPOSED and await owner review.

---

## CHANGE LOG

| Date | Change | Author |
|------|--------|--------|
| 2024-11-23 | Initial register with 40 decisions, all PROPOSED | Principal Software Architect |

---

**END OF REGISTER**
