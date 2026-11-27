# P7 PR 1 Implementation Specification

**Project:** SARCOPHAGUS CONSTRUCTOR  
**Version:** 1.1  
**Date:** 2026-11-27  
**Status:** PR 1 DIRECTION APPROVED — IMPLEMENTATION NOT YET AUTHORIZED  
**PR:** PR 1 — Simplify Wizard Flow

---

## 1. Approved Facts

### 1.1 Owner-Approved Decisions

| Decision | Status | Evidence |
|----------|--------|----------|
| **PR 1 Direction** | APPROVED BY PROJECT OWNER | Simplify existing Wizard for non-technical users. Provisional label «Быстрый старт» / Quick Start. Preserve all existing functionality, user data, and storage compatibility. Keep three runtimes independent. |
| **UOD-01** | APPROVED — Option C | Three independent runtimes preserved. No shared writable store, synchronization, migration, or format unification. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 8, 25 |
| **UOD-02** | APPROVED — Option B | Core schema `sarcophagus.knowledge-core v1.0.0` approved as candidate/target. Backend deferred behind adapter. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 9, 27 |
| **UOD-12** | APPROVED — Option A | History is metadata-only with truthful label. No event log or recovery claims. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 19, 29 |
| **UOD-13** | APPROVED — Option B | Footer placement for support. Each independent runtime may have its own footer. No shared shell. `docs/UNIFIED_OWNER_DECISION_REGISTER_v1.0.md` lines 20, 31 |

### 1.2 Primary MVP Runtime

**Exact Path:** `docs-app/index.html`  
**Associated Files:**
- `docs-app/constructor-v2.js` — Wizard logic, state management, export functions
- `docs-app/styles.css` — UI styling
- `docs-app/index.html` — HTML structure and wizard container

**Current Implementation:**
- Wizard mode with 5 stages (0-4)
- Stage 0: Project type selection
- Stage 1: Required core fields (name, version, date, status, philosophy, purpose, architecture)
- Stage 2: Module selection for project type
- Stage 3: Optional blocks
- Stage 4: Finalization and generation

**Storage Mechanism:** `localStorage` with `DRAFT_KEY`  
**Export Mechanism:** JSON download, Markdown download, clipboard copy  
**Current Features:** Progress indicator, back/next navigation, draft saving, validation

---

## 2. Pending Owner Decisions

**None** — UOD-11 does not block PR 1 per owner instruction. The label «Быстрый старт» / Quick Start may be used as a provisional user-facing label within the existing Wizard. It must not be presented as a new independent runtime, approved architecture mode, or Advanced/Universal runtime reclassification.

**Note:** UOD-03 through UOD-10 and UOD-14 do not block PR 1. They can be addressed in later PRs or deferred.

---

## 3. PR 1 Scope

### 3.1 Objective

Simplify the existing Wizard mode in `docs-app/index.html` to make it accessible to non-technical users while preserving all existing functionality.

### 3.2 In Scope

**Minimum Working Quick Start Experience:**
- Simplify initial Wizard screen with clear purpose explanation
- Clarify step names in plain language
- Reduce technical terminology in labels and descriptions
- Improve progress communication (step X of Y)
- Make primary actions obvious (Back / Continue)
- Improve readability and spacing
- Add "Быстрый старт" / Quick Start as provisional entry point label

**Potential Improvements (if strictly necessary):**
- Simplify question flow to 3-5 steps maximum
- Add contextual help tooltips for complex fields
- Enhance error messages with actionable guidance
- Improve mobile responsiveness

### 3.3 Out of Scope

- Multi-project management
- Knowledge graph visualization
- Advanced module configuration
- Cross-runtime data sharing
- Complex import/export workflows
- Quality metrics dashboards
- Revision history
- Changes to other runtimes (`universal-constructor.html`, `web/v3/index.html`)
- Changes to storage format or keys
- New dependencies
- Backend integration
- Complete redesign of Wizard
- Removal of advanced functionality
- Broad CSS refactoring

---

## 4. User Experience

### 4.1 Entry Point

**Current:** User opens `docs-app/index.html` and sees mode selection (Normal/Diagnost/Knowledge OS)

**PR 1 Change:** Add clear "Быстрый старт" / Quick Start as provisional entry point label

**Proposed UI:**
```
┌─────────────────────────────────────┐
│  SARCOPHAGUS CONSTRUCTOR            │
│                                     │
│  Choose your experience:            │
│                                     │
│  [Быстрый старт]  [Advanced]        │
│  Guided wizard for beginners        │
│                                     │
│  [Knowledge OS]  [Diagnost]         │
│  For experienced users              │
└─────────────────────────────────────┘
```

### 4.2 Simplified Question Flow

**Current:** 5 stages with technical fields

**PR 1 Change:** Clarify step names and reduce technical terminology

**Proposed Flow (minimum changes):**

**Step 0: Project Type**
- Current: "Этап 0. Выбор типа проекта"
- Proposed: "Шаг 1: Выберите тип проекта"
- Add plain-language descriptions for each type

**Step 1: Required Core**
- Current: "Этап 1. Обязательное ядро"
- Proposed: "Шаг 2: Основная информация"
- Simplify field labels:
  - "Название" → "Название проекта"
  - "Версия" → "Версия (необязательно)"
  - "Дата" → "Дата создания"
  - "Статус" → "Текущий статус"
  - "Философия" → "Основная идея"
  - "Назначение" → "Для чего нужен?"
  - "Архитектура" → "Как это работает?"

**Step 2: Modules**
- Current: "Этап 2. Модули для типа {type}"
- Proposed: "Шаг 3: Дополнительные функции"
- Simplify module descriptions

**Step 3: Optional Blocks**
- Current: "Этап 3. Опциональные блоки"
- Proposed: "Шаг 4: Дополнительные опции"

**Step 4: Finalization**
- Current: "Этап 4. Финализация"
- Proposed: "Шаг 5: Готово!"
- Clear completion message

### 4.3 Progress Indication

**Current:** Progress bar with stage indicator

**PR 1 Change:** Enhanced progress with step names

**Proposed UI:**
```
Прогресс: ████████░░ 80%
Шаг 4 из 5: Дополнительные опции
```

### 4.4 Navigation

**Current:** Back/Next buttons, disabled states

**PR 1 Change:** Clear navigation with step context

**Proposed UI:**
- "← Назад" button (disabled on first step)
- "Далее →" button (changes to "Создать" on last step)
- "Пропустить" option for optional fields
- "Сохранить и выйти" option

### 4.5 Error Messages

**Current:** Basic validation errors

**PR 1 Change:** Actionable error messages with suggestions

**Examples:**
- ❌ "Укажи название (1.1)" → ✅ "Пожалуйста, введите название проекта (например, 'Мой цифровой сейф')"
- ❌ "Выбери статус (1.4)" → ✅ "Пожалуйста, выберите текущий статус проекта"
- ❌ "Заполни философию (1.5)" → ✅ "Пожалуйста, опишите основную идею проекта"

### 4.6 Help System

**PR 1 Addition:** Contextual help tooltips

**Examples:**
- "?" icon next to "Security Level" → "Higher security means stronger encryption but may be slower"
- "?" icon next to "Duration" → "How long your Sarcophagus will be active"
- "?" icon next to "Purpose" → "What you want to protect or organize"

---

## 5. Technical Boundaries

### 5.1 Files to Modify

**Primary:**
- `docs-app/index.html` — HTML structure, wizard container, mode selection
- `docs-app/constructor-v2.js` — Wizard logic, state management, validation
- `docs-app/styles.css` — UI styling, responsive design

**Secondary (if needed):**
- `docs-app/library-v2.js` — Module library (only if simplifying module selection)

### 5.2 Files NOT to Modify

- `docs-app/universal-constructor.html` — Different runtime
- `docs-app/universal-constructor.js` — Different runtime
- `docs-app/universal-constructor.css` — Different runtime
- `web/v3/index.html` — Read-only runtime
- `web/v3/` — All files in this directory
- Any test files
- Any configuration files
- Any storage-related files

### 5.3 Storage Preservation

**Current:** `localStorage` with `DRAFT_KEY`

**PR 1 Requirement:**
- Preserve existing `DRAFT_KEY` format
- Preserve existing data structure
- Do not change storage keys
- Do not migrate existing user data
- New wizard mode uses same storage as current Wizard mode

### 5.4 Export Preservation

**Current:** JSON download, Markdown download, clipboard copy

**PR 1 Requirement:**
- Preserve all existing export functions
- Preserve export formats
- Preserve file naming conventions
- Add new export options only if needed for simplified flow

### 5.5 Feature Preservation

**Current Features to Preserve:**
- Draft saving and restoration
- Progress tracking
- Back/Next navigation
- Validation
- Export functionality
- Import functionality
- Mode switching (Normal/Diagnost/Knowledge OS)
- All existing wizard stages (accessible via "Advanced" mode)

**PR 1 Approach:**
- Add "Быстрый старт" / Quick Start as provisional entry point label
- Keep existing Wizard mode accessible via "Advanced"
- Do not remove or modify existing stages
- New simplified flow can coexist with existing flow

### 5.6 File-Level Implementation Plan

| File | Purpose | Expected Change | Risk | Classification |
|------|---------|-----------------|------|----------------|
| `docs-app/index.html` | HTML structure, wizard container, mode selection | Add "Быстрый старт" button, update mode labels, add help text | Low | REQUIRED |
| `docs-app/constructor-v2.js` | Wizard logic, state management, validation | Update step names, simplify labels, improve error messages, add Quick Start mode detection | Medium | REQUIRED |
| `docs-app/styles.css` | UI styling | Add Quick Start styles, improve spacing, enhance progress indicator, mobile responsive adjustments | Low | REQUIRED |
| `docs-app/library-v2.js` | Module library | Simplify module descriptions if needed | Low | OPTIONAL |
| `index.html` | Root landing page | Update link text if needed | Low | OPTIONAL |
| `docs-app/knowledge-os.js` | Knowledge OS logic | No changes needed | None | NOT IN SCOPE |
| `docs-app/knowledge-os.css` | Knowledge OS styles | No changes needed | None | NOT IN SCOPE |
| `docs-app/universal-constructor.*` | Universal Constructor runtime | No changes needed | None | NOT IN SCOPE |
| `web/v3/*` | Knowledge OS v3 runtime | No changes needed | None | NOT IN SCOPE |
| `tests/*` | Test files | No changes needed | None | NOT IN SCOPE |
| `scripts/*` | Build/serve scripts | No changes needed | None | NOT IN SCOPE |

### 5.7 Dependencies

**Current:** No external dependencies (vanilla HTML/CSS/JS)

**PR 1 Requirement:**
- No new dependencies
- No build tools
- No frameworks
- Pure HTML/CSS/JS only

### 5.8 Browser Compatibility

**Current:** Modern browsers (ES6+)

**PR 1 Requirement:**
- Maintain current browser compatibility
- No new browser APIs without fallback
- Graceful degradation for older browsers

---

## 6. Acceptance Criteria

### 6.1 Functional Criteria

- [ ] User can understand the purpose of the Wizard from the initial screen
- [ ] User can identify the next action at every step
- [ ] Step labels use understandable language (plain Russian)
- [ ] Back and Continue navigation work correctly
- [ ] Existing draft persistence continues working
- [ ] Existing exports continue working (JSON, Markdown, clipboard)
- [ ] Existing validation is not weakened
- [ ] Existing advanced functionality remains accessible via "Advanced" mode
- [ ] "Быстрый старт" / Quick Start label is visible as provisional entry point
- [ ] No other runtime is affected
- [ ] All existing features still work

### 6.2 UX Criteria

- [ ] Non-technical user can understand what they're creating
- [ ] User can complete wizard without assistance
- [ ] Wizard completes in under 5 minutes
- [ ] Mobile responsive design works on small screens
- [ ] Clear visual hierarchy and spacing
- [ ] Consistent button styles and placement
- [ ] Loading states for async operations
- [ ] Success/error feedback for all actions

### 6.3 Technical Criteria

- [ ] No console errors or warnings
- [ ] No broken links or missing assets
- [ ] Storage format unchanged
- [ ] Export format unchanged
- [ ] Performance not degraded
- [ ] Code follows existing style conventions
- [ ] No new dependencies added

### 6.4 Regression Criteria

- [ ] Existing Wizard mode still works
- [ ] Knowledge OS mode still works
- [ ] Diagnost mode still works
- [ ] Import/export still works
- [ ] Draft saving/restoration still works
- [ ] All existing tests pass (47/47)
- [ ] Static analysis passes

---

## 7. Verification Plan

### 7.1 Automated Tests

**Existing Tests:**
- Run all existing tests (47/47 should pass)
- Verify no regressions in existing functionality
- Run `node scripts/check.mjs` for static analysis

**New Tests (if applicable):**
- Test "Быстрый старт" entry point visibility
- Test step name updates
- Test label simplification
- Test error message improvements
- Test export functionality unchanged

### 7.2 Manual Browser Checks

**Desktop:**
- [ ] Open `docs-app/index.html` in Chrome
- [ ] Verify "Быстрый старт" option is visible
- [ ] Verify step names are in plain Russian
- [ ] Verify field labels are simplified
- [ ] Complete wizard with test data
- [ ] Verify export works (JSON, Markdown, clipboard)
- [ ] Verify draft saving works
- [ ] Verify "Advanced" mode still works
- [ ] Check browser console for errors

**Mobile:**
- [ ] Open `docs-app/index.html` on mobile device or emulator
- [ ] Verify responsive design
- [ ] Complete wizard on mobile
- [ ] Verify touch interactions work
- [ ] Check for horizontal scrolling issues

**Cross-Browser:**
- [ ] Test in Firefox
- [ ] Test in Safari (if available)
- [ ] Test in Edge

### 7.3 Storage Compatibility Checks

- [ ] Verify existing drafts are preserved
- [ ] Verify draft format unchanged
- [ ] Verify storage keys unchanged
- [ ] Verify no data migration occurs
- [ ] Verify export/import still works with existing files

### 7.4 User Testing

**Non-Technical User Test:**
- Recruit 3-5 non-technical users
- Ask them to create a Sarcophagus using "Быстрый старт"
- Observe without assistance
- Measure completion time
- Collect feedback on clarity
- Identify pain points

**Success Metrics:**
- 90% completion rate
- Average completion time < 5 minutes
- Positive feedback on simplicity
- No critical usability issues

---

## 8. Rollback Plan

### 8.1 Rollback Strategy

**Approach:** Git revert of PR 1 changes only

**Implementation:**
- PR 1 changes are isolated to `docs-app/index.html`, `docs-app/constructor-v2.js`, and `docs-app/styles.css`
- If issues arise, revert only these files to previous state
- No data loss on rollback
- Other runtimes unaffected

### 8.2 Rollback Steps

1. **Immediate:** Users can switch to "Advanced" mode (existing functionality preserved)
2. **Short-term:** Revert specific files using Git:
   ```bash
   git checkout HEAD~1 -- docs-app/index.html docs-app/constructor-v2.js docs-app/styles.css
   ```
3. **Long-term:** If needed, revert entire PR commit:
   ```bash
   git revert <PR1_COMMIT_HASH>
   ```

### 8.3 Data Safety

**Guarantees:**
- No user data loss
- No storage format changes
- No migration required
- Existing drafts preserved
- Export formats unchanged
- Other runtimes unaffected
- No unrelated working-tree changes affected

### 8.4 Rollback Verification

- [ ] Verify existing Wizard mode still works
- [ ] Verify all user data preserved
- [ ] Verify export/import still works
- [ ] Verify no console errors
- [ ] Verify other runtimes unaffected
- [ ] Verify no unrelated files changed

---

## 9. Implementation Notes

### 9.1 Code Structure

**Current:**
```javascript
// constructor-v2.js
const state = {
    currentStage: 0,
    totalStages: 5,
    data: { ... }
};

function renderStage(stage) {
    switch (stage) {
        case 0: renderStage0(wizard); break;
        case 1: renderStage1(wizard); break;
        // ... stages 2-4
    }
}
```

**PR 1 Approach (minimum changes):**
```javascript
// Update step names in renderStage functions
function renderStage0(container) {
    container.innerHTML = `
        <h2>Шаг 1: Выберите тип проекта</h2>
        // ... existing content with simplified labels
    `;
}

function renderStage1(container) {
    container.innerHTML = `
        <h2>Шаг 2: Основная информация</h2>
        // ... existing content with simplified labels
    `;
}

// Update progress indicator
function updateProgress() {
    const percent = (state.currentStage / (state.totalStages - 1)) * 100;
    document.getElementById('progress').style.width = percent + '%';
    document.getElementById('stageIndicator').textContent = `Шаг ${state.currentStage + 1} из ${state.totalStages}: ${getStepName(state.currentStage)}`;
}

// Add step name mapping
function getStepName(stage) {
    const names = [
        'Выберите тип проекта',
        'Основная информация',
        'Дополнительные функции',
        'Дополнительные опции',
        'Готово!'
    ];
    return names[stage] || 'Неизвестный шаг';
}
```

### 9.2 UI Components

**New Components Needed:**
- "Быстрый старт" button in mode selection
- Simplified step name labels
- Improved error message styling
- Enhanced progress indicator with step names

**Existing Components to Reuse:**
- Button styles
- Input styles
- Card layouts
- Modal dialogs
- Toast notifications
- Progress bar

### 9.3 CSS Considerations

**New Styles Needed:**
- "Быстрый старт" button styles
- Simplified step name styles
- Improved error message styles
- Enhanced progress indicator styles
- Mobile responsive adjustments for new labels

**Existing Styles to Preserve:**
- All current wizard styles
- All current mode styles
- All current component styles

---

## 10. Dependencies and Blockers

### 10.1 Dependencies

**Internal:**
- None (all changes within `docs-app/`)

**External:**
- None (no new dependencies)

### 10.2 Blockers

**Current Blockers:** None

**Potential Blockers:**
- None — UOD-11 does not block PR 1 per owner instruction
- User testing may reveal UX issues requiring iteration

---

## 11. Post-Implementation

### 11.1 Documentation Updates

**Files to Update:**
- `docs/P7_MVP_IMPLEMENTATION_PLAN.md` — Update status to reflect PR 1 completion
- `docs/P7_PR1_IMPLEMENTATION_SPEC.md` — Mark as complete
- Add user guide for "Быстрый старт" mode if needed
- Update README if exists

### 11.2 Monitoring

**Metrics to Track:**
- "Быстрый старт" usage rate
- Completion rate
- Average completion time
- Error rate
- User feedback

### 11.3 Next Steps

**After PR 1:**
- PR 2: Validation and Error Handling
- PR 3: Export and Download UX
- PR 4: Help and Onboarding

---

## 12. Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-11-27 | Cascade | Initial creation based on P7 MVP Implementation Plan |
| 1.1 | 2026-11-27 | Cascade | Updated to reflect PR 1 direction approval, verified runtime, resolved UOD-02 discrepancy, added file-level implementation plan, refined scope to minimum working Quick Start experience |

---

**END OF DOCUMENT**
