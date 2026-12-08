# Phase 2 — Smart Input Field Classification & Design v1.0

**Document type:** READ-ONLY verification + design specification
**Status:** DESIGN ONLY — `PROPOSED — OWNER APPROVAL REQUIRED` for all UX decisions
**Authorization:** Phase 2 read-only verification + design document creation
**Baseline:** branch `master`, HEAD `d2feea95dc99a52e2bfd3b836298b6c70485e546`
**Scope:** Constructor runtime (`docs-app/index.html`, `docs-app/constructor-v2.js`, `docs-app/library-v2.js`) — Stages 0–4

---

## 1. Verified Implementation Facts

The following are confirmed from source, not proposals.

### 1.1 Field inventory by stage

**Stage 0 — Project type** (`renderStage0`, constructor-v2.js:987-1010)
- `type`: radio group A/B/C/D via `renderRadioOption`; values stored in `state.data.type`; drives module filtering on Stage 2.

**Stage 1 — Basic information** (`renderStage1`, :1012-1096)
- `name`: `<input type="text">`, required in practice (export guard at :1632), limit 300 chars.
- `version`: `<input type="text">`, optional, limit 80 chars.
- `date`: `<input type="text">` (free text, not `type="date"`), default today, limit 40 chars.
- `status`: radio group of 4 emoji values (✅/🟡/⚠️/🏁).
- `philosophy`: `<textarea rows="6">`, limit 30000, has `data-preset="philosophy"` (SMART_PRESETS).
- `purpose`: `<textarea rows="2">`, limit 30000, no presets.
- `architecture`: `<textarea rows="5">`, limit 50000, has `data-preset="architecture"`.

**Stage 2 — Modules** (`renderStage2`/`renderModuleBlock`, :1098-1189)
- 30 modules M01–M30 defined in `docs-app/library-v2.js`; each declares `type` applicability (A–D), `required` flag, `conditional_required_for`, and a `fields` array describing content areas.
- Required: M01, M02, M15. Conditional: M06 for types A/B/D.
- Per module: checkbox toggle (`module_${id}`) + single `<textarea id="input_${id}">` for content. Module content is **one free-form textarea per module** — the `fields` array is descriptive metadata, not separate inputs.

**Stage 3 — Optional blocks** (`renderStage3`/`renderYesNo`, :1192-1270)
- 5 yes/no selectors (`opt-currentStatus`, `opt-checklists`, `opt-risks`, `opt-changelog`, `opt-links`) rendered as clickable cards, not form controls.
- When `yes` selected: `<textarea id="opttext_${key}">` appears; empty content auto-fills from `OPTIONAL_TEMPLATES[key]` (:1246-1248, :1817-1822).

**Stage 4 — Finalize** (`renderStage4`, :1205-1233)
- `aiMemo`: radio `standard`/`custom`.
- `customAiMemo`: `<textarea rows="3">`, shown only when `aiMemo === 'custom'`, limit 20000.
- `criticalNotes`: `<textarea rows="3">`, limit 30000, has `data-preset="criticalNotes"`.

### 1.2 Existing Smart Input infrastructure (Phase 1, committed)

- `FIELD_META` (:424-543): per-field `label`, `placeholder`, `options[]`, `customAllowed`, `advanced`.
- `getFieldMeta(fieldId)` (:548-566): single resolver merging FIELD_META + HELP_TEXTS + FIELD_GUIDES + FIELD_EXAMPLES + SMART_PRESETS presence.
- `renderGuide`/`showHelp`/`showFieldExample`: render question, explanation, options list, hints, examples.
- **Verified limitation:** `FIELD_META.options` are rendered as *informational lists* inside guides/help — there is **no interactive option-picker UI** yet. Enum fields currently use bespoke radio groups, not FIELD_META-driven controls.
- `SMART_PRESETS` (:36-120): keys `philosophy`, `architecture`, `rules`, `criticalNotes`; rendered via preset modal (`insertPreset`, :2203+).

### 1.3 Storage contracts (verified)

- Draft: `sarcophagus_draft_v2` (localStorage) via `saveDraft`/`loadDraft`.
- `normalizeProjectData` (:841+) whitelists fields with size limits; `validateStage` enforces stage rules.
- No Smart Input Memory storage exists yet.

---

## 2. Input Type Classification

Per the Addendum, fields are classified by actual purpose — not forced into dropdowns.

| Class | Meaning |
|---|---|
| **ENUM** | Fixed predefined choice set; no free-form variant |
| **FREE** | Short free-text, single value |
| **LONG** | Long-form unrestricted text |
| **STRUCT** | Optional structured content (tables, lists, key-value) within a text area |
| **MEM** | Custom value with genuinely useful local reuse → Smart Input Memory candidate |

---

## 3. Per-Field Classification — Stage 0–4

### Stage 0

| Field | Current impl | Class | Smart Input beneficial? | Proposed interaction |
|---|---|---|---|---|
| `type` | Radio A–D | ENUM | No — fixed taxonomy drives module set; `customAllowed: false` already correct | Keep radio cards with descriptions (current). FIELD_META options already mirror them; future unification optional, not required. |

### Stage 1

| Field | Current impl | Class | Smart Input beneficial? | Proposed interaction |
|---|---|---|---|---|
| `name` | text input, required | FREE | **No memory** — project names are unique per sarcophagus; reuse across projects is not genuine | Keep free text + example hint (current). No dropdown, no memory. |
| `version` | text input | FREE | Weak — "v1.0" patterns recur but trivial | Keep free text. Optional future: memory candidate **rejected** — low value, adds clutter. |
| `date` | text input | FREE | No — temporal value, not reusable | Keep free text (consider `type="date"` later — separate UX decision). |
| `status` | radio 4 emoji | ENUM | No | Keep radio (current). |
| `philosophy` | textarea + presets | LONG | **No memory** — Addendum explicitly: philosophy/purpose must remain unrestricted original content; auto-save prohibited | Keep textarea + SMART_PRESETS picker (current). No "Other" memory. |
| `purpose` | textarea | LONG | No — same restriction | Keep textarea + guide/example (current). |
| `architecture` | textarea + presets | LONG/STRUCT | No memory for whole text; **partial candidate**: stack/technology names inside could reuse — but field is monolithic text, not structured inputs | Keep textarea + presets (current). Do not fragment into sub-inputs in Phase 2. |

### Stage 2 — Modules M01–M30

Module content fields (`input_M01`…`input_M30`) are monolithic textareas. Per-module classification by content nature (from `library-v2.js` `fields` metadata):

| Module group | Modules | Content nature | Class | Smart Input beneficial? |
|---|---|---|---|---|
| Prose/context | M01, M02, M05, M07, M10, M13, M15, M16+ | Descriptive text, rules, plans | LONG | No — project-specific prose |
| Structured tables | M03 (git baseline), M04 (RBAC), M06 (bug table), M08 (checklist), M09 (UI/UX vars), M11 (deploy), M12 (storage keys) | Tables, checklists, key-value lists | STRUCT | **No memory in Phase 2** — content is project-specific; structure is template-provided via guide/example |
| All module checkboxes | `module_Mxx` | yes/no toggle | ENUM | No |

**Conclusion for Stage 2:** no module content field qualifies for Smart Input Memory — values are inherently project-specific. Module checkboxes are ENUM. The existing guide + example + template mechanism already covers Smart Input's explanatory role.

### Stage 3

| Field | Current impl | Class | Smart Input beneficial? | Proposed interaction |
|---|---|---|---|---|
| `opt-*` ×5 | yes/no cards | ENUM | No | Keep cards (current). |
| `optionalText[key]` ×5 | conditional textarea + OPTIONAL_TEMPLATES | LONG/STRUCT | No — template auto-fill already provides structure; content project-specific | Keep textarea + template autofill (current). |

### Stage 4

| Field | Current impl | Class | Smart Input beneficial? | Proposed interaction |
|---|---|---|---|---|
| `aiMemo` | radio standard/custom | ENUM | No | Keep radio (current). |
| `customAiMemo` | conditional textarea | LONG | No | Keep textarea (current). |
| `criticalNotes` | textarea + presets | LONG | No memory — free-form warnings | Keep textarea + presets (current). |

---

## 4. Smart Input Memory — Applicability Verdict

**Verified finding:** In the current Constructor Stage 0–4 inventory, **no existing field is a strong Smart Input Memory candidate**. Every text field is either unique-per-project (name), temporal (date), or long-form unrestricted content (philosophy, purpose, architecture, all module bodies, optional texts, memos, notes) — all explicitly excluded by the Addendum's memory rules.

**Honest design position:** Smart Input Memory is a *capability for future enum-with-custom fields*, not a retrofit onto free-text areas. Genuine future candidates would be fields like:

- Technology/stack names (e.g., inside M02 architecture — if ever structured into sub-inputs).
- Link/domain values (e.g., `opt-links` content — repository URLs, hosting names).
- Role names, tag values, or category labels in future structured inputs.
- Any future ENUM field where `customAllowed: true` and "Other" produces a reusable categorical value.

**Recommendation:** implement Smart Input Memory infrastructure (Section 5) as a *generic mechanism keyed by stable field ID*, and activate it only for fields meeting the MEM classification. Do not attach it to any current Stage 0–4 field without a separate owner decision.

---

## 5. Smart Input Memory — Proposed Data Model (PROPOSED — OWNER APPROVAL REQUIRED)

Per Addendum §1 — proposed design, not an approved schema:

```json
{
  "version": 1,
  "fields": {
    "stable.field.identifier": {
      "userValues": [
        {
          "id": "uuid",
          "value": "Custom value",
          "createdAt": "ISO-8601 timestamp"
        }
      ]
    }
  }
}
```

**Proposed storage key:** `sarcophagus_smart_input_memory_v1` (localStorage, Constructor runtime only). This is a *new* key — does not modify `sarcophagus_draft_v2` or any existing contract.

**Requirements (from Addendum, adopted):**

- Stable field identifiers (FIELD_META `fieldId` keys).
- Context-specific values (field ID encodes context; per-field lists).
- Duplicate prevention (normalized comparison: trim + case-fold).
- Individual deletion (per-value delete control).
- Empty-value rejection (blank/whitespace-only never persisted).
- Safe handling of malformed/unavailable storage (try/catch, quota errors → degrade silently, input still works).
- Reasonable storage limits (proposed: max ~100 values per field, ~200KB total; oldest-first eviction or hard cap — decision deferred).
- No silent promotion to system options.
- No deletion/modification of existing domain objects — removing a suggestion never touches `state.data` content already written into a project.

**Memory behavior rules (from Addendum §3, adopted):**

- Only confirmed values entered through an explicit "Other"/custom workflow are eligible.
- Never auto-save: keystrokes, incomplete input, existing project content, arbitrary long-form text, system-provided options.
- Removing a saved suggestion never removes a value already used in a project.

---

## 6. Proposed Interaction Model (PROPOSED — OWNER APPROVAL REQUIRED)

For future MEM-classified fields:

1. Field renders Smart Input control: question label + predefined options + "Other…" affordance.
2. "Other" reveals free input; on confirm (blur/Enter/explicit button), value is validated (non-empty, length cap) and persisted to Smart Input Memory.
3. On subsequent renders, saved user values appear in a visually distinct "Your previous values" group below system options, each with a delete (×) control.
4. Selecting a saved value populates the field identically to a system option.
5. Persistence failure shows no error blocking input; optionally a subtle non-blocking notice.

For all current Stage 0–4 fields: **no UI change proposed** — existing radio groups, textareas, preset buttons, and guides already satisfy the Smart Input explanatory requirements (question, explanation, examples, hints).

---

## 7. Design Quality Guardrails

- No unnecessary dropdowns: ENUM fields keep purpose-built radio/card controls.
- No repetitive controls: Smart Input Memory UI appears only on MEM-classified fields.
- Free-text fields (philosophy, purpose, module bodies) remain unrestricted — no length-truncating suggestions, no auto-complete interference.
- Verified facts (Section 1) are separated from proposals (Sections 4–6); nothing in Sections 4–6 is implemented or approved.

---

## 8. Master Standard Governance Check

Master Standard `docs/SARCO­PHAGUS_KNOWLEDGE_MASTER_STANDARD_v1.0.md` verified: all 12 governance sections present (Vision, Architectural Facts, Unified Architecture, UX Principles, Smart Input Memory Requirements, Unified Design System, Roadmap, Owner Decisions, Pending Owner Decisions, Implementation Status, Verification Evidence, Blockers/Risks).

**Contradictions/errors found:** none blocking. One refinement note for owner awareness: Master Standard §5.3 proposed "associate custom values with input field and relevant context" — this document sharpens that to the Addendum's `{version, fields{fieldId:{userValues[]}}}` structure. No modification made to the Master Standard; any update requires explicit owner approval.

---

## 9. Open Questions for Owner

1. Confirm Smart Input Memory remains **dormant** until a genuine MEM-classified field is introduced (recommended) — or name a current field to activate it on.
2. Approve/reject proposed storage key `sarcophagus_smart_input_memory_v1` and per-field/total limits.
3. Decide whether `date` should become `type="date"` (separate minor UX decision).
4. Decide whether module `fields` metadata should ever drive structured sub-inputs (would create real MEM candidates like stack names) — deferred, not proposed now.

---

## 10. Scope Confirmation

- No application code, JS, CSS, HTML, schemas, contracts, or data modified.
- No git mutations: no add/reset/restore/checkout/stash/commit/push.
- Universal Constructor staged files (`A` status) untouched and preserved.
- HEAD unchanged: `d2feea95dc99a52e2bfd3b836298b6c70485e546`.
- Only artifact created: this design document.

**STOPPED — awaiting explicit owner approval.**
