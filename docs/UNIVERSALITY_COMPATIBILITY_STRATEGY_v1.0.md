# UNIVERSALITY COMPATIBILITY STRATEGY v1.0

**Status:** PROPOSAL  
**Date:** 2024-11-24  
**Author:** Principal Software Architect  
**Related Documents:** UNIVERSALITY_ARCHITECTURE_BLUEPRINT_v1.1.md, UNIVERSALITY_DECISION_REGISTER_v1.1.md

---

## EXECUTIVE SUMMARY

This document defines the strategy for preserving backward compatibility with Sarcophagus Constructor v2.4.0 while transitioning to the universal v3.0 architecture. The Compatibility Layer ensures that existing data, workflows, and user investments are not lost or broken without explicit user consent.

---

## 1. TARGET v2.4.0 COMPONENT MAP

### 1.1 Data Structures

**State Object (constructor-v2.js, lines 4-35):**
```javascript
const state = {
    currentStage: 0,
    totalStages: 5,
    data: {
        type: null,              // A/B/C/D
        name: '',
        version: '',
        date: new Date().toISOString().split('T')[0],
        status: null,            // emoji + text
        philosophy: '',
        purpose: '',
        architecture: '',
        typeSpecific: {},        // module_MXX: boolean, input_MXX: string
        optional: {
            currentStatus: null,
            checklists: null,
            risks: null,
            changelog: null,
            links: null
        },
        optionalText: {
            currentStatus: '',
            checklists: '',
            risks: '',
            changelog: '',
            links: ''
        },
        aiMemo: 'standard',
        customAiMemo: '',
        criticalNotes: ''
    }
}
```

**localStorage Key:** `sarcophagus_draft_v2` (line 1)

**Module Library (library-v2.js, module-library.json):**
- 30 modules (M01-M30)
- Each module: id, name, type (array), required, fields, source, description, example
- Project types: A, B, C, D (fixed mapping)

**Document Templates:**
- SHORT CAPSULE (short-capsule.md)
- FULL SARCOPHAGUS (full-sarcophagus.md)

### 1.2 Workflow Components

**Browser Wizard (constructor-v2.js):**
- 5 stages: Project Type → Core → Modules → Optional → Finalization
- Static module selection based on type A/B/C/D
- Manual skip of irrelevant modules
- Draft auto-save to localStorage
- JSON export/import

**System Prompt (system-prompt-v1.2.md):**
- Parallel workflow for AI interactions
- Interview stages 0-4
- FACT/HYPOTHESIS/UNKNOWN distinction (conceptual, not structural)
- SHORT CAPSULE and FULL SARCOPHAGUS formats

**Diagnostic Mode:**
- Keyword-based classification (not AI)
- Matches user input against module descriptions
- Suggests project type and modules

### 1.3 UI Components

**Support Block (index.html, styles.css):**
- Donation methods: SBP, T-Bank, crypto
- Uncommitted changes: redesigned with monochrome labels

**Help System (constructor-v2.js, lines 203-230):**
- HELP_TEXTS: contextual guidance per field
- FIELD_GUIDES: detailed instructions
- Modal help popovers

**Template System (constructor-v2.js, lines 38-90):**
- SARCOFAG_TEMPLATES: pre-filled examples (tax_shield, golden_investor, sos_universal, blank)
- OPTIONAL_TEMPLATES: pre-filled optional blocks

---

## 2. COMPATIBILITY LAYER CONCEPT

### 2.1 Purpose

The Compatibility Layer serves as an **asymmetric compatibility layer** between:
- **Legacy v2.4.0 format:** Flat structure, A/B/C/D types, hardcoded modules
- **Universal v3.0 format:** Structured model, domainTags, declarative modules, epistemic status

**Important:** This is not a true bidirectional adapter. The forward transformation (v2.4.0 → v3.0) is lossless. The reverse transformation (v3.0 → v2.4.0) is a lossy projection that cannot preserve all v3.0 information.

### 2.2 Responsibilities

**Forward Direction (v2.4.0 → v3.0): Lossless Conversion**
1. Parse v2.4.0 state object
2. Map A/B/C/D to domainTags
3. Convert typeSpecific to module instances
4. Infer epistemicStatus (default to FACT)
5. Generate Provenance (USER_INPUT, current timestamp)
6. Create KnowledgeObject from flat data
7. Preserve unknown fields in extensions
8. Generate migration report

**Reverse Direction (v3.0 → v2.4.0): Lossy Projection**
1. Extract core fields from KnowledgeObject
2. Map domainTags to legacy type (heuristic)
3. Convert module instances to typeSpecific
4. Strip epistemicStatus (not supported in v2.4.0)
5. Strip Provenance (not supported in v2.4.0)
6. Strip relationships (not supported in v2.4.0)
7. Preserve unsupported universal data in v3.0 source (do not delete)
8. Generate v2.4.0 state object
9. Warn about data loss (epistemic, provenance, relationships)
10. Report which fields are omitted from legacy representation

### 2.3 Boundaries

**What the Compatibility Layer DOES:**
- Transform data structures
- Preserve information content in forward direction
- Detect and report losses in reverse direction
- Provide migration preview
- Support rollback
- Preserve unknown fields and custom modules
- Never delete unsupported universal data

**What the Compatibility Layer DOES NOT DO:**
- Execute business logic
- Validate knowledge quality
- Run quality checks
- Apply domain rules
- Modify original data without consent
- Promise full round-trip compatibility
- Automatically delete unsupported fields

---

## 3. TRANSFORMATION RULES

### 3.1 Type Classification

**v2.4.0 → v3.0:**
```
A → domainTags: ["software", "product"], legacyType: "A"
B → domainTags: ["software", "ecosystem"], legacyType: "B"
C → domainTags: ["software", "lesson"], legacyType: "C"
D → domainTags: ["software", "enterprise", "complex"], legacyType: "D"
```

**v3.0 → v2.4.0 (heuristic):**
```
If legacyType exists → use legacyType
Else if domainTags contains "enterprise" → D
Else if domainTags contains "ecosystem" → B
Else if domainTags contains "lesson" → C
Else → A (default)
```

### 3.2 Module Mapping

**v2.4.0 → v3.0:**
```
typeSpecific.module_MXX = true → ModuleInstance { id: "MXX", active: true, data: typeSpecific.input_MXX }
typeSpecific.input_MXX = "content" → ModuleInstance.data
```

**v3.0 → v2.4.0:**
```
ModuleInstance with id MXX → typeSpecific.module_MXX = true
ModuleInstance.data → typeSpecific.input_MXX
Modules without M01-M30 IDs → preserved in extensions, lost in v2.4.0 format
```

### 3.3 Epistemic Status

**v2.4.0 → v3.0 (Lossless):**
```
All fields → epistemicStatus: FACT (default)
Open Questions (M07) → epistemicStatus: UNKNOWN (if detected)
Risks (opt-risks) → epistemicStatus: RISK (if detected)
```

**v3.0 → v2.4.0 (Lossy Projection):**
```
All epistemicStatus → STRIPPED (not supported in v2.4.0)
Original epistemicStatus preserved in v3.0 source
Warning: "Epistemic status information will be lost in legacy export"
Report: List of fields with epistemicStatus being omitted
```

### 3.4 Provenance

**v2.4.0 → v3.0 (Lossless):**
```
All fields → Provenance { sourceKind: "USER_INPUT", createdAt: migrationTimestamp, verificationStatus: "UNVERIFIED" }
```

**v3.0 → v2.4.0 (Lossy Projection):**
```
All Provenance → STRIPPED (not supported in v2.4.0)
Original Provenance preserved in v3.0 source
Warning: "Provenance information will be lost in legacy export"
Report: List of fields with Provenance being omitted
```

### 3.5 Relationships

**v2.4.0 → v3.0 (Lossless):**
```
No relationships → empty relationships array
```

**v3.0 → v2.4.0 (Lossy Projection):**
```
All relationships → STRIPPED (not supported in v2.4.0)
Original relationships preserved in v3.0 source
Warning: "Relationship information will be lost in legacy export"
Report: List of relationships being omitted
```

### 3.6 Optional Fields

**v2.4.0 → v3.0:**
```
optional.* → preserved in extensions.optional
optionalText.* → preserved in extensions.optionalText
```

**v3.0 → v2.4.0:**
```
extensions.optional.* → restored to optional.*
extensions.optionalText.* → restored to optionalText.*
```

---

## 4. UNKNOWN FIELD HANDLING

### 4.1 Preservation Strategy

**Forward Migration (v2.4.0 → v3.0) - Lossless:**
- All unknown fields preserved in `extensions.v24Legacy`
- Original structure maintained
- No data loss
- Full preservation guaranteed

**Reverse Migration (v3.0 → v2.4.0) - Lossy Projection:**
- `extensions.v24Legacy` restored to original structure
- Other extensions lost from legacy representation (warning)
- Original v3.0 data remains intact in source
- User informed of loss
- No destructive migration to v3.0 source

### 4.2 Conflict Detection

**Field Name Conflicts:**
- If v3.0 introduces field with same name as v2.4.0 but different semantics
- Prefix v3.0 field with `v3_` during migration
- Document in migration report

**Value Type Conflicts:**
- If v3.0 expects different type than v2.4.0 provides
- Attempt conversion with validation
- If conversion fails → preserve in extensions, report error

---

## 5. ID PRESERVATION

### 5.1 Module IDs

**Preservation:**
- M01-M30 IDs preserved exactly
- No renumbering
- Custom module IDs prefixed with `CUSTOM_`

**Mapping Table:**
- Internal mapping maintained for reference
- No external exposure required

### 5.2 Project IDs

**v2.4.0:**
- No explicit project ID
- Implicit ID from localStorage key

**v3.0:**
- Generate UUID on first migration
- Store in `extensions.v24OriginalKey` for reference

---

## 6. VERSIONING STRATEGY

### 6.1 Schema Versioning

**v2.4.0 Format:**
- No schemaVersion field
- Implicit version: "2.4.0"

**v3.0 Format:**
- schemaVersion field required
- Initial version: "3.0.0"
- Semantic versioning: MAJOR.MINOR.PATCH

### 6.2 Migration Paths

**v2.4.0 → v3.0.0:**
- Migration ID: "MIGRATE_240_TO_300"
- Required: Yes
- Reversible: Partially (with data loss warnings)

**Future Migrations:**
- Each migration has fromVersion, toVersion, ID
- Sequential execution
- Rollback capability where possible

---

## 7. MIGRATION PREVIEW

### 7.1 Preview Process

1. **Parse v2.4.0 data**
   - Validate JSON structure
   - Detect malformed fields
   - Identify unknown fields

2. **Transform to v3.0**
   - Apply transformation rules
   - Generate universal model
   - Calculate losses

3. **Generate Report**
   - Fields transformed
   - Fields lost (with reasons)
   - Fields added (with defaults)
   - Warnings
   - Conflicts

4. **Show Preview**
   - Before/After comparison
   - Loss summary
   - Action buttons: Confirm, Cancel, Save Backup

### 7.2 Preview Report Format

```
MIGRATION PREVIEW: v2.4.0 → v3.0.0

TRANSFORMATIONS:
- type "D" → domainTags: ["software", "enterprise", "complex"], legacyType: "D"
- module_M03 → ModuleInstance { id: "M03", active: true, data: "..." }
- All fields → epistemicStatus: FACT (default)
- All fields → Provenance { sourceKind: "USER_INPUT", ... }

LOSSES (Reverse Migration):
- epistemicStatus → not supported in v2.4.0
- Provenance → not supported in v2.4.0
- relationships → not supported in v2.4.0

ADDITIONS:
- schemaVersion: "3.0.0"
- id: [generated UUID]
- domainTags: [mapped from type]

WARNINGS:
- Custom modules beyond M01-M30 will be lost in reverse migration
- Relationship information will be lost in reverse migration

CONFLICTS:
- None detected

RECOMMENDATION:
- Migration is safe to proceed
- Backup will be created automatically
- Original file preserved
```

---

## 8. MIGRATION EXECUTION

### 8.1 Pre-Migration Steps

1. **Create Backup**
   - Copy original file to `[filename].backup.v24.[timestamp]`
   - Calculate integrity checksum
   - Store backup location

2. **Validate Source**
   - JSON schema validation
   - Type checking
   - Malformed field detection
   - Stop if critical errors

3. **User Confirmation**
   - Show preview report
   - Require explicit confirmation
   - Option to cancel

### 8.2 Migration Steps

1. **Apply Transformations**
   - Execute migration function
   - Apply transformation rules
   - Generate v3.0 structure

2. **Validate Result**
   - Schema validation of result
   - Integrity checksum
   - Data completeness check

3. **Save Result**
   - Write to new file (or replace with confirmation)
   - Store migration metadata
   - Log transformation

### 8.3 Post-Migration Steps

1. **Verify**
   - Load and validate migrated data
   - Run basic quality checks
   - Show success message

2. **Cleanup**
   - Keep backup for configurable period
   - Archive migration log

---

## 9. ROLLBACK AND CANCELLATION

### 9.1 Cancellation

**Before Migration:**
- User can cancel at any time before confirmation
- No changes to original file
- No backup created

**After Migration:**
- Rollback requires manual restore from backup
- Or reverse migration (with data loss warnings)

### 9.2 Rollback Process

1. **Restore Backup**
   - Copy backup file to original location
   - Verify integrity checksum
   - Confirm restoration

2. **Reverse Migration**
   - v3.0 → v2.4.0 transformation
   - Apply reverse rules
   - Warn about losses
   - Require confirmation

---

## 10. ORIGINAL FILE PRESERVATION

### 10.1 Backup Strategy

**Automatic Backup:**
- Created before any destructive operation
- Naming: `[filename].backup.v24.[timestamp].json`
- Location: Same directory as original
- Retention: Configurable (default: 30 days)

**Manual Backup:**
- User can trigger backup at any time
- Naming: `[filename].manual.[timestamp].json`

### 10.2 Backup Integrity

**Checksums:**
- SHA-256 hash calculated before and after
- Stored in backup metadata
- Verified on restore

**Validation:**
- JSON structure validation
- Schema validation
- Data completeness check

---

## 11. USER CONFIRMATION REQUIREMENTS

### 11.1 Mandatory Confirmations

**Migration Start:**
- "I understand that this will transform my data to v3.0 format"
- "I have reviewed the migration preview"
- "I understand that some information may be lost in reverse migration"

**Destructive Operations:**
- "I understand this operation cannot be undone"
- "I have a backup"

**Data Loss Warnings:**
- "I acknowledge that [specific data] will be lost"
- Explicit checkbox per warning type

### 11.2 Confirmation UI

**Dialog Structure:**
```
┌─────────────────────────────────────────┐
│ MIGRATION CONFIRMATION                  │
├─────────────────────────────────────────┤
│ Preview Report: [summary]              │
│                                         │
│ Warnings:                              │
│ ☑ I understand epistemic status loss   │
│ ☑ I understand provenance loss        │
│ ☑ I understand relationship loss      │
│                                         │
│ Backup: [location]                     │
│                                         │
│ [Cancel]  [Confirm and Migrate]        │
└─────────────────────────────────────────┘
```

---

## 12. RISKS AND LIMITATIONS

### 12.1 Risks

**Data Loss Risks (Reverse Projection Only):**
- Reverse projection omits epistemic status from legacy representation
- Reverse projection omits provenance from legacy representation
- Reverse projection omits relationships from legacy representation
- Custom modules beyond M01-M30 omitted from legacy representation
- **Important:** Original v3.0 data is never deleted, only omitted from legacy export

**Compatibility Risks:**
- Heuristic type mapping may be incorrect
- Unknown field handling may miss edge cases
- Schema evolution may break compatibility

**User Experience Risks:**
- Migration preview may be overwhelming
- Confirmation dialogs may be ignored
- Backup management may be neglected

### 12.2 Limitations

**Technical Limitations:**
- Cannot preserve all v3.0 features in v2.4.0 format (by design - v2.4.0 format is limited)
- Cannot automatically resolve semantic conflicts
- Cannot guarantee perfect round-trip conversion (asymmetric by design)
- Legacy export is a projection, not a reversible transformation

**Mandatory Preservation Rule:**
The inability of v2.4.0 to interpret a field must never imply permission to delete that field from the v3.0 source. Unsupported universal data must remain preserved in the v3.0 source of truth. A legacy export may omit such data from its visible representation only if:
- The omission is explicitly reported
- The original universal data remains intact
- The user is informed
- No destructive migration is performed

**Process Limitations:**
- Migration requires user attention
- Backup requires disk space
- Rollback requires manual intervention

---

## 13. TESTING REQUIREMENTS

### 13.1 Migration Tests

**Test Fixtures:**
- Minimal v2.4.0 state (only required fields)
- Typical v2.4.0 state (all common fields)
- Complex v2.4.0 state (all modules, all optional fields)
- Malformed v2.4.0 state (missing fields, invalid types)

**Test Cases:**
- Forward migration (v2.4.0 → v3.0)
- Reverse migration (v3.0 → v2.4.0)
- Round-trip (v2.4.0 → v3.0 → v2.4.0)
- Loss detection
- Conflict detection
- Preview generation

### 13.2 Compatibility Tests

**Test Scenarios:**
- Load v2.4.0 draft in v3.0 UI
- Save v3.0 project as v2.4.0 format
- Import v2.4.0 JSON into v3.0
- Export v3.0 as v2.4.0 JSON

---

## 14. IMPLEMENTATION PHASING

### Phase 1: Foundation (G0-G2)
- Define v3.0 data contracts
- Implement schema versioning
- Create migration framework

### Phase 2: Compatibility Layer (G5)
- Implement v2.4.0 parser
- Implement transformation rules
- Implement migration preview
- Implement backup system

### Phase 3: Validation (G5)
- Create test fixtures
- Implement migration tests
- Validate round-trip conversion
- Document edge cases

### Phase 4: Integration (G6-G9)
- Integrate with UI
- Add confirmation dialogs
- Add backup management
- Add rollback functionality

---

## END OF DOCUMENT
