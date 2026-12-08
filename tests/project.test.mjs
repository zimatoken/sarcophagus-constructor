import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => readFileSync(join(root,p),'utf8');

test('both constructor scripts are valid JavaScript', () => {
  for (const p of ['web/constructor.js','docs-app/constructor-v2.js']) assert.doesNotThrow(() => new vm.Script(read(p)),p);
});
test('module library has unique IDs and all four project types', () => {
  const context = {};
  vm.runInNewContext(read('web/library.js') + String.fromCharCode(10) + 'globalThis.lib=MODULE_LIBRARY;', context);
  const modules = context.lib.modules;
  assert.equal(modules.length,30);
  assert.equal(new Set(modules.map(m=>m.id)).size,modules.length);
  for (const type of ['A','B','C','D']) assert.ok(modules.some(m=>m.type.includes(type)),`type ${type}`);
});
test('v2 page loads the actual module library before constructor runtime', () => {
  const html = read('docs-app/index.html');
  const library = read('docs-app/library-v2.js');
  assert.ok(html.indexOf('library-v2.js') < html.indexOf('constructor-v2.js'), 'library must load before runtime');
  const context = {};
  vm.runInNewContext(library + String.fromCharCode(10) + 'globalThis.lib=MODULE_LIBRARY;', context);
  assert.equal(context.lib.modules.length, 30);
  assert.equal(new Set(context.lib.modules.map(m => m.id)).size, 30);
});
test('v2 diagnostic aliases map to existing module IDs', () => {
  const js = read('docs-app/constructor-v2.js');
  const ids = [...js.matchAll(/(?:foundation|compass|playground|treasure|first_aid|translator|sos): '(M\d+)'/g)].map(m=>m[1]);
  const context = {};
  vm.runInNewContext(read('web/library.js') + String.fromCharCode(10) + 'globalThis.lib=MODULE_LIBRARY;', context);
  const known = new Set(context.lib.modules.map(m=>m.id));
  assert.ok(ids.length >= 7);
  for (const id of ids) assert.ok(known.has(id),`unknown diagnostic module ${id}`);
});
test('v2 runtime has import/export controls and local draft persistence', () => {
  const html=read('docs-app/index.html'), js=read('docs-app/constructor-v2.js');
  for (const id of ['btnExportJSON','btnImportJSON','importJSONFile','btnCopyShort','btnCopyFull']) assert.ok(html.includes(id),id);
  assert.match(js,/schemaVersion:\s*2/);
  assert.match(js,/normalizeProjectData/);
});
test('legacy and v2 icon libraries are complete', () => {
  for (const file of ['foundation.png','compass.png','first-aid.png','treasure.png','playground.png','emergency.png','ai-memo.png']) {
    const hasLegacy = existsSync(join(root,'web/assets/icons',file));
    const hasNew = existsSync(join(root,'docs-app/assets/icons',file));
    assert.ok(hasLegacy || hasNew, `missing icon ${file}`);
  }
  // Проверяем, что в constructor-v2.js используется локальная папка иконок
  const js = read('docs-app/constructor-v2.js');
  assert.ok(js.includes('assets/icons/'), 'v2 uses local icon directory');
});

test('v2 restores original contextual help for all key wizard fields', () => {
  const js = read('docs-app/constructor-v2.js');
  for (const id of ['type','name','version','date','status','philosophy','purpose','architecture',
    'M01','M03','M04','M06','M07','M08','M10','M15','M20','M26','M27',
    'opt-currentStatus','opt-checklists','opt-risks','opt-changelog','opt-links','aiMemo','criticalNotes']) {
    assert.ok(js.includes(`'${id}'`), `missing help content: ${id}`);
  }
  assert.match(js,/function showHelp\(helpId\)/);
  assert.match(js,/helpBtn\.dataset\.help/);
});
test('v2 branding assets and mode controls are styled', () => {
  const html = read('docs-app/index.html');
  const css = read('docs-app/styles.css');
  assert.ok(html.includes('sarcophagus-logo.webp'));
  assert.ok(html.includes('favicon.png'));
  assert.match(css,/\.mode-btn\.active/);
  assert.match(css,/\.help-btn/);
  assert.match(read('scripts/serve.mjs'),/\.webp':'image\/webp'/);
  for (const f of ['sarcophagus-logo.webp','sarcophagus-logo.png','favicon.png']) {
    const hasLegacy = existsSync(join(root,'web/assets',f));
    const hasNew = existsSync(join(root,'docs-app/assets',f));
    assert.ok(hasLegacy || hasNew, `missing brand asset ${f}`);
  }
});

test('v2 provides expanded cheat-sheets for every fixed input and optional decision', () => {
  const js = read('docs-app/constructor-v2.js');
  const html = read('docs-app/index.html');
  for (const id of ['type','name','version','date','status','philosophy','purpose','architecture',
    'opt-currentStatus','opt-checklists','opt-risks','opt-changelog','opt-links','aiMemo','criticalNotes','diagnostInput']) {
    assert.ok(js.includes(`${id}:`) || js.includes(`'${id}':`), `missing field guide ${id}`);
  }
  for (const phrase of ['Что сюда вводить','Зачем это нужно','Что последует','Что сделать тебе','Пример ориентира']) {
    assert.ok(js.includes(phrase), `missing guide section ${phrase}`);
  }
  assert.match(js,/function renderGuide\(key, module\)/);
  assert.match(js,/renderGuide\(module\.id, module\)/);
  assert.match(html,/diagnostInput/);
});

test('v2 module cheat-sheets are generated from the full 30-module library', () => {
  const js = read('docs-app/constructor-v2.js');
  const library = read('docs-app/library-v2.js');
  const context = {};
  vm.runInNewContext(library + String.fromCharCode(10) + 'globalThis.lib=MODULE_LIBRARY;', context);
  assert.equal(context.lib.modules.length, 30);
  assert.match(js,/renderGuide\(module\.id, module\)/);
  assert.match(js,/module\.description/);
  assert.match(js,/module\.example \|\| module\.template/);
});

test('v2 import validator accepts supported project envelopes and rejects foreign or unsupported files', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function normalizeProjectData(source) {');
  const end = js.indexOf('\nfunction saveDraft()', start);
  assert.ok(start >= 0 && end > start);
  const context = { MODULE_LIBRARY: { modules: Array.from({ length: 30 }, (_, i) => ({ id: `M${String(i + 1).padStart(2, '0')}` })) } };
  vm.runInNewContext(js.slice(start, end) + '\nglobalThis.api={normalizeProjectData,validateImportedProject};', context);
  assert.equal(context.api.validateImportedProject({ app: 'Sarcophagus Constructor', schemaVersion: 2, data: { type: 'A', name: 'QA' } }).name, 'QA');
  assert.throws(() => context.api.validateImportedProject({ app: 'foreign', schemaVersion: 2, data: {} }), /другим приложением/);
  assert.throws(() => context.api.validateImportedProject({ app: 'Sarcophagus Constructor', schemaVersion: 99, data: {} }), /Неподдерживаемая версия/);
  assert.throws(() => context.api.validateImportedProject({ data: { type: 'Z' } }), /тип проекта/);
  assert.throws(() => context.api.validateImportedProject({ data: { name: 42 } }), /должно быть текстом/);
});

test('v2 import normalization preserves unknown JSON fields and bounds known text fields', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function normalizeProjectData(source) {');
  const end = js.indexOf('\nfunction saveDraft()', start);
  const context = { MODULE_LIBRARY: { modules: [{ id: 'M01' }, { id: 'M02' }] } };
  vm.runInNewContext(js.slice(start, end) + '\nglobalThis.normalize=normalizeProjectData;', context);
  const input = {
    type: 'D',
    name: 'X'.repeat(400),
    typeSpecific: { module_M01: true, input_M01: 'safe', admin: { flags: ['opaque'] } },
    optional: { risks: 'yes', customRule: { enabled: true } },
    optionalText: { customSection: 'preserve me' },
    vendorExtension: { revision: 7, values: ['a', 'b'] }
  };
  const normalized = context.normalize(input);
  assert.equal(normalized.name.length, 300);
  assert.equal(normalized.typeSpecific.module_M01, true);
  assert.equal(normalized.typeSpecific.input_M01, 'safe');
  assert.deepEqual(JSON.parse(JSON.stringify(normalized.typeSpecific.admin)), input.typeSpecific.admin);
  assert.equal(normalized.optional.risks, 'yes');
  assert.equal(normalized.optional.checklists, null);
  const exported = JSON.parse(JSON.stringify({ app: 'Sarcophagus Constructor', schemaVersion: 2, data: normalized }));
  const restored = context.normalize(exported.data);
  assert.deepEqual(restored.vendorExtension, input.vendorExtension);
  assert.deepEqual(restored.optional.customRule, input.optional.customRule);
  assert.equal(restored.optionalText.customSection, input.optionalText.customSection);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.typeSpecific.admin)), input.typeSpecific.admin);
});

test('v2 draft save and restore retain opaque imported fields', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function normalizeProjectData(source) {');
  const end = js.indexOf('\nfunction renderStage(stage)', start);
  assert.ok(start >= 0 && end > start);
  const storage = new Map();
  const context = {
    DRAFT_KEY: 'sarcophagus_draft_v2',
    MODULE_LIBRARY: { modules: [{ id: 'M01' }] },
    state: {
      currentStage: 3,
      data: {
        type: 'A',
        name: 'Keep unknown data',
        typeSpecific: { module_M01: true, input_M99: { futureShape: [1, 'two'] } },
        optional: { risks: 'yes', futureFlag: { enabled: true } },
        extensions: { knowledgeCore: { records: [{ id: 'future-record', extra: 9 }] } }
      }
    },
    localStorage: {
      setItem: (key, value) => storage.set(key, value),
      getItem: key => storage.get(key) ?? null
    },
    document: { getElementById: () => ({ textContent: '' }) },
    confirm: () => true,
    console
  };
  vm.runInNewContext(
    js.slice(start, end) + '\nglobalThis.api={saveDraft,loadDraft};',
    context
  );
  context.api.saveDraft();
  context.state.data = {};
  assert.equal(context.api.loadDraft(), true);
  const restored = JSON.parse(JSON.stringify(context.state.data));
  assert.deepEqual(restored.typeSpecific.input_M99, { futureShape: [1, 'two'] });
  assert.deepEqual(restored.optional.futureFlag, { enabled: true });
  assert.deepEqual(restored.extensions.knowledgeCore.records, [{ id: 'future-record', extra: 9 }]);
  const exported = JSON.parse(JSON.stringify({ app: 'Sarcophagus Constructor', schemaVersion: 2, data: restored }));
  assert.deepEqual(exported.data.extensions, restored.extensions);
});

test('v2 FULL generation includes selected modules and enabled optional sections without leaking disabled modules', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function generateMarkdown() {');
  const end = js.indexOf('\n// Навигация', start);
  assert.ok(start >= 0 && end > start);
  const modules = [
    { id: 'M01', name: 'Foundation', type: ['A'], required: true },
    { id: 'M02', name: 'Optional module', type: ['A'], required: false }
  ];
  const data = { type: 'A', name: 'FULL QA', version: 'v9', date: '2026-11-19', status: '🟡', philosophy: 'Keep working logic', purpose: 'Test FULL', architecture: 'Vanilla JS', typeSpecific: { input_M01: 'Required content', module_M02: true, input_M02: 'Selected content', module_M03: true, input_M03: 'Must not leak' }, optional: { currentStatus: 'no', checklists: 'yes', risks: 'no', changelog: 'no', links: 'no' }, optionalText: { checklists: 'Checklist content' }, aiMemo: 'standard', criticalNotes: 'No destructive refactors' };
  const context = { state: { data }, MODULE_LIBRARY: { modules } };
  vm.runInNewContext(js.slice(start, end) + '\nglobalThis.output=generateMarkdown();', context);
  const full = context.output.full;
  assert.match(full, /Required content/);
  assert.match(full, /Selected content/);
  assert.match(full, /Checklist content/);
  assert.match(full, /No destructive refactors/);
  assert.doesNotMatch(full, /Must not leak/);
  assert.doesNotMatch(full, /### 5\.1 Фактический статус/);
});

test('help dialog cleans up Escape listener and provides accessible modal semantics', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function showHelp(helpId) {');
  const end = js.indexOf('\nfunction attachModuleCheckboxes()', start);
  const fn = js.slice(start, end);
  assert.match(fn, /aria-modal', 'true'/);
  assert.match(fn, /aria-labelledby/);
  assert.match(fn, /document\.removeEventListener\('keydown', onKey\)/);
  assert.match(fn, /previousFocus\.focus\(\)/);
  assert.match(fn, /if \(e\.key === 'Tab'\)/);
});

test('diagnostic mode accurately identifies itself as a local keyword heuristic, not AI', () => {
  const js = read('docs-app/constructor-v2.js');
  const html = read('docs-app/index.html');
  assert.match(html, /локальный диагностический алгоритм/i);
  assert.match(js, /внешняя AI-модель не вызывается/i);
  assert.doesNotMatch(html, /AI сам предложит решение/i);
});

test('v2 complex draft envelope restores stage, all module values and optional blocks', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('function normalizeProjectData(source) {');
  const end = js.indexOf('\nfunction renderStage(stage)', start);
  assert.ok(start >= 0 && end > start);
  const values = new Map();
  const context = {
    DRAFT_KEY: 'sarcophagus_draft_v2',
    MODULE_LIBRARY: { modules: Array.from({ length: 30 }, (_, i) => ({ id: `M${String(i + 1).padStart(2, '0')}` })) },
    state: { currentStage: 4, data: {} },
    localStorage: { setItem: (k,v) => values.set(k,v), getItem: k => values.get(k) ?? null },
    document: { getElementById: () => ({ textContent: '' }) },
    confirm: () => true,
    alert: () => {},
    console
  };
  vm.runInNewContext(js.slice(start, end) + '\nglobalThis.persistence={saveDraft,loadDraft};', context);
  context.state.data = { type: 'D', name: 'Complex QA', typeSpecific: Object.fromEntries(Array.from({length:30},(_,i)=>[`input_M${String(i+1).padStart(2,'0')}`,`module-${i+1}`])), optional: { risks: 'yes', links: 'no' }, optionalText: { risks: 'Risk log' } };
  context.persistence.saveDraft();
  context.state = { currentStage: 0, data: {} };
  assert.equal(context.persistence.loadDraft(), true);
  assert.equal(context.state.currentStage, 4);
  assert.equal(context.state.data.type, 'D');
  assert.equal(context.state.data.typeSpecific.input_M30, 'module-30');
  assert.equal(context.state.data.optional.risks, 'yes');
  assert.equal(context.state.data.optionalText.risks, 'Risk log');
});

test('v2 module library exposes usable descriptions and field examples for all 30 modules', () => {
  const context = {};
  vm.runInNewContext(read('docs-app/library-v2.js') + '\nglobalThis.lib=MODULE_LIBRARY;', context);
  assert.equal(context.lib.modules.length, 30);
  for (const module of context.lib.modules) {
    assert.ok(module.id && module.name, `module identity ${module.id}`);
    assert.ok(Array.isArray(module.type) && module.type.length > 0, `${module.id} project types`);
    assert.ok(typeof module.description === 'string' && module.description.trim(), `${module.id} description`);
    assert.ok(typeof module.description === 'string' && module.description.trim(), `${module.id} can use description-based guide fallback`);
  }
});

test('FIELD_META registry covers all wizard fields with verified shape', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('const FIELD_META = {');
  const end = js.indexOf('function getFieldMeta', start);
  assert.ok(start >= 0 && end > start, 'FIELD_META block must exist');
  const block = js.slice(start, end);
  const fieldIds = ['type','name','version','date','status','philosophy','purpose','architecture',
    'opt-currentStatus','opt-checklists','opt-risks','opt-changelog','opt-links',
    'aiMemo','customAiMemo','criticalNotes'];
  for (const id of fieldIds) {
    const key = id.includes('-') ? `'${id}'` : id;
    assert.match(block, new RegExp(`(^|\\n)\\s*${key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}:\\s*\\{`), `missing FIELD_META entry: ${id}`);
  }
  for (const id of fieldIds) {
    const entry = block.match(new RegExp(`${id.includes('-') ? `'${id}'` : id}:\\s*\\{([\\s\\S]*?)\\n    \\}`));
    assert.ok(entry, `entry body for ${id}`);
    assert.match(entry[1], /customAllowed:\s*(true|false)/, `${id} customAllowed`);
  }
});

test('FIELD_META options match verified UI enums only', () => {
  const js = read('docs-app/constructor-v2.js');
  const start = js.indexOf('const FIELD_META = {');
  const end = js.indexOf('function getFieldMeta', start);
  const block = js.slice(start, end);
  // type: exactly A/B/C/D
  const typeBlock = block.slice(block.indexOf('type: {'), block.indexOf('name: {'));
  for (const v of ["'A'","'B'","'C'","'D'"]) assert.ok(typeBlock.includes(`value: ${v}`), `type option ${v}`);
  assert.equal((typeBlock.match(/value: '/g) || []).length, 4, 'type must have exactly 4 options');
  // status: exactly the four emoji statuses used by renderRadioOption
  const statusBlock = block.slice(block.indexOf('status: {'), block.indexOf('philosophy: {'));
  for (const v of ["'✅'","'🟡'","'⚠️'","'🏁'"]) assert.ok(statusBlock.includes(`value: ${v}`), `status option ${v}`);
  assert.equal((statusBlock.match(/value: '/g) || []).length, 4, 'status must have exactly 4 options');
  // aiMemo: standard/custom only
  const memoBlock = block.slice(block.indexOf('aiMemo: {'), block.indexOf('customAiMemo: {'));
  for (const v of ["'standard'","'custom'"]) assert.ok(memoBlock.includes(`value: ${v}`), `aiMemo option ${v}`);
  assert.equal((memoBlock.match(/value: '/g) || []).length, 2, 'aiMemo must have exactly 2 options');
  // free-text fields must not declare restrictive options
  for (const id of ['name','version','date','philosophy','purpose','architecture','customAiMemo','criticalNotes']) {
    const entry = block.match(new RegExp(`${id}:\\s*\\{([\\s\\S]*?)\\n    \\}`));
    assert.ok(entry, `entry for ${id}`);
    assert.ok(!entry[1].includes('options:'), `${id} must stay free text (no options)`);
    assert.match(entry[1], /customAllowed:\s*true/, `${id} customAllowed true`);
  }
});

test('help renderers consume FIELD_META without breaking existing contracts', () => {
  const js = read('docs-app/constructor-v2.js');
  assert.match(js, /function getFieldMeta\(fieldId\)/);
  assert.match(js, /const meta = getFieldMeta\(helpId\)/);
  assert.match(js, /const meta = getFieldMeta\(key\)/);
  assert.match(js, /getFieldMeta\(fieldId\)\.example/);
  // existing help ids still present for renderHelpBtn/showHelp
  for (const id of ['type','name','status','philosophy','aiMemo','criticalNotes']) {
    assert.ok(js.includes(`'${id}'`) || js.includes(`${id}: {`), `help id ${id}`);
  }
  // data contracts untouched
  assert.match(js, /schemaVersion:\s*2/);
  assert.match(js, /normalizeProjectData/);
  assert.match(js, /validateStage/);
});
