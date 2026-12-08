import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createId, createProject, createKnowledge, createEvidence, createRelationship, updateRelationship, validateProject, serializeProject, restoreProject, graphEdges, resolveActionDueAt, DomainRegistry, assessQuality, generatePortableSarcophagus, restorePortableSarcophagus, previewPortableSarcophagus, LEGACY_KNOWLEDGE_KINDS } from '../src/universal-core/index.mjs';
import { DOMAIN_PROJECT_FIXTURES, EXAMPLE_DOMAINS, ACTION_FIXTURES, applyActionFixture } from '../src/universal-core/domain-packs/examples.mjs';

const at = '2026-01-15T12:00:00.000Z';
const human = { origin: 'USER_INPUT', actorType: 'HUMAN', actorId: 'test-owner' };
function fixture(name = 'test', domains = []) {
  const p = createProject({ id: randomUUID(), name, description: `Fixture ${name}`, domains, objectives: ['preserve meaning'], context: { independent: true }, now: at });
  const k = createKnowledge(p, { content: 'A reviewed measurement is recorded.', kind: 'FACT', provenance: human, verification: { status: 'VERIFIED', authority: { type: 'HUMAN', id: 'test-owner' }, reviewedAt: at }, now: at, requiresEvidence: true, customField: { retained: ['opaque'] } });
  const e = createEvidence(p, { type: 'OBSERVATION', source: { uri: 'urn:test:measurement' }, description: 'Original sample notes', provenance: human, contentHash: 'sha256:example', now: at });
  createRelationship(p, { source: { entityType: 'EVIDENCE', id: e.id }, target: { entityType: 'KNOWLEDGE', id: k.id }, type: 'SUPPORTS', provenance: human, now: at });
  return { p, k, e };
}

test('canonical projects validate, require secure UUIDv4 IDs and preserve project identity', () => {
  const { p } = fixture();
  assert.match(p.project.id, /^[0-9a-f]{8}-[0-9a-f-]{27}$/i);
  assert.equal(validateProject(p).valid, true);
  assert.throws(() => createId({}), /Secure UUIDv4/);
  assert.equal(validateProject({ ...p, project: { ...p.project, id: 'not-a-uuid' } }).valid, false);
});

test('all legacy classifications remain supported while custom types remain open', () => {
  const { p } = fixture();
  for (const kind of LEGACY_KNOWLEDGE_KINDS) {
    const { p: project } = fixture(`kind-${kind}`);
    project.records[0].kind = kind;
    assert.equal(validateProject(project).valid, true, kind);
  }
  p.records[0].kind = 'climate.archive/observation-v2';
  assert.equal(validateProject(p).valid, true);
});

test('verification, provenance and approval authority remain separate; AI cannot verify', () => {
  const { p } = fixture();
  p.records[0].verification = { status: 'UNVERIFIED' };
  p.records[0].provenance = { origin: 'AI_SUGGESTION', actorType: 'AI' };
  assert.equal(validateProject(p).valid, true);
  p.records[0].verification = { status: 'VERIFIED', authority: { type: 'HUMAN', id: 'reviewer' }, reviewedAt: at };
  assert.equal(validateProject(p).valid, true, 'explicit human verification may review an AI suggestion');
  p.records[0].verification = { status: 'VERIFIED' };
  assert.ok(validateProject(p).errors.some(x => x.includes('requires human or trusted external authority')));
  p.records[0].verification = { status: 'SUPPORTED' };
  assert.ok(validateProject(p).errors.some(x => x.includes('requires authorized review')));
  p.records[0].provenance = human;
  p.records[0].verification = { status: 'VERIFIED' };
  assert.ok(validateProject(p).errors.some(x => x.includes('requires human or trusted external authority')));
});

test('domain registry validates packs, rejects duplicate IDs and preserves unknown/unsupported extensions', () => {
  const registry = new DomainRegistry();
  for (const domain of EXAMPLE_DOMAINS) registry.register(domain);
  assert.equal(registry.list().length, 5);
  assert.throws(() => registry.register(EXAMPLE_DOMAINS[0]), /Duplicate domain/);
  const bad = fixture('bad metadata', [{ id: 'research.scientific', version: '1.0.0', metadata: {} }]).p;
  assert.ok(validateProject(bad, { registry }).errors.some(x => x.includes('methodology is required')));
  const unknown = fixture('unknown domain', [{ id: 'new.domain/not-known', version: '7.2', metadata: { opaque: { keep: true } } }]).p;
  const result = validateProject(unknown, { registry });
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some(x => x.includes('unknown domain')));
  unknown.project.domains[0] = { id: 'research.scientific', version: '9.0', metadata: { custom: true } };
  assert.ok(validateProject(unknown, { registry }).warnings.some(x => x.includes('unsupported version')));
});

test('one project can carry multiple independently validated domains and isolated metadata', () => {
  const registry = new DomainRegistry();
  registry.register({ id: 'agriculture.v1', version: '1.0.0', validateMetadata: value => value.crop ? [] : ['crop required'] });
  registry.register({ id: 'sensor.network.v1', version: '2.0.0', validateMetadata: value => value.protocol ? [] : ['protocol required'] });
  const { p } = fixture('Cross-domain project', [
    { id: 'agriculture.v1', version: '1.0.0', metadata: { crop: 'barley', soil: 'clay' } },
    { id: 'sensor.network.v1', version: '2.0.0', metadata: { protocol: 'mesh', nodes: 14 } }
  ]);
  assert.equal(validateProject(p, { registry }).valid, true);
  assert.deepEqual(restoreProject(serializeProject(p, { registry }), { registry }).project.domains, p.project.domains);
});

test('six independent domain fixtures and a newly registered seventh domain share the same core', () => {
  const registry = new DomainRegistry();
  for (const domain of EXAMPLE_DOMAINS) registry.register(domain);
  const projects = DOMAIN_PROJECT_FIXTURES.map((item, index) => {
    const domains = item.domain ? [item.domain] : [];
    const { p, k, e } = fixture(item.name, domains);
    p.project.objectives = [item.objective];
    p.project.context = { fixtureIndex: index };
    p.extensions[`fixture.${index}`] = { payload: { domain: item.domain?.id ?? 'unassigned' } };
    return { p, k, e };
  });
  registry.register({ id: 'synthetic.unfamiliar/v1', version: '1.0.0', validateMetadata: x => x.newField === 'accepted' ? [] : ['newField required'], relationshipTypes: [{ type: 'synthetic.unfamiliar/observed-with', sourceTypes: ['EVIDENCE'], targetTypes: ['KNOWLEDGE'] }] });
  const synthetic = fixture('Seventh unknown synthetic domain', [{ id: 'synthetic.unfamiliar/v1', version: '1.0.0', metadata: { newField: 'accepted', unique: ['x'] } }]);
  synthetic.p.extensions['synthetic.unfamiliar/v1'] = { newShape: { measurements: [1, 2, 3] } };
  createRelationship(synthetic.p, { source: { entityType: 'EVIDENCE', id: synthetic.e.id }, target: { entityType: 'KNOWLEDGE', id: synthetic.k.id }, type: 'synthetic.unfamiliar/observed-with', provenance: human, now: at });
  projects.push(synthetic);
  const restored = projects.map(({ p }) => restoreProject(serializeProject(p, { registry }), { registry }));
  assert.equal(restored.length, 7);
  for (const project of restored) {
    assert.equal(project.formatId, projects[0].p.formatId);
    assert.equal(validateProject(project, { registry }).valid, true);
    assert.equal(project.records.length, 1);
    assert.equal(project.evidence.length, 1);
    assert.equal(project.relationships.length, project === restored[6] ? 2 : 1);
  }
  assert.deepEqual(restored[6].project.domains[0].metadata, { newField: 'accepted', unique: ['x'] });
  assert.deepEqual(restored[6].extensions['synthetic.unfamiliar/v1'], { newShape: { measurements: [1, 2, 3] } });
  assert.equal(validateProject(synthetic.p, { registry }).valid, true);
  assert.ok(graphEdges(synthetic.p, { registry }).some(edge => edge.type === 'synthetic.unfamiliar/observed-with'));
  assert.ok(restored[6].relationships.some(edge => edge.type === 'synthetic.unfamiliar/observed-with'));
  assert.deepEqual(restored[0].project.context, { fixtureIndex: 0 });
  assert.deepEqual(restored[1].project.context, { fixtureIndex: 1 });
});

test('action fixtures produce valid project-owned actions including DONE lifecycle', () => {
  const { p, k } = fixture();
  const open = applyActionFixture(p, ACTION_FIXTURES[0], { id: randomUUID(), now: at });
  const done = applyActionFixture(p, ACTION_FIXTURES[1], { id: randomUUID(), now: at });
  assert.equal(validateProject(p).valid, true);
  assert.equal(open.status, 'OPEN');
  assert.equal(done.status, 'DONE');
  assert.equal(p.actions.length, 2);
  assert.ok(p.actions.every(action => action.id && action.title && action.status && action.provenance));
  createRelationship(p, { source: { entityType: 'ACTION', id: done.id }, target: { entityType: 'KNOWLEDGE', id: k.id }, type: 'IMPLEMENTS', provenance: human, now: at });
  const check = validateProject(p);
  assert.equal(check.valid, true, check.errors.join('; '));
  const roundTrip = restoreProject(serializeProject(p));
  assert.equal(roundTrip.actions.length, 2);
  assert.equal(roundTrip.actions.find(action => action.id === done.id).status, 'DONE');
});

test('resolveActionDueAt preserves unsupported imported values and allows explicit set/clear', () => {
  // Standard YYYY-MM-DD round-trips through the date input
  assert.deepEqual(resolveActionDueAt({ originalDueAt: '2026-03-15', inputValue: '2026-03-15' }), { dueAt: '2026-03-15', cleared: false });
  // Unsupported imported format is preserved when the input stays empty
  const preserved = resolveActionDueAt({ originalDueAt: 'March 15, 2026', inputValue: '' });
  assert.equal(preserved.dueAt, 'March 15, 2026');
  assert.equal(preserved.preservedUnsupported, true);
  // Editing another field while the unsupported value is untouched keeps it
  assert.equal(resolveActionDueAt({ originalDueAt: '2026-03-15T10:30:00Z', inputValue: '' }).dueAt, '2026-03-15T10:30:00Z');
  // Explicit replacement via the date input wins over the stored value
  assert.equal(resolveActionDueAt({ originalDueAt: 'March 15, 2026', inputValue: '2026-04-01' }).dueAt, '2026-04-01');
  // Clearing a representable date by emptying the input yields null
  assert.equal(resolveActionDueAt({ originalDueAt: '2026-03-15', inputValue: '' }).dueAt, null);
  // Explicit clear checkbox always yields null, even for unsupported values
  assert.deepEqual(resolveActionDueAt({ originalDueAt: 'March 15, 2026', inputValue: '', clearRequested: true }), { dueAt: null, cleared: true });
  // Null/empty originals stay null
  assert.equal(resolveActionDueAt({ originalDueAt: null, inputValue: '' }).dueAt, null);
  assert.equal(resolveActionDueAt({ originalDueAt: '', inputValue: '' }).dueAt, null);
  // New actions with no original behave like before
  assert.equal(resolveActionDueAt({ originalDueAt: null, inputValue: '2026-05-01' }).dueAt, '2026-05-01');
});

test('action fixtures reject invalid action shapes through project validation', () => {
  const { p } = fixture();
  applyActionFixture(p, ACTION_FIXTURES[2], { id: randomUUID(), now: at });
  p.actions.push({ id: randomUUID(), title: '', status: 'OPEN', provenance: human, createdAt: at, updatedAt: at });
  const check = validateProject(p);
  assert.equal(check.valid, false);
  assert.ok(check.errors.some(error => error.includes('actions[')));
});

test('relationship integrity validates endpoints and graph exposes only validated stored edges', () => {
  const { p, e, k } = fixture();
  p.relationships.push({ ...p.relationships[0], id: randomUUID(), validation: 'DRAFT' });
  assert.equal(graphEdges(p).length, 1);
  p.relationships.push({ ...p.relationships[0], id: randomUUID(), target: { entityType: 'KNOWLEDGE', id: randomUUID() } });
  assert.ok(validateProject(p).errors.some(x => x.includes('dangling or mistyped endpoint')));
  const duplicate = fixture();
  duplicate.p.evidence.push({ ...duplicate.e, id: duplicate.k.id });
  assert.ok(validateProject(duplicate.p).errors.some(x => x.includes('duplicate identifier')));
  assert.equal(e.status, 'ACTIVE');
});

test('evidence lifecycle and the six quality dimensions stay independent', () => {
  const { p, e, k } = fixture();
  const first = assessQuality(p);
  assert.equal(first.evidenceCoverage.ratio, 1);
  assert.equal(first.verificationCoverage.ratio, 1);
  assert.equal(first.contradictionStatus.count, 0);
  assert.equal(first.recoveryReadiness.status, 'NOT_READY');
  e.status = 'WITHDRAWN'; e.statusChangedAt = at; e.statusReason = 'Source was retracted by its publisher.';
  const second = assessQuality(p);
  assert.equal(second.evidenceCoverage.ratio, 0);
  assert.ok(second.verificationCoverage.reviewRequiredRecordIds.includes(k.id));
  assert.equal(k.verification.status, 'VERIFIED');
  createRelationship(p, { source: { entityType: 'KNOWLEDGE', id: k.id }, target: { entityType: 'KNOWLEDGE', id: randomUUID() }, type: 'CONTRADICTS', provenance: human, now: at });
  assert.ok(validateProject(p).errors.some(x => x.includes('dangling')));
  p.relationships.pop();
  const other = createKnowledge(p, { content: 'Conflicting proposition.', kind: 'FACT', provenance: human, now: at });
  createRelationship(p, { source: { entityType: 'KNOWLEDGE', id: k.id }, target: { entityType: 'KNOWLEDGE', id: other.id }, type: 'CONTRADICTS', provenance: human, now: at });
  assert.equal(assessQuality(p).contradictionStatus.count, 1);
  p.project.description = '';
  assert.ok(assessQuality(p).structuralCompleteness.score < first.structuralCompleteness.score);
  assert.equal(k.verification.status, 'VERIFIED');
});

test('custom domain classifications can opt out of verification coverage without changing the core', () => {
  const { p } = fixture('Custom quality classification');
  p.records[0].kind = 'marine/forecast-hypothesis';
  p.records[0].verification = { status: 'UNVERIFIED' };
  assert.equal(assessQuality(p, { classifications: [{ id: 'marine/forecast-hypothesis', verificationEligible: true }] }).verificationCoverage.denominator, 1);
  assert.equal(assessQuality(p, { classifications: [{ id: 'marine/forecast-hypothesis', verificationEligible: false }] }).verificationCoverage.denominator, 0);
});

test('portable package has exactly four files and round-trip retains semantic fields', () => {
  const { p } = fixture('Portable <example>');
  p.extensions['research.example/v1'] = { futureField: { opaque: true } };
  const files = generatePortableSarcophagus(p);
  assert.deepEqual([...files.keys()].sort(), ['FULL_SARCOPHAGUS.md', 'KNOWLEDGE_CORE.json', 'README.txt', 'SHORT_CAPSULE.md'].sort());
  assert.match(files.get('SHORT_CAPSULE.md'), /Portable &lt;example&gt;/);
  assert.match(files.get('FULL_SARCOPHAGUS.md'), /Verification: VERIFIED/);
  assert.match(files.get('FULL_SARCOPHAGUS.md'), /"contentHash": "sha256:example"/);
  const preview = previewPortableSarcophagus(files);
  assert.equal(preview.valid, true);
  assert.equal(preview.canApply, false);
  const restored = restorePortableSarcophagus(files);
  assert.deepEqual(restored, p);
  assert.throws(() => restorePortableSarcophagus(new Map([['KNOWLEDGE_CORE.json', '{}']])), /exactly four/);
  assert.equal(previewPortableSarcophagus(new Map()).valid, false);
});

test('unknown fields round-trip; prototype-pollution keys and malicious markup are inert/rejected', () => {
  const { p } = fixture();
  p.unrecognizedTopLevel = { futureShape: [1, { text: '<svg onload=alert(1)>' }] };
  p.project.context.hostile = '</text><foreignObject><script>globalThis.pwned=true</script></foreignObject>';
  const raw = serializeProject(p);
  const restored = restoreProject(raw);
  assert.deepEqual(restored.unrecognizedTopLevel, p.unrecognizedTopLevel);
  const files = generatePortableSarcophagus(restored);
  assert.ok(files.get('KNOWLEDGE_CORE.json').includes('<svg onload=alert(1)>'));
  assert.ok(files.get('FULL_SARCOPHAGUS.md').includes('&lt;/text&gt;'));
  assert.equal({}.pwned, undefined);
  const polluted = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.ok(validateProject(polluted).errors.some(x => x.includes('unsafe property name')));
  assert.equal(validateProject({ ...p, records: [null] }).valid, false);
  assert.equal({}.polluted, undefined);
  assert.throws(() => restoreProject('{"formatId":'), /Malformed/);
  assert.throws(() => restoreProject(' '.repeat(20_000_001)), /oversized/);
});

test('URLs are not executed by the core and unsafe schemes are not emitted as Markdown links', () => {
  const { p } = fixture();
  p.evidence[0].source = { uri: 'javascript:alert(1)' };
  const files = generatePortableSarcophagus(p);
  assert.ok(!files.get('FULL_SARCOPHAGUS.md').includes(']('));
  assert.match(files.get('KNOWLEDGE_CORE.json'), /javascript:alert/);
});

test('relationship edit preserves validation state across DRAFT, REJECTED and VALIDATED', () => {
  const { p } = fixture();
  const rel = p.relationships[0];
  for (const state of ['DRAFT', 'REJECTED', 'VALIDATED']) {
    rel.validation = state;
    updateRelationship(p, rel.id, { description: 'edited description' });
    const updated = p.relationships.find(item => item.id === rel.id);
    assert.equal(updated.validation, state);
    assert.equal(updated.description, 'edited description');
    const restored = restoreProject(serializeProject(p));
    assert.equal(restored.relationships.find(item => item.id === rel.id).validation, state);
  }
});

test('relationship edit preserves identity, endpoints, type and unknown extensions', () => {
  const { p } = fixture();
  const rel = p.relationships[0];
  rel.extensions = { customAudit: { owner: 'test', revision: 3 }, nested: { deep: { keep: [1, 2] } } };
  const before = structuredClone(rel);
  updateRelationship(p, rel.id, { description: 'new description only' });
  const after = p.relationships.find(item => item.id === rel.id);
  assert.equal(after.id, before.id);
  assert.deepEqual(after.source, before.source);
  assert.deepEqual(after.target, before.target);
  assert.equal(after.type, before.type);
  assert.equal(after.validation, before.validation);
  assert.deepEqual(after.extensions, before.extensions);
  assert.deepEqual(after.provenance, before.provenance);
  assert.equal(after.createdAt, before.createdAt);
  assert.equal(after.description, 'new description only');
  assert.throws(() => updateRelationship(p, randomUUID(), { description: 'x' }), /Unknown relationship/);
});

test('relationship provenance is preserved verbatim unless explicitly replaced', () => {
  const { p } = fixture();
  const rel = p.relationships[0];
  const prov = { origin: 'USER_INPUT', actorType: 'HUMAN', actorId: 'local-user', source: { description: 'User supplied relationship' } };
  rel.provenance = prov;
  updateRelationship(p, rel.id, { description: 'desc only' });
  assert.deepEqual(p.relationships.find(item => item.id === rel.id).provenance, prov);
  const replacement = { origin: 'IMPORTED', actorType: 'IMPORT', actorId: 'importer' };
  updateRelationship(p, rel.id, { provenance: replacement });
  assert.deepEqual(p.relationships.find(item => item.id === rel.id).provenance, replacement);
});

test('evidence field edits do not mutate stored relationship entities', () => {
  const { p, e } = fixture();
  const before = structuredClone(p.relationships);
  e.type = 'TEST'; e.description = 'edited description'; e.source = { ...(e.source ?? {}), uri: 'urn:test:edited' };
  assert.deepEqual(p.relationships, before);
  assert.equal(p.relationships.length, 1);
});

test('independently empty relationship description survives evidence edits and round-trip', () => {
  const { p, e } = fixture();
  const rel = p.relationships[0];
  rel.description = '';
  e.description = 'Evidence description changed independently.';
  assert.equal(p.relationships.find(item => item.id === rel.id).description, '');
  const restored = restoreProject(serializeProject(p));
  assert.equal(restored.relationships.find(item => item.id === rel.id).description, '');
  assert.equal(restored.evidence.find(item => item.id === e.id).description, 'Evidence description changed independently.');
});

test('graphEdges is a read-only projection preserving stored direction', () => {
  const { p, e, k } = fixture();
  const before = structuredClone(p);
  const edges = graphEdges(p);
  assert.deepEqual(p, before);
  assert.equal(edges.length, 1);
  assert.deepEqual(edges[0].source, { entityType: 'EVIDENCE', id: e.id });
  assert.deepEqual(edges[0].target, { entityType: 'KNOWLEDGE', id: k.id });
  assert.equal(edges[0].type, 'SUPPORTS');
});

test('legacy application remains isolated from the new core', async () => {
  const { readFile } = await import('node:fs/promises');
  const { fileURLToPath } = await import('node:url');
  const { resolve } = await import('node:path');
  const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
  const html = await readFile(resolve(root, 'docs-app/index.html'), 'utf8');
  const runtime = await readFile(resolve(root, 'docs-app/constructor-v2.js'), 'utf8');
  const koRuntime = await readFile(resolve(root, 'docs-app/knowledge-os.js'), 'utf8');
  assert.ok(!html.includes('universal-core/index.mjs'));
  assert.ok(!runtime.includes('universal-core'));
  assert.ok(koRuntime.includes('sarcophagus-knowledge-os'));
  assert.ok(runtime.includes('sarcophagus_draft_v2'));
});
