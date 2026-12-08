import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProject, createKnowledge, createEvidence, createRelationship, DomainRegistry, createPortableZip, parsePortableZip, inspectPortableZip, IndexedDbWorkspace, WORKSPACE_DB_NAME, validateProject } from '../src/universal-core/index.mjs';
import { FakeIndexedDB } from './helpers/fake-indexeddb.mjs';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const require = createRequire(import.meta.url);
const JSZip = require('../docs-app/vendor/jszip-3.10.1/jszip.min.js');
const now = '2026-11-26T12:00:00.000Z';
const owner = { origin: 'USER_INPUT', actorType: 'HUMAN', actorId: 'workspace-test' };
function project(name = 'Workspace test', id) {
  const value = createProject({ name, id, domains: [{ id: 'user/unknown-fieldwork', version: '1.0.0', metadata: { displayName: 'Unknown fieldwork' } }], description: 'Isolated persistent fixture.', objectives: ['preserve records'], context: { test: true }, now });
  const record = createKnowledge(value, { title: 'Sample observation', content: 'A sample observation.', kind: 'custom/observation', provenance: owner, now, requiresEvidence: true });
  const evidence = createEvidence(value, { type: 'FIELD_NOTE', source: { uri: 'urn:test:field-note' }, description: 'Collected in a controlled test fixture.', provenance: owner, now });
  createRelationship(value, { source: { entityType: 'EVIDENCE', id: evidence.id }, target: { entityType: 'KNOWLEDGE', id: record.id }, type: 'SUPPORTS', provenance: owner, now });
  return value;
}

test('IndexedDB adapter creates, lists, loads, saves with revision checks, archives and restores without deletion', async () => {
  const fake = new FakeIndexedDB();
  const workspace = new IndexedDbWorkspace({ indexedDB: fake });
  const first = project();
  const created = await workspace.create(first);
  assert.equal(created.revision, 1);
  assert.equal(workspace.databaseName, WORKSPACE_DB_NAME);
  assert.deepEqual((await workspace.list()).map(row => row.id), [first.project.id]);
  assert.deepEqual((await workspace.load(first.project.id)).data, first);
  const changed = structuredClone(first); changed.project.description = 'Edited safely.'; changed.project.updatedAt = '2026-11-26T12:05:00.000Z';
  const saved = await workspace.save(changed, { expectedRevision: 1 });
  assert.equal(saved.revision, 2);
  await assert.rejects(workspace.save(first, { expectedRevision: 1 }), /revision conflict/);
  const interrupted = structuredClone(changed); interrupted.project.name = 'Should not be committed';
  fake.failNextPut = true;
  await assert.rejects(workspace.save(interrupted, { expectedRevision: 2 }), /Injected interrupted write/);
  const afterFailure = await workspace.load(first.project.id);
  assert.equal(afterFailure.revision, 2);
  assert.equal(afterFailure.data.project.name, 'Workspace test');
  const archived = await workspace.archive(first.project.id, 2);
  assert.ok(archived.archivedAt);
  assert.equal(await workspace.load(first.project.id, { includeArchived: false }), null);
  assert.equal((await workspace.list()).length, 0);
  assert.equal((await workspace.list({ includeArchived: true })).length, 1);
  const restored = await workspace.restoreArchived(first.project.id, archived.revision);
  assert.equal(restored.archivedAt, null);
  assert.equal((await workspace.load(first.project.id)).data.project.description, 'Edited safely.');
});

test('replacement requires explicit opt-in, verifies a backup first, and can roll back', async () => {
  const workspace = new IndexedDbWorkspace({ indexedDB: new FakeIndexedDB() });
  const original = project('Original');
  const current = await workspace.create(original);
  const incoming = structuredClone(original); incoming.project.name = 'Imported replacement';
  await assert.rejects(workspace.applyImport(incoming), /Duplicate project ID rejected/);
  const replaced = await workspace.applyImport(incoming, { replace: true, expectedRevision: current.revision });
  assert.ok(replaced.backupId);
  assert.equal((await workspace.load(original.project.id)).data.project.name, 'Imported replacement');
  const backups = await workspace.listBackups(original.project.id);
  assert.equal(backups.length, 1);
  assert.deepEqual(backups[0].data, original);
  const rollback = await workspace.rollbackImport(backups[0].id, { expectedRevision: replaced.revision });
  assert.equal(rollback.data.project.name, 'Original');
  assert.equal(rollback.revision, replaced.revision + 1);
});

test('failed replacement aborts writes and leaves both original data and recovery backup intact', async () => {
  const fake = new FakeIndexedDB();
  const workspace = new IndexedDbWorkspace({ indexedDB: fake });
  const original = project('Failure-safe original');
  const row = await workspace.create(original);
  const replacement = structuredClone(original); replacement.project.name = 'Must not replace';
  fake.failNextPut = true;
  await assert.rejects(workspace.applyImport(replacement, { replace: true, expectedRevision: row.revision }), /Injected interrupted write/);
  assert.equal((await workspace.load(original.project.id)).data.project.name, 'Failure-safe original');
  assert.equal((await workspace.listBackups(original.project.id)).length, 1);
});

test('workspace backup is validated and restored atomically into an empty workspace; duplicate IDs reject', async () => {
  const source = new IndexedDbWorkspace({ indexedDB: new FakeIndexedDB() });
  const backupA = project('Backup A');
  const createdA = await source.create(backupA);
  const replacement = structuredClone(backupA); replacement.project.name = 'Backup A current';
  await source.applyImport(replacement, { replace: true, expectedRevision: createdA.revision });
  await source.create(project('Backup B'));
  const backup = await source.exportBackup();
  const target = new IndexedDbWorkspace({ indexedDB: new FakeIndexedDB() });
  const preview = await target.previewBackup(backup);
  assert.equal(preview.valid, true);
  assert.equal(preview.canApply, true);
  assert.equal(await target.restoreBackup(backup), 2);
  assert.equal((await target.list()).length, 2);
  assert.equal((await target.listBackups(backupA.project.id)).length, 1);
  assert.equal((await target.previewBackup(backup)).canApply, false);
  await assert.rejects(target.restoreBackup(backup), /conflicts with existing/);
  assert.equal((await target.list()).length, 2);
  assert.equal((await target.previewBackup('{"__proto__":{"polluted":true}}')).valid, false);
  assert.equal({}.polluted, undefined);
});

test('IndexedDB persistence enforces the active project domain validation rules', async () => {
  const workspace = new IndexedDbWorkspace({ indexedDB: new FakeIndexedDB(), registry: projectData => {
    const scoped = new DomainRegistry();
    for (const domain of projectData.project.domains) if (domain.id === 'user/validated-domain') scoped.register({ id: domain.id, version: domain.version, validateMetadata: metadata => metadata.required ? [] : ['required metadata is missing'] });
    return scoped;
  } });
  const candidate = project('Domain validation');
  candidate.project.domains = [{ id: 'user/validated-domain', version: '1.0.0', metadata: {} }];
  await assert.rejects(workspace.create(candidate), /required metadata is missing/);
  candidate.project.domains[0].metadata.required = true;
  assert.equal((await workspace.create(candidate)).id, candidate.project.id);
});

test('local JSZip 3.10.1 produces and parses a verified four-file archive', async () => {
  assert.equal(JSZip.version, '3.10.1');
  const source = project('Portable workspace');
  const domainRegistry = new DomainRegistry();
  domainRegistry.register({ id: source.project.domains[0].id, version: '1.0.0', relationshipTypes: [{ type: 'field/observed-during', sourceTypes: ['EVIDENCE'], targetTypes: ['KNOWLEDGE'] }] });
  const evidence = source.evidence[0], record = source.records[0];
  createRelationship(source, { source: { entityType: 'EVIDENCE', id: evidence.id }, target: { entityType: 'KNOWLEDGE', id: record.id }, type: 'field/observed-during', provenance: owner, now });
  source.extensionAddedLater = { retained: ['unknown structured value'] };
  const bytes = await createPortableZip(source, JSZip, { outputType: 'uint8array', registry: domainRegistry });
  const inspection = inspectPortableZip(bytes);
  assert.equal(inspection.entries.length, 4);
  const parsed = await parsePortableZip(bytes, JSZip, { registry: domainRegistry });
  assert.equal(parsed.preview.valid, true);
  assert.deepEqual(parsed.project, source);
  assert.deepEqual([...parsed.files.keys()].sort(), ['FULL_SARCOPHAGUS.md', 'KNOWLEDGE_CORE.json', 'README.txt', 'SHORT_CAPSULE.md'].sort());
  assert.ok(parsed.project.relationships.some(rel => rel.type === 'field/observed-during'));
  assert.deepEqual(parsed.project.extensionAddedLater, { retained: ['unknown structured value'] });
});

test('ZIP validation rejects traversal, unsupported compression, bad CRC, wrong entry count and oversized input', async () => {
  const source = project();
  const zip = new JSZip();
  const { generatePortableSarcophagus } = await import('../src/universal-core/portable.mjs');
  for (const [name, content] of generatePortableSarcophagus(source)) zip.file(name, content);
  const valid = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const traversal = new JSZip();
  for (const [name, content] of generatePortableSarcophagus(source)) traversal.file(name === 'README.txt' ? '../README.txt' : name, content, { createFolders: false });
  const badPath = await traversal.generateAsync({ type: 'uint8array' });
  assert.throws(() => inspectPortableZip(badPath), /unexpected archive path/);
  const duplicateName = valid.slice();
  const duplicateView = new DataView(duplicateName.buffer, duplicateName.byteOffset, duplicateName.byteLength);
  let duplicateEocd = -1;
  for (let i = duplicateName.length - 22; i >= Math.max(0, duplicateName.length - 65_557); i--) if (duplicateView.getUint32(i, true) === 0x06054b50) { duplicateEocd = i; break; }
  let entryCursor = duplicateView.getUint32(duplicateEocd + 16, true);
  const entries = duplicateView.getUint16(duplicateEocd + 10, true);
  for (let i = 0; i < entries; i++) {
    const nameLength = duplicateView.getUint16(entryCursor + 28, true);
    const extraLength = duplicateView.getUint16(entryCursor + 30, true);
    const commentLength = duplicateView.getUint16(entryCursor + 32, true);
    const name = new TextDecoder().decode(duplicateName.subarray(entryCursor + 46, entryCursor + 46 + nameLength));
    if (name === 'KNOWLEDGE_CORE.json') duplicateName.set(new TextEncoder().encode('FULL_SARCOPHAGUS.md'), entryCursor + 46);
    entryCursor += 46 + nameLength + extraLength + commentLength;
  }
  assert.throws(() => inspectPortableZip(duplicateName), /duplicate archive entry/);
  const badMethod = valid.slice();
  const view = new DataView(badMethod.buffer, badMethod.byteOffset, badMethod.byteLength);
  let central = -1;
  for (let i = 0; i < badMethod.length - 4; i++) if (view.getUint32(i, true) === 0x02014b50) { central = i; break; }
  let local = -1;
  for (let i = 0; i < badMethod.length - 4; i++) if (view.getUint32(i, true) === 0x04034b50) { local = i; break; }
  view.setUint16(central + 10, 12, true); view.setUint16(local + 8, 12, true);
  assert.throws(() => inspectPortableZip(badMethod), /compression method 12/);
  const badCrc = valid.slice();
  const crcView = new DataView(badCrc.buffer, badCrc.byteOffset, badCrc.byteLength);
  const crcChange = crcView.getUint32(central + 16, true) ^ 1;
  const badCrcLocalOffset = crcView.getUint32(central + 42, true);
  crcView.setUint32(central + 16, crcChange, true);
  crcView.setUint32(badCrcLocalOffset + 14, crcChange, true);
  await assert.rejects(parsePortableZip(badCrc, JSZip), /CRC32 mismatch/);
  const oneEntry = new JSZip(); oneEntry.file('README.txt', 'not a portable package');
  const wrongCount = await oneEntry.generateAsync({ type: 'uint8array' });
  assert.throws(() => inspectPortableZip(wrongCount), /expected exactly/);
  const malformedPackage = new JSZip();
  for (const [name, content] of generatePortableSarcophagus(source)) malformedPackage.file(name, name === 'KNOWLEDGE_CORE.json' ? '{broken json' : content);
  const malformedBytes = await malformedPackage.generateAsync({ type: 'uint8array' });
  await assert.rejects(parsePortableZip(malformedBytes, JSZip), /Malformed project JSON/);
  assert.throws(() => inspectPortableZip(valid, { archiveBytes: 1, entries: 4, entryBytes: 12_000_000, totalBytes: 24_000_000 }), /archive size limit/);
  assert.throws(() => inspectPortableZip(valid, { archiveBytes: 50_000_000, entries: 4, entryBytes: 1, totalBytes: 24_000_000 }), /entry size limit/);
  assert.throws(() => inspectPortableZip(new Uint8Array([1, 2, 3])), /end-of-central-directory/);
});

test('isolated workbench uses text-based rendering and local assets only', async () => {
  const html = await readFile(resolve(root, 'docs-app/universal-constructor.html'), 'utf8');
  const js = await readFile(resolve(root, 'docs-app/universal-constructor.js'), 'utf8');
  const css = await readFile(resolve(root, 'docs-app/universal-constructor.css'), 'utf8');
  const adapter = await readFile(resolve(root, 'src/universal-core/indexeddb-adapter.mjs'), 'utf8');
  const legacy = await readFile(resolve(root, 'docs-app/constructor-v2.js'), 'utf8');
  const mainHtml = await readFile(resolve(root, 'docs-app/index.html'), 'utf8');
  assert.ok(html.includes('vendor/jszip-3.10.1/jszip.min.js'));
  assert.ok(html.includes('href="assets/favicon.png"'));
  assert.ok(html.includes('src="universal-constructor.js"'));
  assert.ok(mainHtml.includes('href="universal-constructor.html"'));
  assert.ok(!/https?:\/\//i.test(html + js + css));
  assert.ok(!js.includes('.innerHTML'));
  assert.ok(js.includes('.textContent'));
  assert.match(js, /availableWithoutProject = \['dashboard', 'portability'\]/);
  assert.match(js, /status: 'VERIFIED', authority: \{ type: 'HUMAN', id: verifier\.trim\(\) \}, reviewedAt: now\(\)/);
  assert.ok(adapter.includes(WORKSPACE_DB_NAME));
  assert.ok(!adapter.includes('localStorage'));
  assert.ok(!js.includes('sarcophagus_draft_v2') && !js.includes('sarcophagus-knowledge-os'));
  assert.ok(!legacy.includes('universal-constructor'));
  assert.match(await readFile(resolve(root, 'scripts/serve.mjs'), 'utf8'), /\.mjs':'text\/javascript/);
});
