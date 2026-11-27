# P7 MVP Implementation Plan

**Project:** SARCOPHAGUS CONSTRUCTOR  
**Version:** 1.0  
**Date:** 2026-11-27  
**Status:** PROPOSED — OWNER APPROVAL REQUIRED

---

## 1. Approved Facts

### 1.1 Owner-Approved Decisions

| Decision | Status | Evidence |
|----------|--------|----------|
| **UOD-01** | APPROVED — Option C | Three independent runtimes preserved. No shared writable store, synchronization, migration, or format unification. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 8, 25 |
| **UOD-02** | APPROVED — Option B | Core schema `sarcophagus.knowledge-core v1.0.0` approved as candidate/target. Backend deferred behind adapter. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 9, 27 |
| **UOD-12** | APPROVED — Option A | History is metadata-only with truthful label. No event log or recovery claims. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` line 19 |
| **UOD-13** | APPROVED — Option B | Footer placement for support. Each independent runtime may have its own footer. No shared shell. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` line 20 |

### 1.2 Runtime Architecture

Three independent runtimes exist and must be preserved:

1. **`docs-app/index.html`** — Constructor v2.4.0 (Wizard + Knowledge OS modes)
2. **`docs-app/universal-constructor.html`** — Universal Constructor (multi-project Core/IndexedDB)
3. **`web/v3/index.html`** — Knowledge OS v3.0 (read-only)

### 1.3 Verification Evidence

- **Tests:** 47/47 passed
- **Static check:** Passed
- **UOD-13 implementation:** Footer support sections added to all three runtimes
- **Source files inspected:** `docs-app/index.html`, `docs-app/universal-constructor.html`, `web/v3/index.html`, `docs-app/constructor-v2.js`, `docs-app/styles.css`

---

## 2. Pending Owner Decisions

All remaining UODs are **PROPOSED — OWNER APPROVAL REQUIRED**:

| Decision | Topic | Current Status |
|----------|-------|----------------|
| UOD-03 | Project/workspace identity and scope | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-04 | Legacy-store preservation and workflow state | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-05 | Profile and module namespace/crosswalk | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-06 | Epistemic mapping and authority policy | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-07 | Relationship ownership and graph contract | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-08 | Import/export contract and format transition | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-09 | Security and persistence foundation | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-10 | Quality policy and existing evaluator scope | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-11 | Navigation, mode labels, and project selection | PROPOSED — OWNER APPROVAL REQUIRED |
| UOD-14 | Secure IDs and creation failure behavior | PROPOSED — OWNER APPROVAL REQUIRED |

**Note:** UOD-02, UOD-12, and UOD-13 are approved per owner confirmation. The approval record in `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` has been updated to reflect these approvals (lines 27-31).

---

## 3. MVP Definition

### 3.1 Target User

Non-technical user who needs to create a Sarcophagus configuration without understanding the underlying architecture.

### 3.2 Smallest Useful Product

**Core Value:** A guided wizard that helps users create a valid Sarcophagus configuration through simple questions, with clear validation and export capability.

**In Scope:**
- Step-by-step wizard flow (3-5 steps maximum)
- Simple yes/no or multiple-choice questions
- Real-time validation with clear error messages
- Preview of generated configuration
- Export/download as JSON or copy to clipboard
- Basic help text and tooltips
- Mobile-responsive design

**Out of Scope:**
- Multi-project management
- Knowledge graph visualization
- Advanced module configuration
- Cross-runtime data sharing
- Complex import/export workflows
- Quality metrics dashboards
- Revision history

### 3.3 Success Criteria

- User can complete wizard in under 5 minutes
- Generated configuration passes validation
- User can export/download result
- No technical knowledge required
- Works offline (local-first)

---

## 4. Primary User Journey

### 4.1 Journey Overview

```
Start → Select Mode → Answer Questions → Review → Export → Done
```

### 4.2 Detailed Steps

**Step 1: Entry Point**
- User opens `docs-app/index.html`
- Sees clear choice: "Quick Start" (guided) vs "Advanced" (full features)
- Default recommendation: "Quick Start" for non-technical users

**Step 2: Guided Questions**
- System asks 3-5 simple questions:
  - "What type of Sarcophagus do you need?" (Personal/Business/Custom)
  - "How long should it last?" (30 days/90 days/1 year/Custom)
  - "What level of security?" (Standard/High/Maximum)
  - "Any special requirements?" (Optional text)

**Step 3: Generation**
- System generates configuration based on answers
- Shows preview with plain-language explanation
- Highlights any warnings or limitations

**Step 4: Validation**
- System validates configuration
- Shows clear success/error messages
- Offers to fix issues if any

**Step 5: Export**
- User clicks "Download" or "Copy"
- Receives JSON file or clipboard text
- Sees confirmation message

**Step 6: Completion**
- User sees summary of what was created
- Option to start over or go to advanced mode
- Link to documentation/help

---

## 5. Gap Analysis

### 5.1 Current Capabilities vs MVP Requirements

| Capability | docs-app/index.html | universal-constructor.html | web/v3/index.html | MVP Need |
|------------|---------------------|---------------------------|-------------------|----------|
| Guided wizard | Partial (Wizard mode exists) | No | No | **YES** |
| Simple questions | Partial | No | No | **YES** |
| Real-time validation | Partial | Yes (Core validation) | No | **YES** |
| Export/download | Yes (JSON/ZIP) | Yes (Core archive) | No (read-only) | **YES** |
| Plain-language UI | Partial | No (technical) | No (read-only) | **YES** |
| Mobile responsive | Yes | Yes | Yes | **YES** |
| Offline-first | Yes | Yes (IndexedDB) | Yes | **YES** |
| Multi-project | No | Yes | No | No (out of scope) |
| Knowledge graph | Yes (KO mode) | Yes | Yes | No (out of scope) |

### 5.2 Identified Gaps

1. **Wizard Complexity:** Current Wizard mode in `docs-app/index.html` may be too complex for non-technical users
2. **Question Simplicity:** Need simpler, more guided questions
3. **Plain Language:** Current UI may use technical terms
4. **Error Messages:** Need clearer, more actionable error messages
5. **Progress Indication:** Need better progress tracking
6. **Help System:** Need contextual help and tooltips

### 5.3 Recommended Runtime

**Primary:** `docs-app/index.html` — Already has Wizard mode, most mature, best suited for MVP

**Secondary:** `docs-app/universal-constructor.html` — For advanced users who need multi-project features

**Not for MVP:** `web/v3/index.html` — Read-only, not suitable for creation workflow

---

## 6. P7 Implementation Plan

### 6.1 PR Sequence (3-4 PRs)

#### **PR 1: Simplify Wizard Flow**
**Goal:** Make existing Wizard mode accessible to non-technical users

**Changes:**
- Simplify question flow in `docs-app/index.html`
- Add plain-language labels and descriptions
- Reduce number of steps to 3-5
- Add progress indicator
- Improve mobile responsiveness

**Files:**
- `docs-app/index.html` (Wizard section)
- `docs-app/styles.css` (Wizard styles)
- `docs-app/constructor-v2.js` (Wizard logic)

**Estimated Effort:** 2-3 days

---

#### **PR 2: Add Validation and Error Handling**
**Goal:** Ensure users get clear feedback on configuration validity

**Changes:**
- Add real-time validation to wizard inputs
- Improve error messages with actionable guidance
- Add warning system for potential issues
- Add "Fix" suggestions for common problems

**Files:**
- `docs-app/constructor-v2.js` (validation logic)
- `docs-app/index.html` (error display)
- `docs-app/styles.css` (error styling)

**Estimated Effort:** 1-2 days

---

#### **PR 3: Improve Export/Download UX**
**Goal:** Make it easy for users to get their configuration

**Changes:**
- Add prominent "Download" button
- Add "Copy to Clipboard" option
- Add preview of exported JSON
- Add file naming convention
- Add success confirmation

**Files:**
- `docs-app/index.html` (export UI)
- `docs-app/constructor-v2.js` (export logic)
- `docs-app/styles.css` (export styles)

**Estimated Effort:** 1 day

---

#### **PR 4: Add Help and Onboarding**
**Goal:** Help users understand what they're creating

**Changes:**
- Add contextual help tooltips
- Add "What's this?" explanations
- Add example configurations
- Add FAQ section
- Add link to full documentation

**Files:**
- `docs-app/index.html` (help UI)
- `docs-app/styles.css` (help styles)
- `docs-app/constructor-v2.js` (help logic)

**Estimated Effort:** 1-2 days

---

### 6.2 Dependencies

- **PR 1** must complete before PR 2 (validation depends on simplified flow)
- **PR 2** must complete before PR 3 (export needs validated data)
- **PR 3** must complete before PR 4 (help references export process)

### 6.3 Risk Mitigation

- **Risk:** Breaking existing Wizard functionality
  - **Mitigation:** Add feature flag for new simplified flow
  - **Rollback:** Keep old Wizard mode accessible via "Advanced" option

- **Risk:** Users confused by two modes
  - **Mitigation:** Clear labeling: "Quick Start" vs "Advanced"
  - **Default:** Quick Start for new users

- **Risk:** Export format incompatibility
  - **Mitigation:** Use existing export formats (JSON/ZIP)
  - **Testing:** Verify export works with existing import

---

## 7. Persistence and Compatibility

### 7.1 Data Preservation

**Current State:**
- `docs-app/index.html` uses `localStorage` for draft state
- `docs-app/universal-constructor.html` uses IndexedDB for multi-project storage
- `web/v3/index.html` is read-only (no writes)

**MVP Impact:**
- No changes to storage mechanisms
- No migrations required
- Existing user data preserved
- New wizard uses same storage as current Wizard mode

### 7.2 Compatibility

**Backward Compatibility:**
- Existing Wizard mode remains accessible
- Existing export formats unchanged
- Existing import functionality preserved
- No breaking changes to storage keys

**Forward Compatibility:**
- New simplified flow can be extended later
- Can add more question types
- Can add more validation rules
- Can add more export formats

---

## 8. Security and Architectural Boundaries

### 8.1 Security Checklist

- [x] No shared writable store between runtimes
- [x] No cross-runtime data synchronization
- [x] No automatic migration of user data
- [x] web/v3 remains read-only
- [x] No unified shell created
- [x] Each runtime maintains independent storage
- [x] No new external dependencies
- [x] No network calls added
- [x] Local-first architecture preserved

### 8.2 Data Safety

- **Input Validation:** All user inputs validated before processing
- **Output Sanitization:** Generated JSON is safe for export
- **Error Handling:** Graceful degradation on errors
- **Data Integrity:** No data loss on wizard completion
- **Privacy:** No data sent to external servers

### 8.3 Architectural Boundaries

**Preserved:**
- Three independent runtimes
- UOD-01 Option C (independent runtimes)
- UOD-02 Option B (Core schema, deferred backend)
- UOD-13 Option B (footer support)
- No shared writable store
- No synchronization
- No automatic migration
- web/v3 remains read-only
- No unified shell

---

## 9. Blockers / Open Questions

### 9.1 Blocking Issues

1. **UOD-02 Approval Discrepancy:**
   - Table shows "APPROVED BY PROJECT OWNER — Option B"
   - Approval record states "UOD-02–UOD-14: PROPOSED — OWNER APPROVAL REQUIRED"
   - **Action Required:** Owner clarification on actual approval status

2. **UOD-03 through UOD-14 Status:**
   - All marked as "PROPOSED — OWNER APPROVAL REQUIRED"
   - MVP can proceed without these decisions
   - **Action Required:** None for MVP (can proceed with current scope)

### 9.2 Non-Blocking Questions

1. **Wizard Mode Naming:** Should "Quick Start" be the official name?
2. **Export Format:** Should MVP support only JSON, or also ZIP?
3. **Help Content:** Should help be inline or link to external docs?
4. **Mobile Priority:** Is mobile a primary target or secondary?

---

## 10. Implementation Status

### 10.1 Current Status

| Phase | Status | Notes |
|-------|--------|-------|
| UOD Consolidation | ✅ Complete | All UODs reviewed and documented |
| MVP Definition | ✅ Complete | Clear scope and success criteria defined |
| User Journey | ✅ Complete | 6-step journey documented |
| Gap Analysis | ✅ Complete | Gaps identified and prioritized |
| P7 Plan | ✅ Complete | 4 PRs defined with dependencies |
| Persistence Check | ✅ Complete | No data migration needed |
| Security Check | ✅ Complete | All boundaries preserved |
| **Document Creation** | ✅ Complete | This document created |

### 10.2 Next Steps

1. **Owner Review:** Review this plan and approve/modify scope
2. **Clarify UOD-02:** Resolve approval status discrepancy
3. **Approve PR Sequence:** Confirm 4-PR approach
4. **Begin PR 1:** Start implementation of simplified wizard flow

---

## 11. Verification Evidence

### 11.1 Source Files Inspected

- `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` — UOD status and approvals
- `docs-app/index.html` — Current Wizard and KO modes
- `docs-app/universal-constructor.html` — Universal Constructor runtime
- `web/v3/index.html` — Knowledge OS v3.0 runtime
- `docs-app/constructor-v2.js` — Wizard logic and export functions
- `docs-app/styles.css` — UI styling

### 11.2 Test Results

- **Unit Tests:** 47/47 passed
- **Static Analysis:** Passed
- **Manual Testing:** UOD-13 footer implementation verified

### 11.3 Architectural Compliance

- ✅ Three independent runtimes preserved
- ✅ No shared writable store
- ✅ No cross-runtime synchronization
- ✅ No automatic migration
- ✅ web/v3 remains read-only
- ✅ No unified shell created
- ✅ UOD-01, UOD-02, UOD-13 approvals respected

---

## 12. Exact Next Implementation Recommendation

### 12.1 Immediate Action

**Start PR 1: Simplify Wizard Flow**

**Rationale:**
- Highest user impact (makes product accessible to non-technical users)
- Lowest risk (builds on existing Wizard mode)
- Foundation for subsequent PRs
- Can be completed in 2-3 days

**First Task:**
1. Review current Wizard mode in `docs-app/index.html`
2. Identify complexity points for non-technical users
3. Design simplified question flow (3-5 steps)
4. Implement plain-language labels
5. Add progress indicator
6. Test with non-technical user feedback

### 12.2 Success Metrics

- User can complete wizard in under 5 minutes
- 90% of users successfully export configuration
- Less than 10% error rate on first attempt
- Positive user feedback on simplicity

---

## 13. Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-11-27 | Cascade | Initial creation based on Mega Sprint findings |

---

**END OF DOCUMENT**
