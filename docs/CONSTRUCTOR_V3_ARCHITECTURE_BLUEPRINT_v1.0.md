# CONSTRUCTOR V3 ARCHITECTURE BLUEPRINT v1.0

**Status:** PROPOSAL  
**Date:** 2024-11-23  
**Author:** Principal Software Architect  
**Version:** 1.0

---

## EXECUTIVE SUMMARY

This document proposes a complete architectural redesign of the Sarcophagus Constructor from v2.4.0 to v3.0. The new architecture aims to create a truly universal knowledge preservation system that can describe, structure, verify, save, transfer, and restore knowledge about any type of project—software, games, businesses, AI systems, research, legal projects, education, personal projects, complex ecosystems, knowledge archives, and beyond.

**Key departure from v2.4.0:** v3.0 is not an evolution of the existing A/B/C/D type system. It is a fundamental redesign with a universal core that transcends industry-specific categorization.

---

## 1. PRODUCT VISION v3.0

### 1.1 Core Purpose

Create a universal system for preserving and transferring knowledge about any human endeavor, such that:

- A new AI or human can understand the project context within minutes
- The knowledge survives technology changes, personnel turnover, and AI model evolution
- The system remains understandable and maintainable decades from now
- Users retain full sovereignty over their data and decisions

### 1.2 Design Philosophy

**FACT** - The system separates confirmed facts from assumptions, plans, and unknowns. It never presents an assumption as a fact without explicit labeling.

**UNIVERSAL** - The core model does not assume software, business, or any specific domain. It describes projects in terms that apply universally: purpose, principles, participants, architecture, components, processes, data, decisions, risks, constraints, history.

**MODULAR** - Knowledge is organized into reusable, composable modules. A module is a self-contained knowledge unit that can be applied to any project where relevant.

**ADAPTIVE** - The interview engine adapts to previous answers, project type, and user expertise level. It does not ask redundant questions.

**OFFLINE-FIRST** - The system works without internet connectivity. Data is stored locally. Cloud sync is optional and user-controlled.

**USER-SOVEREIGN** - The user makes all decisions. The system provides guidance, never mandates. No data leaves the user's device without explicit consent.

**EVIDENCE-BASED** - Every claim can be traced to a source: document, commit, test, observation, or explicit user statement.

**NO-SILENT-LOSS** - No data is ever lost without user awareness. Every deletion, migration, or transformation is explicit and reversible where possible.

**PROGRESSIVE-COMPLEXITY** - Novice users see a simple interface. Advanced features are available but not forced.

---

## 2. ARCHITECTURAL OVERVIEW

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     USER INTERFACE LAYER                      │
│  (Web, Desktop, Mobile - pluggable presentation layer)       │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                   APPLICATION LAYER                           │
│  Adaptive Interview Engine | Template Engine | Doc Generator │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    DOMAIN LAYER                               │
│  Universal Project Model | Universal Module System | Quality  │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                   DATA LAYER                                  │
│  Storage Engine | Migration Engine | Backup/Restore         │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 Key Architectural Principles

1. **Universal Core** - The domain model is industry-agnostic
2. **Modular Design** - Extensions without core rewrites
3. **Data First** - Data model drives UI, not vice versa
4. **Single Source of Truth** - One canonical project representation
5. **Offline First** - Full functionality without network
6. **User Sovereignty** - User controls all data and decisions
7. **Backward Compatibility** - Migrations from previous versions
8. **Evidence-Based** - Facts separated from assumptions
9. **No Silent Data Loss** - Explicit user confirmation for destructive actions
10. **Progressive Complexity** - Simple start, advanced features available

---

## 3. UNIVERSAL PROJECT MODEL

### 3.1 Core Project Entity

**Status:** PROPOSAL

Every project is represented by a canonical data structure with the following sections:

```typescript
interface UniversalProject {
  // === IDENTITY ===
  id: string;                    // UUID v4
  name: string;                  // Human-readable name
  version: string;               // Document version (not project version)
  checkpointDate: ISO8601Date;   // When this snapshot was taken
  
  // === CLASSIFICATION ===
  domain: string[];              // Domains: software, business, research, etc.
  primaryDomain: string;         // Main domain for UI adaptation
  complexity: 'simple' | 'moderate' | 'complex';
  
  // === ESSENTIAL CORE ===
  purpose: string;               // 1-3 sentences: what problem does it solve?
  principles: Principle[];       // 4-10 inviolable rules
  identityAnchor: string;        // "We are X, not Y"
  
  // === PARTICIPANTS ===
  participants: Participant[];    // People, roles, organizations
  
  // === ARCHITECTURE ===
  architecture: Architecture;    // Structure, layers, components
  
  // === MODULES ===
  modules: ModuleInstance[];     // Applied knowledge modules
  
  // === PROCESSES ===
  processes: Process[];          // Workflows, rituals, procedures
  
  // === DATA ===
  dataAssets: DataAsset[];       // Databases, files, knowledge bases
  
  // === TECHNOLOGIES ===
  technologies: Technology[];    // Tools, frameworks, platforms
  
  // === INTEGRATIONS ===
  integrations: Integration[];   // External systems, APIs, dependencies
  
  // === DOCUMENTS ===
  documents: Document[];         // Specs, contracts, manuals
  
  // === DECISIONS ===
  decisions: Decision[];         // Key decisions with rationale
  
  // === TASKS ===
  tasks: Task[];                 // Current work, backlog
  
  // === RISKS ===
  risks: Risk[];                 // Known risks, constraints, limitations
  
  // === DEPENDENCIES ===
  dependencies: Dependency[];    // External dependencies
  
  // === HISTORY ===
  history: HistoryEntry[];       // Timeline of changes
  
  // === STATUS ===
  status: ProjectStatus;
  
  // === PLANS ===
  plans: Plan[];                 // Roadmap, phases, milestones
  
  // === METADATA ===
  metadata: {
    createdAt: ISO8601Date;
    updatedAt: ISO8601Date;
    schemaVersion: string;
    tags: string[];
    customFields: Record<string, any>;
  };
}
```

### 3.2 Field Classification

**Universal Required Fields:**
- id, name, version, checkpointDate
- purpose, principles (at least 1)
- architecture (at least basic structure)
- status

**Universal Optional Fields:**
- domain, complexity
- participants, processes, dataAssets
- technologies, integrations, documents
- decisions, tasks, risks, dependencies
- history, plans

**Extension Fields:**
- customFields for domain-specific data

### 3.3 Evidence Tracking

Every field value can have an evidence annotation:

```typescript
interface Evidence {
  source: 'user' | 'document' | 'commit' | 'test' | 'observation' | 'assumption';
  confidence: 'confirmed' | 'likely' | 'uncertain' | 'unknown';
  reference?: string;           // File path, commit hash, URL, etc.
  timestamp?: ISO8601Date;
  verifiedBy?: string;          // Who verified this fact
}
```

### 3.4 Status Types

**FACT** - Confirmed by evidence (document, test, observation, user statement)

**ASSUMPTION** - Logical inference, not yet verified

**PLAN** - Intended future state

**UNKNOWN** - No data available

**DECISION** - Explicit choice made by owner

The system never elevates ASSUMPTION to FACT without explicit user action.

---

## 4. UNIVERSAL MODULE SYSTEM

### 4.1 Module Definition

**Status:** PROPOSAL

A module is a self-contained knowledge unit that can be applied to any project where relevant.

```typescript
interface ModuleDefinition {
  id: string;                   // e.g., "security-baseline", "deployment-procedure"
  name: string;
  description: string;
  
  // === APPLICABILITY ===
  domains: string[];            // Where this module applies
  complexity: string[];         // simple, moderate, complex
  requiredFor?: string[];       // Domains where this is required
  
  // === CONTENT ===
  fields: ModuleField[];        // Questions to ask
  instructions: string[];      // How to apply this module
  examples: ModuleExample[];    // Example completions
  
  // === COMPLETENESS ===
  completenessCriteria: string[]; // What makes this module complete
  
  // === DEPENDENCIES ===
  dependsOnModules?: string[];  // Other modules required first
  conflictsWithModules?: string[]; // Mutually exclusive modules
  
  // === METADATA ===
  version: string;
  author: string;
  tags: string[];
}
```

### 4.2 Module Instance

When a module is applied to a project, it becomes an instance:

```typescript
interface ModuleInstance {
  moduleId: string;
  status: 'not-started' | 'in-progress' | 'complete' | 'not-applicable';
  fields: Record<string, ModuleFieldValue>;
  appliedAt: ISO8601Date;
  completedAt?: ISO8601Date;
  notes?: string;
}
```

### 4.3 Module Field

```typescript
interface ModuleField {
  id: string;
  name: string;
  type: 'text' | 'textarea' | 'boolean' | 'choice' | 'multi-choice' | 'table' | 'date';
  required: boolean;
  description: string;
  helpText?: string;
  examples?: string[];
  validation?: ValidationRule;
  conditionalOn?: ConditionalRule; // Show only if condition met
}
```

### 4.4 Module Library Strategy

**v2.4.0 Approach (FACT):** 30 hardcoded modules (M01-M30) tied to project types A/B/C/D.

**v3.0 Approach (PROPOSAL):** 
- Open module registry (JSON-based, versioned)
- Modules are domain-agnostic where possible
- Domain-specific modules are clearly labeled
- Users can create custom modules
- Module marketplace (optional, future)

**Migration from v2.4.0:**
- Map M01-M30 to new module IDs
- Preserve module content as examples
- Type A/B/C/D becomes domain classification
- Required/conditional logic preserved

---

## 5. ADAPTIVE INTERVIEW ENGINE

### 5.1 Interview Contract

**Status:** PROPOSAL

The interview engine guides users through project data collection with these characteristics:

```typescript
interface InterviewState {
  currentStep: string;
  completedSteps: string[];
  skippedSteps: string[];
  answers: Record<string, Answer>;
  confidence: Record<string, 'high' | 'medium' | 'low'>;
}

interface Answer {
  value: any;
  status: 'fact' | 'assumption' | 'unknown';
  evidence?: Evidence;
  timestamp: ISO8601Date;
}
```

### 5.2 Adaptive Rules

**Sequential Progression:** Questions flow logically. Don't ask about architecture before knowing the project exists.

**Conditional Branching:** Show questions only when relevant based on previous answers.

**Skip Known Data:** If data already exists (from template, import, or previous session), don't ask again unless user chooses to review.

**Contradiction Detection:** If new answer contradicts existing data, flag for user resolution.

**Fact vs Assumption:** Explicitly ask user to classify each answer.

**Progress Tracking:** Show completion percentage and remaining estimated time.

**Undo/Redo:** Users can go back and change answers.

### 5.3 Local Engine Rules (Non-AI)

The baseline interview engine uses deterministic rules:

1. **Required field validation** - Cannot proceed without required fields
2. **Conditional visibility** - Show/hide based on field values
3. **Cross-field validation** - Ensure consistency between related fields
4. **Pattern matching** - Suggest module applicability based on keywords
5. **Completeness scoring** - Calculate how complete each section is

### 5.4 AI Integration (Future, Optional)

AI can enhance the interview but is not required:

- **Suggest missing information** based on project type
- **Identify contradictions** that rule-based checks miss
- **Generate examples** tailored to user's context
- **Natural language input** - allow free-form descriptions, parse into structured data

**Critical:** AI suggestions must be clearly labeled as suggestions. User must explicitly accept.

---

## 6. KNOWLEDGE QUALITY ENGINE

### 6.1 Quality Dimensions

**Status:** PROPOSAL

```typescript
interface QualityReport {
  completeness: CompletenessScore;
  consistency: ConsistencyReport;
  freshness: FreshnessReport;
  evidence: EvidenceReport;
  dependencies: DependencyReport;
}
```

### 6.2 Completeness

```typescript
interface CompletenessScore {
  overall: number;              // 0-100
  bySection: Record<string, number>;
  missingRequired: string[];
  missingOptional: string[];
}
```

### 6.3 Consistency

```typescript
interface ConsistencyReport {
  contradictions: Contradiction[];
  orphanedReferences: string[];
  circularDependencies: string[];
}
```

### 6.4 Freshness

```typescript
interface FreshnessReport {
  staleData: StaleEntry[];
  outdatedReferences: string[];
  lastUpdated: ISO8601Date;
}
```

### 6.5 Evidence

```typescript
interface EvidenceReport {
  factsWithoutEvidence: string[];
  assumptionsMarkedAsFacts: string[];
  unknownsTreatedAsKnown: string[];
}
```

### 6.6 Status Enforcement

The system enforces status separation:

- **FACT** must have evidence source
- **ASSUMPTION** cannot be used in critical decisions without confirmation
- **UNKNOWN** fields are explicitly shown as gaps
- **DECISION** requires rationale

The system never auto-promotes ASSUMPTION to FACT.

---

## 7. TEMPLATE ENGINE

### 7.1 Template Definition

**Status:** PROPOSAL

A template is a starting profile, not a separate version of the core.

```typescript
interface Template {
  id: string;
  name: string;
  description: string;
  
  // === PRE-FILLED DATA ===
  prefill: Partial<UniversalProject>;
  
  // === MODULE SELECTION ===
  suggestedModules: string[];
  requiredModules: string[];
  
  // === DOMAIN HINTS ===
  domains: string[];
  
  // === METADATA ===
  version: string;
  author: string;
  isOfficial: boolean;          // Official vs user-created
}
```

### 7.2 Template Types

**Universal Blank:** Empty project with only required fields

**Domain Templates:** Software, Business, Research, Education, Legal, etc.

**Activity Templates:** Game, Application, Service, Course, Investigation

**User Templates:** Custom templates created by users

**Composite Templates:** Combine multiple templates

### 7.3 Template Application

When a user selects a template:

1. Prefill fields from template
2. Suggest modules based on domain
3. Mark required modules
4. Allow user to modify any field
5. Track which fields came from template vs user input

### 7.4 Template Versioning

- Templates have semantic versioning
- Changes to official templates trigger migration prompts
- User templates are versioned on edit
- Template marketplace (future) for sharing

### 7.5 Safe Application

Template application never:
- Deletes existing user data without confirmation
- Overwrites user decisions
- Changes project type without asking

Template application:
- Prefills empty fields
- Suggests modules (user can reject)
- Preserves all existing data

---

## 8. KNOWLEDGE DOCUMENT GENERATOR

### 8.1 Document Types

**Status:** PROPOSAL

The system generates multiple document formats from a single source of truth:

1. **SHORT CAPSULE** - Quick context transfer (1-2 pages)
2. **FULL SARCOPHAGUS** - Complete project documentation
3. **TECHNICAL BLUEPRINT** - Architecture and implementation details
4. **AI HANDOVER** - Instructions for next AI session
5. **PROJECT AUDIT** - State, risks, evidence, quality report
6. **CHANGELOG** - History of changes
7. **CUSTOM DOCUMENT** - User-defined templates

### 8.2 Generation Pipeline

```typescript
interface DocumentGenerator {
  generate(project: UniversalProject, format: DocumentFormat): Document;
}

interface DocumentFormat {
  type: 'short-capsule' | 'full-sarcophagus' | 'technical-blueprint' | 
        'ai-handover' | 'project-audit' | 'changelog' | 'custom';
  template?: string;           // For custom documents
  options?: GenerationOptions;
}
```

### 8.3 Single Source of Truth

All documents are generated from the canonical `UniversalProject` data structure. There is no separate storage for different document formats.

### 8.4 Document Structure (SHORT CAPSULE)

```markdown
### 🟢 SHORT CAPSULE: [Name] [Version] ([Date])
**Status:** [Emoji + comment]
**Domain:** [Primary domain]
**Purpose:** [1-2 sentences]
**Key Principles:** [3-5 principles]
**Architecture:** [Brief description]
**Current State:** [What works, what doesn't]
**Next Step:** [Specific action]
*AI Memo: Read full sarcophagus for context. Awaiting your command.*
```

### 8.5 Document Structure (FULL SARCOPHAGUS)

```markdown
# 🛡️ [Project Name]
**Version:** [Version]
**Checkpoint:** [Date]
**Status:** [Status]

## 1. Identity & Purpose
[Name, purpose, principles, identity anchor]

## 2. Participants
[People, roles, organizations]

## 3. Architecture
[Structure, layers, components, stack]

## 4. Modules
[Applied modules with content]

## 5. Processes
[Workflows, rituals, procedures]

## 6. Data & Technologies
[Data assets, tools, frameworks]

## 7. Integrations
[External systems, APIs, dependencies]

## 8. Decisions & Tasks
[Key decisions, current work]

## 9. Risks & Constraints
[Known risks, limitations]

## 10. History & Plans
[Timeline, roadmap]

## 11. AI Handover
[Instructions for next AI]
```

### 8.6 Custom Documents

Users can define custom document templates using a simple template language:

```markdown
# {{project.name}}
## Status: {{project.status.emoji}} {{project.status.text}}

{% for module in project.modules %}
### {{module.name}}
{{module.fields.description}}
{% endfor %}
```

---

## 9. DATA SAFETY & PORTABILITY

### 9.1 Storage Strategy

**Status:** PROPOSAL

**Primary Storage:** Local-first using browser storage (localStorage/IndexedDB)

**Backup:** JSON export/import with schema validation

**Sync:** Optional cloud sync (user-controlled, encrypted)

**Versioning:** Automatic snapshots before major changes

### 9.2 Storage Engine

```typescript
interface StorageEngine {
  save(project: UniversalProject): Promise<void>;
  load(id: string): Promise<UniversalProject>;
  list(): Promise<ProjectSummary[]>;
  delete(id: string): Promise<void>;
  backup(): Promise<Blob>;
  restore(blob: Blob): Promise<void>;
}
```

### 9.3 Backup Strategy

- **Automatic backup** before destructive operations
- **Manual backup** on user request
- **Versioned backups** with timestamps
- **Compression** for large projects

### 9.4 JSON Export/Import

**Export Schema:**

```json
{
  "format": "sarcophagus-project",
  "version": "3.0",
  "exportedAt": "2024-11-23T12:00:00Z",
  "project": { /* UniversalProject */ }
}
```

**Import Validation:**
- Format marker check
- Schema version compatibility
- Required fields presence
- Type validation
- Size limit (configurable, default 10MB)

**Import Confirmation:**
- Show diff between current and imported
- Require explicit confirmation
- Create backup before replacing

### 9.5 Migration Engine

```typescript
interface MigrationEngine {
  migrate(data: any, fromVersion: string, toVersion: string): UniversalProject;
  getSupportedVersions(): string[];
  isForwardCompatible(version: string): boolean;
}
```

**Migration Rules:**
- Never silently lose data
- Flag un-migratable fields
- Provide migration report
- Allow rollback

### 9.6 Error Recovery

- **Corrupted data detection** - schema validation on load
- **Partial recovery** - salvage what can be parsed
- **Error reporting** - clear user-facing messages
- **Recovery mode** - manual data extraction tools

### 9.7 Browser Independence

Architecture designed to be storage-agnostic. First implementation uses browser storage, but the storage interface can be implemented for:
- Desktop apps (Electron, Tauri)
- Mobile apps (React Native, Capacitor)
- Server-side (Node.js)
- Cloud storage (user-controlled)

---

## 10. PROPOSED PROJECT STRUCTURE

### 10.1 Target Directory Structure

**Status:** PROPOSAL

```
sarcophagus-constructor-v3/
├── docs/
│   ├── ARCHITECTURE_BLUEPRINT_v1.0.md
│   ├── API_REFERENCE.md
│   ├── MODULE_DEVELOPMENT_GUIDE.md
│   └── MIGRATION_GUIDE.md
├── packages/
│   ├── core/                    # Domain layer (framework-agnostic)
│   │   ├── src/
│   │   │   ├── models/         # UniversalProject, Module, etc.
│   │   │   ├── interview/       # Interview engine
│   │   │   ├── quality/         # Quality engine
│   │   │   ├── templates/       # Template engine
│   │   │   ├── documents/       # Document generators
│   │   │   └── storage/         # Storage interface
│   │   ├── test/
│   │   └── package.json
│   ├── web/                     # Web UI (React/Vue/Svelte - TBD)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── styles/
│   │   └── package.json
│   ├── desktop/                 # Desktop UI (Electron/Tauri - future)
│   └── mobile/                  # Mobile UI (React Native - future)
├── modules/                     # Module registry
│   ├── official/                # Official modules
│   │   ├── security-baseline.json
│   │   ├── deployment-procedure.json
│   │   └── ...
│   ├── community/               # Community-contributed modules
│   └── custom/                  # User's custom modules
├── templates/                   # Template registry
│   ├── official/
│   │   ├── blank.json
│   │   ├── software-project.json
│   │   └── ...
│   ├── community/
│   └── custom/
├── scripts/
│   ├── build.js
│   ├── test.js
│   └── migrate-v2-to-v3.js
├── package.json                 # Root package (monorepo)
├── tsconfig.json
└── README.md
```

### 10.2 Layer Justification

**docs/** - Architecture, API, guides. Single source of truth for design decisions.

**packages/core/** - Framework-agnostic domain logic. Can be used by web, desktop, mobile, server. No UI dependencies.

**packages/web/** - Web UI implementation. Depends on core. Can be swapped for desktop/mobile.

**modules/** - Module registry separate from core. Modules are data, not code. Versioned independently.

**templates/** - Template registry separate from core. Templates are data, not code.

**scripts/** - Build, test, migration tools. Infrastructure code.

### 10.3 Technology Stack Comparison

**Options:**

1. **Vanilla JS (v2.4.0 approach)**
   - Pros: No build step, simple deployment
   - Cons: Hard to maintain at scale, no type safety, limited tooling

2. **TypeScript + React**
   - Pros: Type safety, large ecosystem, good tooling
   - Cons: Build step required, larger bundle

3. **TypeScript + Vue**
   - Pros: Type safety, simpler learning curve, good performance
   - Cons: Smaller ecosystem than React

4. **TypeScript + Svelte**
   - Pros: Type safety, smallest bundle, great performance
   - Cons: Smaller ecosystem, newer framework

5. **Rust + WebAssembly**
   - Pros: Performance, safety
   - Cons: Complex, overkill for this use case, longer development time

**Recommendation (PROPOSAL):**

**TypeScript + React** for the following reasons:

- **Type safety** - Critical for complex data structures (UniversalProject)
- **Ecosystem** - Rich component libraries, testing tools
- **Maintainability** - Large codebase benefit from static typing
- **Team familiarity** - Most developers know React
- **Tooling** - Excellent dev experience

**Alternative for offline-first simplicity:** TypeScript + Svelte if bundle size is critical.

### 10.4 Build Tooling

**Vite** - Fast dev server, optimized builds, TypeScript support

**pnpm** - Efficient monorepo package management

**TypeScript** - Type safety across packages

**Vitest** - Fast unit testing (compatible with Vite)

**Playwright** - E2E testing

---

## 11. MIGRATION STRATEGY FROM v2.4.0

### 11.1 What to Preserve Unchanged

**FACT:**
- Module library content (M01-M30) - preserve as examples/migration data
- SHORT CAPSULE format - compatible with v3
- FULL SARCOPHAGUS format - compatible with v3
- JSON export/import - preserve with schema upgrade
- Diagnostic mode logic - preserve as keyword heuristic

### 11.2 What to Reuse

**PROPOSAL:**
- Module descriptions and examples - migrate to new module format
- Field help texts - migrate to new interview engine
- Template examples - migrate to new template format
- Validation rules - migrate to quality engine
- Storage patterns - preserve localStorage/IndexedDB approach

### 11.3 What to Adapt

**PROPOSAL:**
- Project types A/B/C/D → domain classification
- Required/conditional module logic → module applicability rules
- Stage-based wizard → adaptive interview engine
- Static help texts → contextual help system
- Hardcoded module IDs → flexible module registry

### 11.4 What to Redesign

**PROPOSAL:**
- Universal Project Model - completely new, not based on v2 data structure
- Module System - new registry-based approach
- Quality Engine - new comprehensive quality checks
- Template Engine - new composable template system
- Document Generator - new multi-format pipeline

### 11.5 Data Migration Path

**Migration Script:** `scripts/migrate-v2-to-v3.js`

**Steps:**

1. Read v2.4.0 draft from localStorage or JSON export
2. Map v2 fields to v3 UniversalProject structure
3. Convert A/B/C/D to domain classification
4. Map M01-M30 to new module IDs
5. Preserve all user-entered data
6. Generate migration report
7. Allow user to review and confirm
8. Save as v3 project

**Mapping Table:**

| v2.4.0 Field | v3.0 Field | Notes |
|--------------|-------------|-------|
| type | domains | A→software, B→ecosystem, C→research, D→complex-system |
| name | name | Direct mapping |
| version | version | Direct mapping |
| date | checkpointDate | Direct mapping |
| status | status | Direct mapping |
| philosophy | principles | Convert string to array |
| purpose | purpose | Direct mapping |
| architecture | architecture | Direct mapping |
| typeSpecific.module_MXX | modules | Map to module instances |
| optional.* | Optional fields | Preserve if filled |

### 11.6 Preserving Module Library

**Strategy:**
- Keep v2.4.0 module-library.json as `modules/legacy/v2.4.0-module-library.json`
- Create migration tool to convert legacy modules to new format
- Preserve module content as examples in new module definitions
- Mark legacy modules with `source: "v2.4.0-legacy"` for reference

### 11.7 Preserving Hints

**Strategy:**
- Extract HELP_TEXTS from constructor-v2.js
- Convert to structured help format
- Attach to fields in interview engine
- Preserve "what/why/future/example/warning" structure

---

## 12. USER SCENARIOS

### 12.1 New Project Creation

**Scenario:** User starts a new software project

**Steps:**
1. User opens application
2. Selects "New Project"
3. Chooses template: "Software Project" or "Blank"
4. Interview begins with essential fields
5. Adaptive questions based on domain
6. Module suggestions appear
7. User fills in data with help from cheat-sheets
8. Quality check shows completeness score
9. User generates SHORT CAPSULE
10. User saves project

### 12.2 Project Handoff to AI

**Scenario:** User wants to continue work with a new AI

**Steps:**
1. User opens existing project
2. Clicks "Generate AI Handover"
3. System generates AI HANDOVER document
4. User copies document to AI chat
5. User provides context: "Continue from [checkpoint], focus on [task]"
6. AI understands project context from handover

### 12.3 Project Migration from v2.4.0

**Scenario:** User has v2.4.0 draft, wants to upgrade

**Steps:**
1. User exports JSON from v2.4.0
2. Opens v3.0 application
3. Selects "Import v2.4.0 Project"
4. System runs migration script
5. Shows migration report with changes
6. User confirms migration
7. System creates v3.0 project
8. User reviews and adjusts
9. System saves v3.0 project

### 12.4 Custom Module Creation

**Scenario:** User frequently needs a specific knowledge module

**Steps:**
1. User opens "Module Editor"
2. Defines module fields
3. Sets applicability rules
4. Adds instructions and examples
5. Saves custom module
6. Module appears in module registry
7. User can apply to any project

### 12.5 Quality Audit

**Scenario:** User wants to verify project completeness before handoff

**Steps:**
1. User opens existing project
2. Clicks "Quality Audit"
3. System generates quality report
4. Shows completeness score
5. Highlights missing evidence
6. Flags contradictions
7. User addresses issues
8. Re-runs audit
9. System confirms quality

---

## 13. THREATS AND RISKS

### 13.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|--------------|--------|------------|
| Data corruption in localStorage | Medium | High | Regular backups, schema validation, recovery tools |
| Browser storage limits | Medium | Medium | IndexedDB for large projects, compression |
| Migration data loss | Low | High | Migration reports, rollback capability |
| Schema evolution complexity | High | Medium | Strict versioning, migration paths, deprecation policy |

### 13.2 User Experience Risks

| Risk | Probability | Impact | Mitigation |
|------|--------------|--------|------------|
| Overwhelming complexity for new users | High | High | Progressive complexity, guided mode, templates |
| Incorrect data entry | Medium | High | Validation, examples, help texts, quality checks |
| Loss of data due to browser cleanup | Medium | High | Explicit backup reminders, export warnings |
| Confusion between v2 and v3 | Medium | Medium | Clear migration guide, visual differences |

### 13.3 Architectural Risks

| Risk | Probability | Impact | Mitigation |
|------|--------------|--------|------------|
| Universal model too abstract | Medium | High | Concrete examples, domain templates, validation |
| Module registry becomes unmaintainable | Medium | Medium | Module versioning, deprecation, quality standards |
| Performance degradation with large projects | Low | Medium | Lazy loading, pagination, indexing |
| Cross-platform divergence | Medium | Medium | Shared core package, strict API contracts |

---

## 14. IMPLEMENTATION PLAN

### 14.1 Phase 1: Foundation (Weeks 1-4)

**Goal:** Core data models and storage

**Tasks:**
- [ ] Define UniversalProject TypeScript interfaces
- [ ] Define ModuleDefinition TypeScript interfaces
- [ ] Implement storage interface (localStorage/IndexedDB)
- [ ] Implement JSON export/import with validation
- [ ] Write unit tests for data models
- [ ] Document data model in API_REFERENCE.md

**Acceptance Criteria:**
- All models have TypeScript definitions
- Storage engine passes test suite
- JSON export/import preserves data
- API reference document complete

### 14.2 Phase 2: Interview Engine (Weeks 5-8)

**Goal:** Adaptive interview system

**Tasks:**
- [ ] Implement interview state machine
- [ ] Implement conditional question logic
- [ ] Implement field validation
- [ ] Implement help text system
- [ ] Implement progress tracking
- [ ] Write unit tests for interview logic
- [ ] Create interview UI components

**Acceptance Criteria:**
- Interview guides user through all required fields
- Conditional questions work correctly
- Help texts display for all fields
- Progress tracking accurate
- Undo/redo functional

### 14.3 Phase 3: Module System (Weeks 9-12)

**Goal:** Module registry and application

**Tasks:**
- [ ] Implement module registry
- [ ] Migrate v2.4.0 modules to new format
- [ ] Implement module application logic
- [ ] Implement module completeness checks
- [ ] Create module editor UI
- [ ] Write unit tests for module system

**Acceptance Criteria:**
- All v2.4.0 modules migrated
- Module registry loads and saves
- Module application works correctly
- Module editor functional
- Module completeness checks accurate

### 14.4 Phase 4: Quality Engine (Weeks 13-14)

**Goal:** Quality checks and reporting

**Tasks:**
- [ ] Implement completeness scoring
- [ ] Implement consistency checking
- [ ] Implement evidence tracking
- [ ] Implement quality report generation
- [ ] Create quality audit UI
- [ ] Write unit tests for quality engine

**Acceptance Criteria:**
- Completeness scoring accurate
- Consistency checks detect contradictions
- Evidence tracking functional
- Quality report generates correctly

### 14.5 Phase 5: Document Generator (Weeks 15-16)

**Goal:** Multi-format document generation

**Tasks:**
- [ ] Implement SHORT CAPSULE generator
- [ ] Implement FULL SARCOPHAGUS generator
- [ ] Implement AI HANDOVER generator
- [ ] Implement custom document template engine
- [ ] Create document preview UI
- [ ] Write unit tests for generators

**Acceptance Criteria:**
- All document formats generate correctly
- Custom templates work
- Preview matches generated output
- Generators handle edge cases

### 14.6 Phase 6: Template Engine (Weeks 17-18)

**Goal:** Template system

**Tasks:**
- [ ] Implement template registry
- [ ] Create official templates
- [ ] Implement template application logic
- [ ] Implement template versioning
- [ ] Create template editor UI
- [ ] Write unit tests for template system

**Acceptance Criteria:**
- Official templates work correctly
- Template application safe
- Template versioning functional
- Template editor functional

### 14.7 Phase 7: Migration from v2.4.0 (Weeks 19-20)

**Goal:** Seamless upgrade path

**Tasks:**
- [ ] Implement migration script
- [ ] Test migration with real v2.4.0 projects
- [ ] Create migration guide
- [ ] Implement migration UI
- [ ] Handle edge cases and errors
- [ ] Write integration tests

**Acceptance Criteria:**
- Migration preserves all data
- Migration report accurate
- Migration UI user-friendly
- Edge cases handled gracefully

### 14.8 Phase 8: UI Polish (Weeks 21-24)

**Goal:** Production-ready interface

**Tasks:**
- [ ] Implement responsive design
- [ ] Implement keyboard navigation
- [ ] Implement accessibility (ARIA, screen readers)
- [ ] Implement dark/light theme
- [ ] Performance optimization
- [ ] Cross-browser testing
- [ ] Mobile testing

**Acceptance Criteria:**
- Responsive on 320px-2560px
- Keyboard navigation complete
- Accessibility audit passes
- Performance acceptable (<2s load)
- Works on major browsers

### 14.9 Phase 9: Testing & Documentation (Weeks 25-26)

**Goal:** Quality assurance

**Tasks:**
- [ ] Complete unit test coverage (>80%)
- [ ] Implement E2E tests with Playwright
- [ ] Complete API documentation
- [ ] Complete user guide
- [ ] Complete migration guide
- [ ] Security audit

**Acceptance Criteria:**
- Unit test coverage >80%
- E2E tests pass
- Documentation complete
- Security audit passed

### 14.10 Phase 10: Release (Week 27)

**Goal:** Production deployment

**Tasks:**
- [ ] Create release notes
- [ ] Tag release
- [ ] Deploy to production
- [ ] Monitor for issues
- [ ] Gather user feedback

**Acceptance Criteria:**
- Release notes complete
- Deployment successful
- No critical bugs in first week

---

## 15. ARCHITECTURAL DECISIONS REQUIRING APPROVAL

### 15.1 Universal Model vs Domain-Specific Models

**Decision:** Use universal model with domain classification

**Rationale:** Domain-specific models (A/B/C/D) are too rigid. Universal model with domain tags allows flexibility while maintaining structure.

**Alternatives Considered:**
- Keep A/B/C/D with extensions (rejected - still rigid)
- Purely free-form (rejected - no structure)
- Multiple domain-specific models (rejected - maintenance burden)

**Requires Approval:** YES

### 15.2 Technology Stack: TypeScript + React

**Decision:** Use TypeScript + React with Vite

**Rationale:** Type safety critical for complex data structures. React ecosystem mature. Vite provides fast development experience.

**Alternatives Considered:**
- Vanilla JS (rejected - no type safety)
- Vue (rejected - smaller ecosystem)
- Svelte (rejected - newer, smaller ecosystem)
- Rust/WASM (rejected - overkill)

**Requires Approval:** YES

### 15.3 Monorepo Structure

**Decision:** Use monorepo with packages/core, packages/web

**Rationale:** Core logic should be framework-agnostic. Allows future desktop/mobile implementations without duplicating domain logic.

**Alternatives Considered:**
- Single package (rejected - can't share core)
- Multiple separate repos (rejected - coordination overhead)

**Requires Approval:** YES

### 15.4 Module Registry as Data

**Decision:** Modules are JSON data, not code

**Rationale:** Modules are knowledge units, not executable logic. Data format allows easy editing, versioning, and sharing.

**Alternatives Considered:**
- Modules as code classes (rejected - harder to edit, version)
- Modules embedded in core (rejected - not extensible)

**Requires Approval:** YES

### 15.5 AI Integration

**Decision:** AI integration is optional, not required

**Rationale:** System must work without AI. AI is enhancement, not dependency. Respects offline-first principle.

**Alternatives Considered:**
- AI required (rejected - violates offline-first)
- No AI ever (rejected - limits future potential)

**Requires Approval:** YES

### 15.6 Storage: Browser-First with Optional Cloud

**Decision:** Primary storage is browser-based. Cloud sync is optional future feature.

**Rationale:** User sovereignty. Data stays on user's device. Cloud sync adds complexity and privacy concerns.

**Alternatives Considered:**
- Cloud-only (rejected - violates offline-first, user sovereignty)
- File-based only (rejected - less convenient)

**Requires Approval:** YES

---

## 16. FINAL REPORT

### 16.1 Files Studied

**FACT:**
- `README.md` - Project overview, v2.4.0 features, limitations
- `package.json` - Dependencies, scripts, version
- `CHANGELOG.md` - Version history, v2.1.0 through v2.4.0
- `docs/TECHNICAL_AUDIT_v2.1.md` - Architecture audit, problems, fixes
- `docs/USER_GUIDE_v1.0.md` - User workflow, stages, modes
- `docs/RELEASE_NOTES_v2.4.0.md` - Latest changes
- `docs/PRODUCTION_HARDENING_REPORT_v2.4.0.md` - Security hardening
- `src/templates/module-library.json` - 30 modules (M01-M30)
- `src/templates/short-capsule.md` - SHORT CAPSULE format
- `src/templates/full-sarcophagus.md` - FULL SARCOPHAGUS format
- `src/prompts/system-prompt-v1.2.md` - AI interview protocol
- `src/examples/tax-shield-v3.1.md` - Example sarcophagus
- `docs-app/constructor-v2.js` - Browser wizard logic (1340 lines)
- `docs-app/library-v2.js` - Module library (325 lines)
- `docs-app/index.html` - UI structure
- `docs-app/styles.css` - Styling
- `web/constructor.js` - Legacy v1.4 logic
- `web/library.js` - Legacy module library
- `web/index.html` - Legacy UI
- `tests/project.test.mjs` - Test suite
- `scripts/check.mjs` - Static validation
- `scripts/serve.mjs` - Local server

### 16.2 Parts of Old Project Verified

**FACT:**
- Module library contains 30 modules with IDs M01-M30
- Project types A/B/C/D are hardcoded
- Two parallel workflows: browser wizard vs system prompt
- localStorage persistence with JSON import/export
- Diagnostic mode uses keyword matching, not AI
- SHORT CAPSULE and FULL SARCOPHAGUS formats are stable
- Help texts (HELP_TEXTS) provide contextual guidance
- Templates exist for quick start (tax_shield, golden_investor, etc.)
- Static tests validate syntax, structure, module IDs, assets

### 16.3 Problems Discovered

**FACT:**
- Project types A/B/C/D are too rigid for universal use
- 30 modules are domain-specific, not truly universal
- Two parallel workflows (browser vs prompt) create inconsistency
- No explicit FACT/ASSUMPTION/PLAN/UNKNOWN separation
- Module system is hardcoded, not extensible
- No adaptive interview (static wizard only)
- Quality checks are minimal
- Template system is basic
- No evidence tracking for claims
- Help texts embedded in JS, not structured
- Diagnostic mode labeled as "analysis" but is keyword matching

### 16.4 Architectural Decisions Proposed

**PROPOSAL:**
- Universal Project Model independent of domain
- Universal Module System with registry-based approach
- Adaptive Interview Engine with conditional logic
- Knowledge Quality Engine with explicit status tracking
- Flexible Template Engine with composable templates
- Multi-format Document Generator from single source
- Browser-first storage with optional cloud sync
- TypeScript + React + Vite stack
- Monorepo structure with shared core package
- Modules as data (JSON), not code
- AI integration optional, not required

### 16.5 Questions Requiring Owner Decision

**OPEN QUESTION:**
1. **Universal Model Scope:** Is the proposed UniversalProject model sufficiently universal, or does it still carry software-centric bias?
2. **Technology Stack:** Do you approve TypeScript + React, or prefer an alternative?
3. **Monorepo Structure:** Do you approve the monorepo approach with shared core package?
4. **Module Migration:** Should all v2.4.0 modules be migrated, or should we start fresh with a smaller set?
5. **AI Integration:** Should AI integration be designed into v3.0 architecture, or deferred to future?
6. **Storage Strategy:** Is browser-first with optional cloud sync acceptable, or do you prefer a different approach?
7. **Release Timeline:** Is the 27-week implementation plan acceptable, or should it be accelerated/decelerated?
8. **Backward Compatibility:** How important is v2.4.0 compatibility? Should we support import indefinitely or deprecate after a period?

### 16.6 Source Code Unchanged Confirmation

**FACT:** No source code files were modified during this analysis. Only the new architecture blueprint document was created.

### 16.7 Created Document Path

**FACT:** `e:\sarcophagus-constructor\docs\CONSTRUCTOR_V3_ARCHITECTURE_BLUEPRINT_v1.0.md`

---

## APPENDIX A: GLOSSARY

**Universal Project Model** - Domain-agnostic data structure for representing any project

**Module** - Self-contained knowledge unit that can be applied to any relevant project

**Adaptive Interview** - Question flow that adapts to previous answers and project context

**Quality Engine** - System for checking completeness, consistency, evidence, and freshness

**Template** - Starting profile with pre-filled data and suggested modules

**Document Generator** - System for creating multiple document formats from single source

**Storage Engine** - Abstraction for saving/loading projects (localStorage, IndexedDB, etc.)

**Migration Engine** - System for converting data between schema versions

**FACT** - Confirmed information with evidence

**ASSUMPTION** - Logical inference not yet verified

**PLAN** - Intended future state

**UNKNOWN** - No data available

**DECISION** - Explicit choice made by owner

---

## APPENDIX B: REFERENCES

**Studied Documents:**
- v2.4.0 README
- v2.4.0 CHANGELOG
- Technical Audit v2.1
- User Guide v1.0
- Production Hardening Report v2.4.0
- System Prompt v1.2
- Module Library v2.4.0
- Example Sarcophagi

**Architectural Principles Applied:**
- Universal Core
- Modular Design
- Data First
- Single Source of Truth
- Offline First
- User Sovereignty
- Backward Compatibility
- Evidence-Based
- No Silent Data Loss
- Progressive Complexity

---

**END OF DOCUMENT**
