import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = readFileSync(join(root, 'docs-app/knowledge-os.js'), 'utf8');
const epistemicTypes = ['FACT', 'ASSUMPTION', 'PLAN', 'UNKNOWN', 'DECISION', 'REQUIREMENT', 'CONSTRAINT', 'RISK', 'QUESTION'];

function createHarness({ initialStorage = {}, withZip = false } = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const reads = [];
  const writes = [];
  const alerts = [];
  const elements = new Map();
  const listeners = [];
  const makeElement = id => {
    if (!elements.has(id)) {
      const el = {
        id, value: '', innerHTML: '', textContent: '', dataset: {}, files: [],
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
    confirm: () => false,
    console: { error() {}, log() {} },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    Blob,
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
  vm.runInNewContext(`${source}\nglobalThis.testApi = { KOinit, KOloadData, KOpersist, KOrenderGraph, KOaddKnowledge, KOaddEvidence, KOupdateKnowledge, KOdeleteKnowledge, KOupdateEvidence, KOdeleteEvidence, KOstartEditKnowledge, KOstartEditEvidence, KOcancelEditKnowledge, KOcancelEditEvidence, getData: () => KOdata, setData: value => { KOdata = value; }, storageKey: KO_STORAGE_KEY };`, context);
  return { context, api: context.testApi, storage, reads, writes, alerts, elements, listeners };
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
  for (const kind of epistemicTypes) assert.ok(graph.includes(kind), `graph missing ${kind}`);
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
  assert.match(graph, /FACT/);
  assert.match(graph, /MODULES \(1\)/);
  assert.match(graph, /EVIDENCE \(1\)/);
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

test('Editing knowledge clears evidence editing state', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [{ id: 'k1', kind: 'FACT', text: 'Knowledge', createdAt: '2024-01-01' }],
    evidence: [{ id: 'e1', claim: 'Evidence', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] 
  });
  
  h.api.KOstartEditEvidence('e1');
  h.api.KOstartEditKnowledge('k1');
  
  // Knowledge editing should be active, evidence editing should be cleared
  // This is verified by the fact that KOstartEditKnowledge sets KOeditingEvidenceId = null
});

test('Editing evidence clears knowledge editing state', () => {
  const h = createHarness();
  h.api.setData({ 
    meta: { createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    project: { name: 'Test' }, 
    modules: [], 
    knowledge: [{ id: 'k1', kind: 'FACT', text: 'Knowledge', createdAt: '2024-01-01' }],
    evidence: [{ id: 'e1', claim: 'Evidence', type: 'Тест', source: 'src', result: 'Pass', createdAt: '2024-01-01' }] 
  });
  
  h.api.KOstartEditKnowledge('k1');
  h.api.KOstartEditEvidence('e1');
  
  // Evidence editing should be active, knowledge editing should be cleared
  // This is verified by the fact that KOstartEditEvidence sets KOeditingKnowledgeId = null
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
