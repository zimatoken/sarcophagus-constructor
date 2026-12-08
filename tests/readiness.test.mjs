import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const libSrc = readFileSync(join(root, 'docs-app/library-v2.js'), 'utf8');
const readinessSrc = readFileSync(join(root, 'docs-app/readiness.js'), 'utf8');
const wizardSrc = readFileSync(join(root, 'docs-app/constructor-v2.js'), 'utf8');

// OPTIONAL_TEMPLATES — чистый литерал объекта в constructor-v2.js (без DOM-зависимостей).
const optMatch = wizardSrc.match(/const OPTIONAL_TEMPLATES = \{[\s\S]*?\n\};/);
assert.ok(optMatch, 'OPTIONAL_TEMPLATES literal not found in constructor-v2.js');

function loadReadiness() {
    const sandbox = {};
    const code =
        libSrc + '\n' +
        readinessSrc + '\n' +
        optMatch[0] + '\n' +
        'globalThis.__api = { computeReadiness, MODULE_LIBRARY, OPTIONAL_TEMPLATES, WIZARD_FIELD_RULES: SarcophagusReadiness.WIZARD_FIELD_RULES };';
    vm.runInNewContext(code, sandbox);
    return sandbox.__api;
}

const api = loadReadiness();
const { computeReadiness, MODULE_LIBRARY, OPTIONAL_TEMPLATES, WIZARD_FIELD_RULES } = api;

function baseData(overrides = {}) {
    return {
        type: 'A',
        name: 'Test Project',
        version: '',
        date: '2026-12-06',
        status: '✅',
        philosophy: 'Принцип один',
        purpose: 'Назначение',
        architecture: '',
        typeSpecific: {},
        optional: {},
        optionalText: {},
        aiMemo: 'standard',
        customAiMemo: '',
        criticalNotes: '',
        ...overrides
    };
}

function comp(result, id) {
    return result.components.find(c => c.id === id);
}

// ---------- Базовые контракты ----------

test('computeReadiness exists and returns contract shape', () => {
    const r = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 0);
    for (const key of ['percent', 'completedCount', 'totalCount', 'completedWeight', 'totalWeight', 'components', 'requiredIncomplete', 'optionalActiveIncomplete', 'remarks', 'blockers']) {
        assert.ok(key in r, `missing key: ${key}`);
    }
    assert.ok(Number.isInteger(r.percent));
    assert.ok(r.percent >= 0 && r.percent <= 100);
});

test('empty project: type null → C1 NOT_STARTED, blocker, no module components', () => {
    const r = computeReadiness(baseData({ type: null, name: '', status: null, philosophy: '', purpose: '' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 0);
    assert.equal(comp(r, 'C1').status, 'NOT_STARTED');
    assert.ok(r.blockers.length > 0);
    assert.ok(!r.components.some(c => c.id.startsWith('M-')), 'modules must be excluded when type is null');
    assert.ok(r.percent < 100);
});

test('deterministic: same input → identical output', () => {
    const d = baseData();
    const a = computeReadiness(d, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    const b = computeReadiness(d, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.deepEqual(a, b);
});

test('malformed data does not throw', () => {
    for (const bad of [null, undefined, 42, 'x', { typeSpecific: 'nope', optional: 7, name: 123 }]) {
        const r = computeReadiness(bad, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 0);
        assert.ok(Number.isInteger(r.percent));
    }
});

// ---------- C1–C8 статусы ----------

test('core fields filled → C1–C5 COMPLETED, C6/C7 NOT_STARTED, C8 COMPLETED+remark', () => {
    const r = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    for (const id of ['C1', 'C2', 'C3', 'C4', 'C5']) assert.equal(comp(r, id).status, 'COMPLETED', id);
    assert.equal(comp(r, 'C6').status, 'NOT_STARTED');
    assert.equal(comp(r, 'C7').status, 'NOT_STARTED');
    assert.equal(comp(r, 'C8').status, 'COMPLETED');
    assert.ok(r.remarks.some(m => m.includes('стандартная')));
});

test('invalid enum values → IN_PROGRESS with invalid-value', () => {
    const r = computeReadiness(baseData({ type: 'X', status: 'Z' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(r, 'C1').status, 'IN_PROGRESS');
    assert.ok(comp(r, 'C1').reasons.includes('invalid-value'));
    assert.equal(comp(r, 'C3').status, 'IN_PROGRESS');
});

// ---------- WIZARD_FIELD_RULES parity ----------

test('WIZARD_FIELD_RULES mirrors validateStage limits', () => {
    assert.equal(WIZARD_FIELD_RULES.name.max, 300);
    assert.equal(WIZARD_FIELD_RULES.name.required, true);
    assert.equal(WIZARD_FIELD_RULES.philosophy.max, 30000);
    assert.equal(WIZARD_FIELD_RULES.purpose.max, 30000);
    assert.equal(WIZARD_FIELD_RULES.version.max, 80);
    assert.equal(WIZARD_FIELD_RULES.architecture.max, 50000);
    assert.deepEqual([...WIZARD_FIELD_RULES.type.enum], ['A', 'B', 'C', 'D']);
    assert.deepEqual([...WIZARD_FIELD_RULES.status.enum], ['✅', '🟡', '⚠️', '🏁']);
});

test('boundary: name 300 ok / 301 → IN_PROGRESS', () => {
    const ok = computeReadiness(baseData({ name: 'x'.repeat(300) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(ok, 'C2').status, 'COMPLETED');
    const bad = computeReadiness(baseData({ name: 'x'.repeat(301) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(bad, 'C2').status, 'IN_PROGRESS');
    assert.ok(comp(bad, 'C2').reasons.includes('exceeds-max-length'));
});

test('boundary: version 80 ok / 81 → IN_PROGRESS; philosophy 30000/30001', () => {
    const v80 = computeReadiness(baseData({ version: 'x'.repeat(80) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(v80, 'C7').status, 'COMPLETED');
    const v81 = computeReadiness(baseData({ version: 'x'.repeat(81) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(v81, 'C7').status, 'IN_PROGRESS');
    const pOk = computeReadiness(baseData({ philosophy: 'x'.repeat(30000) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(pOk, 'C4').status, 'COMPLETED');
    const pBad = computeReadiness(baseData({ philosophy: 'x'.repeat(30001) }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 1);
    assert.equal(comp(pBad, 'C4').status, 'IN_PROGRESS');
});

test('100% impossible when applicable validation fails', () => {
    const d = baseData({ name: 'x'.repeat(301), architecture: 'a'.repeat(50001) });
    // Заполняем все required-модули и optional-блоки валидным контентом.
    const ts = {};
    for (const m of MODULE_LIBRARY.modules) {
        if (m.type.includes('A') && (m.required || (m.conditional_required_for || []).includes('A'))) {
            ts['input_' + m.id] = 'real content ' + m.id;
        }
    }
    d.typeSpecific = ts;
    d.optional = { currentStatus: 'yes', checklists: 'yes', risks: 'yes', changelog: 'yes', links: 'yes' };
    d.optionalText = {
        currentStatus: 'status content', checklists: 'checklist content',
        risks: 'risk content', changelog: 'changelog content', links: 'links content'
    };
    d.version = 'v1';
    const r = computeReadiness(d, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    assert.ok(r.percent < 100, `percent=${r.percent} must be <100 with invalid fields`);
});

// ---------- Модули ----------

test('M06 conditional: required for A/B/D, absent for C', () => {
    const dA = baseData({ type: 'A' });
    const rA = computeReadiness(dA, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    const m06a = comp(rA, 'M-M06');
    assert.ok(m06a, 'M06 must be present for type A');
    assert.equal(m06a.weight, 3);
    assert.equal(m06a.kind, 'required');

    const dC = baseData({ type: 'C' });
    const rC = computeReadiness(dC, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(rC, 'M-M06'), undefined, 'M06 must be absent for type C');
});

test('required module blank → NOT_STARTED; filled → COMPLETED', () => {
    const r1 = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r1, 'M-M01').status, 'NOT_STARTED');
    const ts = { input_M01: 'Принципы проекта' };
    const r2 = computeReadiness(baseData({ typeSpecific: ts }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r2, 'M-M01').status, 'COMPLETED');
});

test('template-only module content → IN_PROGRESS', () => {
    const m01 = MODULE_LIBRARY.modules.find(m => m.id === 'M01');
    const tpl = (m01.template || m01.example).trim();
    const r = computeReadiness(baseData({ typeSpecific: { input_M01: tpl } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r, 'M-M01').status, 'IN_PROGRESS');
    assert.ok(comp(r, 'M-M01').reasons.includes('template-only'));
});

test('placeholder in module content → IN_PROGRESS', () => {
    const r = computeReadiness(baseData({ typeSpecific: { input_M01: 'См. [коммит abc123]' } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r, 'M-M01').status, 'IN_PROGRESS');
    assert.ok(comp(r, 'M-M01').reasons.includes('placeholder'));
});

test('optional module: deactivated excluded; activated empty → IN_PROGRESS; filled → COMPLETED', () => {
    // M03 applicable to A, optional.
    const r0 = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r0, 'M-M03'), undefined, 'deactivated optional must be excluded');

    const r1 = computeReadiness(baseData({ typeSpecific: { module_M03: true } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    const m03 = comp(r1, 'M-M03');
    assert.ok(m03, 'activated optional must be present');
    assert.equal(m03.weight, 1);
    assert.equal(m03.status, 'IN_PROGRESS');
    assert.ok(m03.reasons.includes('activated-empty'));

    const r2 = computeReadiness(baseData({ typeSpecific: { module_M03: true, input_M03: 'git baseline data' } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r2, 'M-M03').status, 'COMPLETED');
});

test('stale typeSpecific keys for other types are ignored', () => {
    // module_M22 applicable only to D,A — use a module not applicable to C.
    const d = baseData({
        type: 'C',
        typeSpecific: { module_M22: true, input_M22: 'stale content' }
    });
    const r = computeReadiness(d, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    assert.equal(comp(r, 'M-M22'), undefined, 'stale keys must be filtered by current type');
});

// ---------- Опциональные блоки этапа 3 ----------

test("optional block 'no'/null excluded; 'yes' blank → IN_PROGRESS; filled → COMPLETED", () => {
    const r0 = computeReadiness(baseData({ optional: { risks: 'no' } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 3);
    assert.equal(comp(r0, 'O-risks'), undefined);

    const r1 = computeReadiness(baseData({ optional: { risks: 'yes' } }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 3);
    const o = comp(r1, 'O-risks');
    assert.ok(o);
    assert.equal(o.status, 'IN_PROGRESS');

    const r2 = computeReadiness(baseData({
        optional: { risks: 'yes' },
        optionalText: { risks: 'Конкретный риск проекта' }
    }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 3);
    assert.equal(comp(r2, 'O-risks').status, 'COMPLETED');
});

test('optional block with template-only content → IN_PROGRESS', () => {
    const tpl = OPTIONAL_TEMPLATES.currentStatus;
    assert.ok(tpl, 'real OPTIONAL_TEMPLATES.currentStatus must exist');
    const r = computeReadiness(baseData({
        optional: { currentStatus: 'yes' },
        optionalText: { currentStatus: tpl }
    }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 3);
    assert.equal(comp(r, 'O-currentStatus').status, 'IN_PROGRESS');
});

// ---------- AI Memo ----------

test('aiMemo standard → COMPLETED with remark; custom empty → IN_PROGRESS; custom filled → COMPLETED', () => {
    const rStd = computeReadiness(baseData({ aiMemo: 'standard' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    assert.equal(comp(rStd, 'C8').status, 'COMPLETED');
    assert.ok(rStd.remarks.length > 0);

    const rEmpty = computeReadiness(baseData({ aiMemo: 'custom', customAiMemo: '  ' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    assert.equal(comp(rEmpty, 'C8').status, 'IN_PROGRESS');

    const rFilled = computeReadiness(baseData({ aiMemo: 'custom', customAiMemo: 'Сначала прочитай саркофаг' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    assert.equal(comp(rFilled, 'C8').status, 'COMPLETED');

    const rPh = computeReadiness(baseData({ aiMemo: 'custom', customAiMemo: 'Шаг [уточнить]' }), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 4);
    assert.equal(comp(rPh, 'C8').status, 'IN_PROGRESS');
});

// ---------- Веса и округление ----------

test('weights: C1–C5 = 3, C6/C7/C8 = 1, required module = 3, optional = 1', () => {
    const r = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 0);
    assert.equal(comp(r, 'C1').weight, 3);
    assert.equal(comp(r, 'C5').weight, 3);
    assert.equal(comp(r, 'C6').weight, 1);
    assert.equal(comp(r, 'C7').weight, 1);
    assert.equal(comp(r, 'C8').weight, 1);
    assert.equal(comp(r, 'M-M01').weight, 3);
});

test('Math.round applied once: construct 1/3-weight scenario', () => {
    // Только C1–C5,C8 + модули… проще: проверяем, что percent — целое и совпадает с round формулы.
    const d = baseData({ typeSpecific: { input_M01: 'x', input_M02: 'x', input_M15: 'x' } });
    const r = computeReadiness(d, MODULE_LIBRARY, OPTIONAL_TEMPLATES, 2);
    const expected = totalWeight => Math.round(100 * r.completedWeight / totalWeight);
    assert.equal(r.percent, expected(r.totalWeight));
    assert.ok(Number.isInteger(r.percent));
});

test('no VERIFIED status anywhere; only three states', () => {
    const r = computeReadiness(baseData(), MODULE_LIBRARY, OPTIONAL_TEMPLATES, 0);
    const allowed = new Set(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']);
    for (const c of r.components) assert.ok(allowed.has(c.status), `unexpected status ${c.status}`);
});
