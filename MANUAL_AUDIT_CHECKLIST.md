# Manual Audit Checklist — Canonical Runtime Acceptance

**Project:** Sarcophagus Constructor  
**Canonical Runtime:** `docs-app/index.html`  
**Audit Date:** _____________  
**Auditor:** _____________

## Pre-Audit Setup

- [ ] **Step 1:** Open `docs-app/index.html` (or run local server with `npm start`)

## Wizard Flow Testing

- [ ] **Step 2 (Wizard):** Complete a full project setup using Quick Start. Verify validation blocks empty fields.
  - Select project type (A/B/C/D)
  - Fill required fields (name, version, date, status)
  - Attempt to proceed with empty required fields - verify validation blocks
  - Complete all wizard steps successfully

## Smart Presets Testing (PR 6)

- [ ] **Step 3 (Presets):** Click "📚 Выбрать из базы" for Philosophy/Architecture. Verify the modal opens and text inserts correctly.
  - Navigate to Step 2 (Basic Information)
  - Click preset button next to Philosophy field
  - Verify modal opens with categorized presets
  - Select a preset and verify text inserts into field
  - Repeat for Architecture field
  - Verify preset content is properly escaped (no HTML execution)

## Knowledge OS Testing

- [ ] **Step 4 (Knowledge OS):** Switch to Knowledge OS. Add a FACT and an evidence record.
  - Click "Knowledge OS" mode button
  - Navigate to Knowledge page
  - Add a FACT knowledge entry
  - Navigate to Evidence page
  - Add an evidence record with claim, type, source, and result
  - Verify entries appear in the UI

## Security Testing (PR 5)

- [ ] **Step 5 (XSS Check):** Name a project `<script>alert(1)</script>`. Verify no alert pops up in the graph.
  - In Knowledge OS, set project name to `<script>alert(1)</script>`
  - Navigate to Graph page
  - Verify the project name appears as text (not executed)
  - Verify no alert dialog appears
  - Check browser console for any script execution errors

## Export Testing

- [ ] **Step 6 (Export):** Export the SHORT and FULL sarcophagus. Verify filenames contain the project name and the date.
  - Complete wizard and generate sarcophagus
  - Click "Download SHORT" button
  - Verify filename format: `SHORT_[project-name]_[version]_[date].md`
  - Click "Download FULL" button
  - Verify filename format: `FULL_[project-name]_[version]_[date].md`
  - Verify file contents are properly formatted Markdown

## Import Validation Testing (PR 5)

- [ ] **Step 7 (Import):** Try to import a corrupted JSON file. Verify it fails gracefully and does not wipe current data.
  - Create a corrupted JSON file (invalid syntax or missing required fields)
  - Click "Import JSON" button
  - Select the corrupted file
  - Verify error message appears
  - Verify current project data remains unchanged
  - Verify no data loss occurs

## Post-Audit Verification

- [ ] **Step 8:** Run `npm test` and verify all 47 tests pass
- [ ] **Step 9:** Run `npm run check` and verify static analysis passes
- [ ] **Step 10:** Document any issues found during manual testing

## Notes

**Issues Found:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

**Recommendations:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

**Sign-off:**
- [ ] All critical paths tested
- [ ] Security fixes verified
- [ ] Smart Presets functionality confirmed
- [ ] Ready for production release

**Auditor Signature:** _________________________  **Date:** _____________
