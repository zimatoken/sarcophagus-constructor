import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = readFileSync(join(root, 'docs-app/knowledge-os.js'), 'utf8');
const epistemicTypes = ['FACT', 'ASSUMPTION', 'PLAN', 'UNKNOWN', 'DECISION', 'REQUIREMENT', 'CONSTRAINT', 'RISK', 'QUESTION'];

function createHarness({ initialStorage = {}, withZip = false, confirmResult = false } = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const reads = [];
  const writes = [];
  const alerts = [];
  const confirms = [];
  const reloads = [];
  const confirmState = { result: confirmResult };
  const elements = new Map();
  const listeners = [];
  const makeElement = id => {
    if (!elements.has(id)) {
      const el = {
        id, value: '', innerHTML: '', textContent: '', dataset: {}, files: [], style: {},
        classList: { add() {}, remove() {}, toggle() {} },
        addEventListener(type, handler) { listeners.push({ id, type, handler }); },
        querySelectorAll() { return []; },
        click() {},
        focus() {},
      };
      elements.set(id, el);
    }
    return elements.get(id);
  };
  const document = {
    querySelectorAll(selector) {
      if (selector === '.ko-graph') return [makeElement('graph')];
      return [];
    },
    querySelector(selector) { return selector === '.ko-graph' ? makeElement('graph') : null; },
    getElementById: makeElement,
    createElement: tag => makeElement(`created-${tag}-${elements.size}`),
  };
  const context = {
    document,
    localStorage: {
      getItem(key) { reads.push(key); return storage.has(key) ? storage.get(key) : null; },
      setItem(key, value) { writes.push(key); storage.set(key, value); },
    },
    alert: message => alerts.push(message),
    confirm: message => { confirms.push(message); return confirmState.result; },
    console: { error() {}, log() {} },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    Blob,
    location: { reload() { reloads.push('reload'); } },
    setTimeout() {},
    crypto: {
      randomUUID: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9)
    },
  };
  if (withZip) {
    context.zipFiles = [];
    context.JSZip = class {
      file(name) { context.zipFiles.push(name); }
      async generateAsync() { return new Blob(['zip']); }
    };
  }
  vm.runInNewContext(`${source}\nglobalThis.testApi = { KOinit, KOloadData, KOpersist, KOrenderGraph, KOrenderKnowledge, KOrenderEvidence, KOaddKnowledge, KOaddEvidence, KOupdateKnowledge, KOdeleteKnowledge, KOupdateEvidence, KOdeleteEvidence, KOstartEditKnowledge, KOstartEditEvidence, KOcancelEditKnowledge, KOcancelEditEvidence, KOvalidateImportData, getData: () => KOdata, setData: value => { KOdata = value; }, getEditingKnowledgeId: () => KOeditingKnowledgeId, getEditingEvidenceId: () => KOeditingEvidenceId, storageKey: KO_STORAGE_KEY };`, context);
  return { context, api: context.testApi, storage, reads, writes, alerts, confirms, reloads, elements, listeners, setConfirmResult: value => { confirmState.result = value; } };
}

test('Knowledge OS loads stored data and persists only its own storage key', () => {
  const saved = { meta: { createdAt: 'before', updatedAt: 'before' }, project: { name: 'Stored' }, modules: [], knowledge: [], evidence: [] };
  const h = createHarness({ initialStorage: { 'sarcophagus-knowledge-os': JSON.stringify(saved), sarcophagus_draft_v2: 'wizard-draft' } });
  assert.equal(h.api.getData().project.name, 'Stored');
  h.api.getData().project.name = 'Persisted';
  h.api.KOpersist();
  assert.equal(JSON.parse(h.storage.get('sarcophagus-knowledge-os')).project.name, 'Persisted');
  assert.equal(h.storage.get('sarcophagus_draft_v2'), 'wizard-draft');
  assert.deepEqual(h.reads, ['sarcophagus-knowledge-os']);
  assert.ok(h.writes.every(key => key === 'sarcophagus-knowledge-os'));
});

test('Knowledge OS graph renders all nine epistemic types', () => {
  const h = createHarness();
  h.api.setData({ project: { name: 'Types' }, modules: [], evidence: [], knowledge: epistemicTypes.map((kind, i) => ({ kind, text: `entry ${i}` })) });
  h.api.KOrenderGraph();
  const graph = h.elements.get('graph').innerHTML;
  const expectedLabels = { FACT: 'Факт', ASSUMPTION: 'Предположение', PLAN: 'План', UNKNOWN: 'Неизвестное', DECISION: 'Решение', REQUIREMENT: 'Требование', CONSTRAINT: 'Ограничение', RISK: 'Риск', QUESTION: 'Вопрос' };
  for (const kind of epistemicTypes) assert.ok(graph.includes(expectedLabels[kind]), `graph missing ${kind}`);
});

test('Knowledge OS graph shows empty state without data', () => {
  const h = createHarness();
  h.api.setData({ project: { name: '' }, modules: [], evidence: [], knowledge: [] });
  h.api.KOrenderGraph();
  assert.match(h.elements.get('graph').innerHTML, /viewBox="0 0 700 255"/);
  assert.doesNotMatch(h.elements.get('graph').innerHTML, /<circle/);
});

test('Knowledge OS graph is built from actual knowledge and evidence data', () => {
  const h = createHarness();
  h.api.setData({ project: { name: 'Farm project' }, modules: ['M01'], evidence: [{ claim: 'Observed crop yield' }], knowledge: [{ kind: 'FACT', text: 'Wheat field' }] });
  h.api.KOrenderGraph();
  const graph = h.elements.get('graph').innerHTML;
  assert.match(graph, /Farm project/);
  assert.match(graph, /Факт/);
  assert.match(graph, /МОДУЛИ \(1\)/);
  assert.match(graph, /ДОКАЗАТЕЛЬСТВА \(1\)/);
  assert.match(graph, /<path/);
});

test('ZIP export adds the four documented files', async () => {
  const h = createHarness({ withZip: true });
  h.api.KOinit();
  const handler = h.listeners.find(item => item.id === 'ko-bundleBtn' && item.type === 'click').handler;
  await handler();
  assert.deepEqual(Array.from(h.context.zipFiles), ['SHORT_CAPSULE.md', 'FULL_SARCOPHAGUS.md', 'KNOWLEDGE_CORE.json', 'README.txt']);
});

test('ZIP export reports when JSZip is unavailable', async () => {
  const h = createHarness();
  h.api.KOinit();
  const handler = h.listeners.find(item => item.id === 'ko-bundleBtn' && item.type === 'click').handler;
  await handler();
  assert.equal(h.alerts.length, 1);
  assert.match(h.alerts[0], /JSZip/);
});

test('re-entering Knowledge OS refreshes the view without registering duplicate listeners', () => {
  const h = createHarness();
  h.api.KOinit();
  const firstEntryListeners = h.listeners.length;
  assert.ok(firstEntryListeners > 0);
  h.api.KOinit();
  assert.equal(h.listeners.length, firstEntryListeners);
  assert.equal(h.elements.get('ko-completion').textContent, '0%');
});

// CRUD Tests for Knowledge Records
test('Knowledge record can be created, edited, and deleted', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], evidence: [], knowledge: [] });
  
  // Create
  h.api.KOaddKnowledge('FACT', 'Original text');
  assert.equal(h.api.getData().knowledge.length, 1);
  const originalId = h.api.getData().knowledge[0].id;
  assert.equal(h.api.getData().knowledge[0].text, 'Original text');
  
  // Edit
  h.api.KOupdateKnowledge(originalId, 'DECISION', 'Updated text');
  assert.equal(h.api.getData().knowledge.length, 1); // No duplicate
  assert.equal(h.api.getData().knowledge[0].id, originalId); // Same ID
  assert.equal(h.api.getData().knowledge[0].kind, 'DECISION');
  assert.equal(h.api.getData().knowledge[0].text, 'Updated text');
  
  // Delete
  h.setConfirmResult(true);
  h.api.KOdeleteKnowledge(originalId);
  assert.equal(h.api.getData().knowledge.length, 0);
});

test('Knowledge edit preserves unknown fields', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    evidence: [], 
    knowledge: [{ id: 'test-id', kind: 'FACT', text: 'Original', createdAt: '2024-01-01', customField: 'preserve-me' }] 
  });
  
  h.api.KOupdateKnowledge('test-id', 'PLAN', 'Updated');
  const record = h.api.getData().knowledge[0];
  assert.equal(record.customField, 'preserve-me'); // Unknown field preserved
  assert.equal(record.createdAt, '2024-01-01'); // Original timestamp preserved
});

test('Knowledge cancel edit does not modify data', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    evidence: [], 
    knowledge: [{ id: 'test-id', kind: 'FACT', text: 'Original', createdAt: '2024-01-01' }] 
  });
  
  const originalData = JSON.stringify(h.api.getData().knowledge[0]);
  h.api.KOstartEditKnowledge('test-id');
  h.api.KOcancelEditKnowledge();
  
  assert.equal(JSON.stringify(h.api.getData().knowledge[0]), originalData);
});

// CRUD Tests for Evidence Records
test('Evidence record can be created, edited, and deleted', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], evidence: [], knowledge: [] });
  
  // Create
  h.api.KOaddEvidence('Test claim', 'Тест', 'source.txt', 'Passed');
  assert.equal(h.api.getData().evidence.length, 1);
  const originalId = h.api.getData().evidence[0].id;
  assert.equal(h.api.getData().evidence[0].claim, 'Test claim');
  
  // Edit
  h.api.KOupdateEvidence(originalId, 'Updated claim', 'Коммит', 'commit123', 'Verified');
  assert.equal(h.api.getData().evidence.length, 1); // No duplicate
  assert.equal(h.api.getData().evidence[0].id, originalId); // Same ID
  assert.equal(h.api.getData().evidence[0].claim, 'Updated claim');
  assert.equal(h.api.getData().evidence[0].type, 'Коммит');
  
  // Delete
  h.setConfirmResult(true);
  h.api.KOdeleteEvidence(originalId);
  assert.equal(h.api.getData().evidence.length, 0);
});

test('Evidence edit preserves unknown fields', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [],
    evidence: [{ id: 'test-id', claim: 'Original', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01', customField: 'preserve-me' }] 
  });
  
  h.api.KOupdateEvidence('test-id', 'Updated', 'Наблюдение', 'new-src', 'New result');
  const record = h.api.getData().evidence[0];
  assert.equal(record.customField, 'preserve-me'); // Unknown field preserved
  assert.equal(record.createdAt, '2024-01-01'); // Original timestamp preserved
});

test('Evidence cancel edit does not modify data', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [],
    evidence: [{ id: 'test-id', claim: 'Original', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] 
  });
  
  const originalData = JSON.stringify(h.api.getData().evidence[0]);
  h.api.KOstartEditEvidence('test-id');
  h.api.KOcancelEditEvidence();
  
  assert.equal(JSON.stringify(h.api.getData().evidence[0]), originalData);
});

test('Starting knowledge editing clears evidence editing state', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [{ id: 'k1', kind: 'FACT', text: 'Knowledge', createdAt: '2024-01-01' }],
    evidence: [{ id: 'e1', claim: 'Evidence', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] 
  });
  
  h.api.KOstartEditEvidence('e1');
  assert.equal(h.api.getEditingEvidenceId(), 'e1');
  assert.equal(h.api.getEditingKnowledgeId(), null);
  
  h.api.KOstartEditKnowledge('k1');
  assert.equal(h.api.getEditingKnowledgeId(), 'k1');
  assert.equal(h.api.getEditingEvidenceId(), null);
  
  // Switching forms must not create additional records
  assert.equal(h.api.getData().knowledge.length, 1);
  assert.equal(h.api.getData().evidence.length, 1);
});

test('Starting evidence editing clears knowledge editing state', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [{ id: 'k1', kind: 'FACT', text: 'Knowledge', createdAt: '2024-01-01' }],
    evidence: [{ id: 'e1', claim: 'Evidence', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] 
  });
  
  h.api.KOstartEditKnowledge('k1');
  assert.equal(h.api.getEditingKnowledgeId(), 'k1');
  assert.equal(h.api.getEditingEvidenceId(), null);
  
  h.api.KOstartEditEvidence('e1');
  assert.equal(h.api.getEditingEvidenceId(), 'e1');
  assert.equal(h.api.getEditingKnowledgeId(), null);
  
  // Switching forms must not create additional records
  assert.equal(h.api.getData().knowledge.length, 1);
  assert.equal(h.api.getData().evidence.length, 1);
});

test('Delete non-existent record does not crash', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], evidence: [], knowledge: [] });
  
  // Should not throw
  h.api.KOdeleteKnowledge('non-existent-id');
  h.api.KOdeleteEvidence('non-existent-id');
  
  assert.equal(h.api.getData().knowledge.length, 0);
  assert.equal(h.api.getData().evidence.length, 0);
});

test('Update non-existent record does not crash', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], evidence: [], knowledge: [] });
  
  // Should not throw
  h.api.KOupdateKnowledge('non-existent-id', 'FACT', 'text');
  h.api.KOupdateEvidence('non-existent-id', 'claim', 'type', 'source', 'result');
  
  assert.equal(h.api.getData().knowledge.length, 0);
  assert.equal(h.api.getData().evidence.length, 0);
});

// D1 — Delete confirmation regression tests
test('Knowledge delete cancelled preserves record and does not persist', () => {
  const h = createHarness({ confirmResult: false });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: 'k1', kind: 'FACT', text: 'Keep me', createdAt: '2024-01-01' }], evidence: [] });
  
  h.api.KOdeleteKnowledge('k1');
  
  assert.equal(h.api.getData().knowledge.length, 1);
  assert.equal(h.api.getData().knowledge[0].text, 'Keep me');
  assert.equal(h.confirms.length, 1);
  assert.match(h.confirms[0], /знани/i);
  assert.equal(h.writes.length, 0);
});

test('Knowledge delete confirmed removes record and persists', () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: 'k1', kind: 'FACT', text: 'Delete me', createdAt: '2024-01-01' }], evidence: [] });
  
  h.api.KOdeleteKnowledge('k1');
  
  assert.equal(h.api.getData().knowledge.length, 0);
  assert.equal(h.confirms.length, 1);
  assert.equal(h.writes.length, 1);
  assert.equal(h.writes[0], 'sarcophagus-knowledge-os');
  assert.equal(JSON.parse(h.storage.get('sarcophagus-knowledge-os')).knowledge.length, 0);
});

test('Evidence delete cancelled preserves record and does not persist', () => {
  const h = createHarness({ confirmResult: false });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [], evidence: [{ id: 'e1', claim: 'Keep claim', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] });
  
  h.api.KOdeleteEvidence('e1');
  
  assert.equal(h.api.getData().evidence.length, 1);
  assert.equal(h.api.getData().evidence[0].claim, 'Keep claim');
  assert.equal(h.confirms.length, 1);
  assert.match(h.confirms[0], /доказательств/i);
  assert.equal(h.writes.length, 0);
});

test('Evidence delete confirmed removes record and persists', () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [], evidence: [{ id: 'e1', claim: 'Delete claim', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] });
  
  h.api.KOdeleteEvidence('e1');
  
  assert.equal(h.api.getData().evidence.length, 0);
  assert.equal(h.confirms.length, 1);
  assert.equal(h.writes.length, 1);
  assert.equal(h.writes[0], 'sarcophagus-knowledge-os');
  assert.equal(JSON.parse(h.storage.get('sarcophagus-knowledge-os')).evidence.length, 0);
});

test('Delete of non-existent record does not ask for confirmation', () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [], evidence: [] });
  
  h.api.KOdeleteKnowledge('missing');
  h.api.KOdeleteEvidence('missing');
  
  assert.equal(h.confirms.length, 0);
  assert.equal(h.writes.length, 0);
});

// D2 — XSS / safe rendering regression tests
test('Knowledge render escapes malicious imported id and kind without inline handlers', () => {
  const h = createHarness();
  const evilId = `x');alert(1);//`;
  const evilKind = `<img src=x onerror=alert(1)>`;
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: evilId, kind: evilKind, text: 'safe text', createdAt: '2024-01-01' }], evidence: [] });
  
  h.api.KOrenderKnowledge();
  const html = h.elements.get('ko-knowledgeList').innerHTML;
  
  assert.ok(!html.includes('onclick'), 'no inline event handlers');
  assert.ok(!html.includes('<img'), 'no raw img tag rendered');
  assert.ok(html.includes('data-ko-action="edit"'));
  assert.ok(html.includes('data-ko-action="delete"'));
  assert.ok(html.includes('data-ko-id="x&#39;);alert(1);//"'), 'id is HTML-escaped in attribute');
  assert.ok(html.includes('&lt;img'), 'kind is escaped');
});

test('Evidence render escapes malicious imported id without inline handlers', () => {
  const h = createHarness();
  const evilId = `e");alert(1);//`;
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [], evidence: [{ id: evilId, claim: 'claim', type: 'Тест', source: 'src', result: 'res', createdAt: '2024-01-01' }] });
  
  h.api.KOrenderEvidence();
  const html = h.elements.get('ko-evidenceList').innerHTML;
  
  assert.ok(!html.includes('onclick'), 'no inline event handlers');
  assert.ok(html.includes('data-ko-action="edit"'));
  assert.ok(html.includes('data-ko-action="delete"'));
  assert.ok(html.includes('data-ko-id="e&quot;);alert(1);//"'), 'id is HTML-escaped in attribute');
});

test('Rendered record buttons contain no inline event handlers', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: 'k1', kind: 'FACT', text: 'text', createdAt: '2024-01-01' }], evidence: [{ id: 'e1', claim: 'claim', type: 'Тест', source: 'src', result: 'res', createdAt: '2024-01-01' }] });
  
  h.api.KOrenderKnowledge();
  h.api.KOrenderEvidence();
  
  const kHtml = h.elements.get('ko-knowledgeList').innerHTML;
  const eHtml = h.elements.get('ko-evidenceList').innerHTML;
  
  assert.ok(!kHtml.includes('onclick='), 'knowledge list has no onclick');
  assert.ok(!eHtml.includes('onclick='), 'evidence list has no onclick');
  assert.ok(kHtml.includes('data-ko-id="k1"'));
  assert.ok(eHtml.includes('data-ko-id="e1"'));
});

// D2 — Safe event binding regression tests
test('delegated knowledge list actions dispatch edit and delete safely', () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: 'k1', kind: 'FACT', text: 'Knowledge text', createdAt: '2024-01-01' }], evidence: [] });
  h.api.KOinit();
  
  const listener = h.listeners.find(l => l.id === 'ko-knowledgeList' && l.type === 'click');
  assert.ok(listener, 'delegated click listener registered on knowledge list');
  
  const click = (action, id) => ({ target: { closest: () => ({ dataset: { koAction: action, koId: id } }) } });
  
  // Edit action populates the form and sets editing state
  listener.handler(click('edit', 'k1'));
  assert.equal(h.api.getEditingKnowledgeId(), 'k1');
  assert.equal(h.elements.get('ko-newKnowledge').value, 'Knowledge text');
  assert.equal(h.elements.get('ko-newKind').value, 'FACT');
  
  // Delete action removes the record (confirm = true)
  listener.handler(click('delete', 'k1'));
  assert.equal(h.api.getData().knowledge.length, 0);
  assert.equal(h.confirms.length, 1);
});

test('delegated evidence list actions dispatch edit and delete safely', () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [], evidence: [{ id: 'e1', claim: 'Evidence claim', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] });
  h.api.KOinit();
  
  const listener = h.listeners.find(l => l.id === 'ko-evidenceList' && l.type === 'click');
  assert.ok(listener, 'delegated click listener registered on evidence list');
  
  const click = (action, id) => ({ target: { closest: () => ({ dataset: { koAction: action, koId: id } }) } });
  
  listener.handler(click('edit', 'e1'));
  assert.equal(h.api.getEditingEvidenceId(), 'e1');
  assert.equal(h.elements.get('ko-evClaim').value, 'Evidence claim');
  
  listener.handler(click('delete', 'e1'));
  assert.equal(h.api.getData().evidence.length, 0);
  assert.equal(h.confirms.length, 1);
});

test('delegated handlers ignore unknown actions and missing targets', () => {
  const h = createHarness();
  h.api.setData({ meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' }, project: { name: 'Test' }, modules: [], knowledge: [{ id: 'k1', kind: 'FACT', text: 'text', createdAt: '2024-01-01' }], evidence: [] });
  h.api.KOinit();
  
  const listener = h.listeners.find(l => l.id === 'ko-knowledgeList' && l.type === 'click');
  assert.ok(listener);
  
  // Unknown action is ignored
  listener.handler({ target: { closest: () => ({ dataset: { koAction: 'bogus', koId: 'k1' } }) } });
  assert.equal(h.api.getData().knowledge.length, 1);
  assert.equal(h.api.getEditingKnowledgeId(), null);
  
  // Click without a matching button is ignored
  listener.handler({ target: { closest: () => null } });
  listener.handler({ target: null });
  assert.equal(h.api.getData().knowledge.length, 1);
});

test('repeated KOinit does not duplicate delegated list handlers', () => {
  const h = createHarness();
  h.api.KOinit();
  h.api.KOinit();

  const kClicks = h.listeners.filter(l => l.id === 'ko-knowledgeList' && l.type === 'click');
  const eClicks = h.listeners.filter(l => l.id === 'ko-evidenceList' && l.type === 'click');

  assert.equal(kClicks.length, 1);
  assert.equal(eClicks.length, 1);
});

// A6 — Knowledge OS import hardening
const validImport = {
  meta: { schemaVersion: '1.0', constructorVersion: '3.0.0', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  project: { name: 'Imported project', version: '1.0', type: 'A', status: 'ok', mission: 'm', principles: 'p', currentState: 'c', architecture: 'a', techStack: 't', nextSteps: 'n' },
  modules: ['M01'],
  knowledge: [{ id: 'k1', kind: 'FACT', text: 'Imported fact', createdAt: '2024-01-01', customField: 'keep-me' }],
  evidence: [{ id: 'e1', claim: 'Imported claim', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }]
};

async function runKoImport(h, content) {
  const text = typeof content === 'string' ? content : JSON.stringify(content);
  h.elements.get('ko-fileInput').files = [{ name: 'import.json', size: text.length, text: async () => text }];
  const listener = h.listeners.find(l => l.id === 'ko-fileInput' && l.type === 'change');
  assert.ok(listener, 'import change listener registered');
  await listener.handler();
}

test('KOvalidateImportData accepts a valid document and reports counts', () => {
  const h = createHarness();
  const check = h.api.KOvalidateImportData(validImport);
  assert.equal(check.valid, true);
  assert.equal(check.counts.modules, 1);
  assert.equal(check.counts.knowledge, 1);
  assert.equal(check.counts.evidence, 1);
});

test('KOvalidateImportData rejects malformed structures and duplicate ids', () => {
  const h = createHarness();
  assert.equal(h.api.KOvalidateImportData(null).valid, false);
  assert.equal(h.api.KOvalidateImportData([1, 2]).valid, false);
  assert.equal(h.api.KOvalidateImportData({ ...validImport, knowledge: 'nope' }).valid, false);
  assert.equal(h.api.KOvalidateImportData({ ...validImport, knowledge: [{ id: 'k1', kind: 'FACT', text: 'a' }, { id: 'k1', kind: 'PLAN', text: 'b' }] }).valid, false);
  assert.equal(h.api.KOvalidateImportData({ ...validImport, knowledge: [{ id: 'k1', kind: 'FACT' }] }).valid, false);
  assert.equal(h.api.KOvalidateImportData({ ...validImport, evidence: [{ id: 'e1', claim: 'c' }, { id: 'e1', claim: 'd' }] }).valid, false);
  assert.equal(h.api.KOvalidateImportData({ ...validImport, modules: [{ id: 'M01' }] }).valid, false);
});

test('confirmed valid import replaces data, preserves unknown fields, persists and reloads', async () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [{ id: 'old', kind: 'FACT', text: 'old' }], evidence: [] });
  h.api.KOinit();
  await runKoImport(h, validImport);
  assert.equal(h.api.getData().project.name, 'Imported project');
  assert.equal(h.api.getData().knowledge[0].customField, 'keep-me');
  assert.equal(h.reloads.length, 1);
  const stored = JSON.parse(h.storage.get('sarcophagus-knowledge-os'));
  assert.equal(stored.project.name, 'Imported project');
  assert.equal(stored.knowledge[0].customField, 'keep-me');
});

test('cancelled import leaves data, storage and reload untouched', async () => {
  const h = createHarness({ confirmResult: false });
  h.api.setData({ meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [{ id: 'old', kind: 'FACT', text: 'old' }], evidence: [] });
  h.api.KOinit();
  const before = JSON.stringify(h.api.getData());
  await runKoImport(h, validImport);
  assert.equal(JSON.stringify(h.api.getData()), before);
  assert.equal(h.writes.length, 0);
  assert.equal(h.reloads.length, 0);
  assert.equal(h.alerts.length, 1);
  assert.match(h.alerts[0], /отменён/i);
});

test('malformed JSON import is rejected without state change', async () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [], evidence: [] });
  h.api.KOinit();
  const before = JSON.stringify(h.api.getData());
  await runKoImport(h, '{not json');
  assert.equal(JSON.stringify(h.api.getData()), before);
  assert.equal(h.writes.length, 0);
  assert.equal(h.reloads.length, 0);
  assert.match(h.alerts[0], /JSON/i);
});

test('structurally invalid import is rejected without state change', async () => {
  const h = createHarness({ confirmResult: true });
  h.api.setData({ meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [], evidence: [] });
  h.api.KOinit();
  const before = JSON.stringify(h.api.getData());
  await runKoImport(h, { ...validImport, knowledge: [{ id: 'k1', kind: 'FACT' }] });
  assert.equal(JSON.stringify(h.api.getData()), before);
  assert.equal(h.writes.length, 0);
  assert.equal(h.reloads.length, 0);
  assert.match(h.alerts[0], /Импорт не выполнен/);
});

test('persist failure during import rolls back to previous data', async () => {
  const h = createHarness({ confirmResult: true });
  const previous = { meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [{ id: 'old', kind: 'FACT', text: 'old' }], evidence: [] };
  h.api.setData(previous);
  h.api.KOinit();
  const originalSetItem = h.context.localStorage.setItem;
  h.context.localStorage.setItem = () => { throw new Error('quota exceeded'); };
  await runKoImport(h, validImport);
  h.context.localStorage.setItem = originalSetItem;
  assert.equal(h.api.getData().project.name, 'Old');
  assert.equal(h.api.getData().knowledge.length, 1);
  assert.equal(h.api.getData().knowledge[0].text, 'old');
  assert.equal(h.reloads.length, 0);
  assert.ok(h.alerts.some(message => /Импорт не выполнен/.test(message)));
});

test('apply failure with recovered storage restores previous persisted data', async () => {
  const h = createHarness({ confirmResult: true });
  const previous = { meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [{ id: 'old', kind: 'FACT', text: 'old' }], evidence: [] };
  h.api.setData(previous);
  h.api.KOpersist();
  h.api.KOinit();
  const originalSetItem = h.context.localStorage.setItem;
  let calls = 0;
  h.context.localStorage.setItem = (key, value) => {
    calls += 1;
    if (calls === 1) throw new Error('quota exceeded');
    return originalSetItem(key, value);
  };
  await runKoImport(h, validImport);
  h.context.localStorage.setItem = originalSetItem;
  assert.equal(h.api.getData().project.name, 'Old');
  const stored = JSON.parse(h.storage.get('sarcophagus-knowledge-os'));
  assert.equal(stored.project.name, 'Old');
  assert.equal(stored.knowledge[0].text, 'old');
  assert.equal(h.reloads.length, 0);
  assert.ok(h.alerts.some(message => /Импорт не выполнен/.test(message)));
});

test('verify failure restores previous persisted data and blocks reload', async () => {
  const h = createHarness({ confirmResult: true });
  const previous = { meta: { createdAt: 'x', updatedAt: 'x' }, project: { name: 'Old' }, modules: [], knowledge: [{ id: 'old', kind: 'FACT', text: 'old' }], evidence: [] };
  h.api.setData(previous);
  h.api.KOpersist();
  h.api.KOinit();
  const originalGetItem = h.context.localStorage.getItem;
  let reads = 0;
  h.context.localStorage.getItem = key => {
    reads += 1;
    if (reads === 1) return 'tampered';
    return originalGetItem(key);
  };
  await runKoImport(h, validImport);
  h.context.localStorage.getItem = originalGetItem;
  assert.equal(h.api.getData().project.name, 'Old');
  const stored = JSON.parse(h.storage.get('sarcophagus-knowledge-os'));
  assert.equal(stored.project.name, 'Old');
  assert.equal(h.reloads.length, 0);
  assert.ok(h.alerts.some(message => /Импорт не выполнен/.test(message)));
});
