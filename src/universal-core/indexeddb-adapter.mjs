import { createId, validateProject } from './core.mjs';

export const WORKSPACE_DB_NAME = 'sarcophagus-universal-knowledge-workspace';
export const WORKSPACE_DB_VERSION = 1;
export const WORKSPACE_STORES = Object.freeze({ projects: 'projects', backups: 'backups' });
const BACKUP_FORMAT = 'sarcophagus.workspace-backup';

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}
function transactionResult(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'));
  });
}
const copy = value => structuredClone(value);
const sameData = (left, right) => JSON.stringify(left) === JSON.stringify(right);
function assertValid(project, options) {
  const registry = typeof options?.registry === 'function' ? options.registry(project) : options?.registry;
  const result = validateProject(project, { ...options, registry });
  if (!result.valid) throw new Error(`Invalid project: ${result.errors.join('; ')}`);
}

export class IndexedDbWorkspace {
  #factory;
  #registry;
  #databasePromise;

  constructor({ indexedDB = globalThis.indexedDB, registry, databaseName = WORKSPACE_DB_NAME } = {}) {
    if (!indexedDB || typeof indexedDB.open !== 'function') throw new Error('IndexedDB is unavailable in this environment');
    this.#factory = indexedDB;
    this.#registry = registry;
    this.databaseName = databaseName;
  }

  async open() {
    if (this.#databasePromise) return this.#databasePromise;
    this.#databasePromise = new Promise((resolve, reject) => {
      const request = this.#factory.open(this.databaseName, WORKSPACE_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(WORKSPACE_STORES.projects)) {
          const projects = db.createObjectStore(WORKSPACE_STORES.projects, { keyPath: 'id' });
          projects.createIndex('updatedAt', 'updatedAt', { unique: false });
          projects.createIndex('archivedAt', 'archivedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(WORKSPACE_STORES.backups)) {
          const backups = db.createObjectStore(WORKSPACE_STORES.backups, { keyPath: 'id' });
          backups.createIndex('projectId', 'projectId', { unique: false });
          backups.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error ?? new Error('Could not open workspace database'));
      request.onblocked = () => reject(new Error('Workspace database upgrade is blocked by another open tab'));
    }).catch(error => { this.#databasePromise = undefined; throw error; });
    return this.#databasePromise;
  }

  async #transact(storeNames, mode, operation) {
    const db = await this.open();
    const tx = db.transaction(storeNames, mode);
    const done = transactionResult(tx);
    try {
      const result = await operation(tx);
      await done;
      return result;
    } catch (error) {
      try { tx.abort(); } catch { /* transaction may already be inactive */ }
      try { await done; } catch { /* preserve the first failure */ }
      throw error;
    }
  }

  async create(project) {
    assertValid(project, { registry: this.#registry });
    const now = project.project.updatedAt;
    const row = { id: project.project.id, data: copy(project), revision: 1, archivedAt: null, updatedAt: now };
    await this.#transact([WORKSPACE_STORES.projects], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.projects).add(row)));
    const stored = await this.load(row.id);
    if (!stored || stored.revision !== row.revision || !sameData(stored.data, row.data)) {
      if (stored?.revision === row.revision) await this.#transact([WORKSPACE_STORES.projects], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.projects).delete(row.id)));
      throw new Error('Saved project verification failed; the incomplete new record was removed.');
    }
    return stored;
  }

  async save(project, { expectedRevision } = {}) {
    assertValid(project, { registry: this.#registry });
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw new Error('Saving an existing project requires its expected revision');
    const id = project.project.id;
    const result = await this.#transact([WORKSPACE_STORES.projects], 'readwrite', async tx => {
      const store = tx.objectStore(WORKSPACE_STORES.projects);
      const current = await requestResult(store.get(id));
      if (!current) throw new Error(`Project not found: ${id}`);
      if (current.archivedAt) throw new Error('Archived projects must be restored before editing');
      if (current.revision !== expectedRevision) throw new Error(`Project revision conflict: expected ${expectedRevision}, current ${current.revision}`);
      const row = { ...current, data: copy(project), revision: current.revision + 1, updatedAt: project.project.updatedAt };
      await requestResult(store.put(row));
      return { row: copy(row), previous: copy(current) };
    });
    const stored = await this.load(id);
    if (stored?.revision !== result.row.revision || !sameData(stored.data, project)) {
      const current = await this.load(id);
      if (current?.revision === result.row.revision) await this.#transact([WORKSPACE_STORES.projects], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.projects).put(result.previous)));
      throw new Error('Saved project verification failed; previous data was restored where the revision still matched.');
    }
    return stored;
  }

  async load(id, { includeArchived = true } = {}) {
    return this.#transact([WORKSPACE_STORES.projects], 'readonly', async tx => {
      const row = await requestResult(tx.objectStore(WORKSPACE_STORES.projects).get(id));
      if (!row || (!includeArchived && row.archivedAt)) return null;
      return copy(row);
    });
  }

  async list({ includeArchived = false } = {}) {
    return this.#transact([WORKSPACE_STORES.projects], 'readonly', async tx => {
      const rows = await requestResult(tx.objectStore(WORKSPACE_STORES.projects).getAll());
      return rows.filter(row => includeArchived || !row.archivedAt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(copy);
    });
  }

  async #setArchived(id, archivedAt, expectedRevision) {
    const result = await this.#transact([WORKSPACE_STORES.projects], 'readwrite', async tx => {
      const store = tx.objectStore(WORKSPACE_STORES.projects);
      const row = await requestResult(store.get(id));
      if (!row) throw new Error(`Project not found: ${id}`);
      if (row.revision !== expectedRevision) throw new Error(`Project revision conflict: expected ${expectedRevision}, current ${row.revision}`);
      if ((archivedAt !== null) === Boolean(row.archivedAt)) throw new Error(archivedAt ? 'Project is already archived' : 'Project is not archived');
      const updated = { ...row, archivedAt, revision: row.revision + 1 };
      await requestResult(store.put(updated));
      return { updated: copy(updated), previous: copy(row) };
    });
    const stored = await this.load(id);
    if (!stored || stored.revision !== result.updated.revision || stored.archivedAt !== archivedAt) {
      if (stored?.revision === result.updated.revision) await this.#transact([WORKSPACE_STORES.projects], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.projects).put(result.previous)));
      throw new Error('Project archive state verification failed; previous state was restored where possible.');
    }
    return stored;
  }

  archive(id, expectedRevision) { return this.#setArchived(id, new Date().toISOString(), expectedRevision); }
  restoreArchived(id, expectedRevision) { return this.#setArchived(id, null, expectedRevision); }

  async exportBackup() {
    const projects = await this.list({ includeArchived: true });
    const backups = await this.listBackups();
    return JSON.stringify({ backupFormat: BACKUP_FORMAT, backupVersion: 1, exportedAt: new Date().toISOString(), projects, backups }, null, 2);
  }

  async previewBackup(json) {
    try {
      if (typeof json !== 'string' || json.length > 50_000_000) throw new Error('Backup is missing or too large');
      const backup = JSON.parse(json);
      if (backup?.backupFormat !== BACKUP_FORMAT || backup?.backupVersion !== 1 || !Array.isArray(backup.projects)) throw new Error('Unsupported workspace backup format');
      if (typeof backup.exportedAt !== 'string' || !Number.isFinite(Date.parse(backup.exportedAt))) throw new Error('Workspace backup timestamp is invalid');
      const seen = new Set();
      for (const row of backup.projects) {
        assertValid(row?.data, { registry: this.#registry });
        if (row.id !== row.data.project.id || seen.has(row.id)) throw new Error(`Invalid or duplicate project ID in backup: ${row.id}`);
        if (!Number.isSafeInteger(row.revision) || row.revision < 1) throw new Error(`Invalid revision for ${row.id}`);
        if (typeof row.updatedAt !== 'string' || !Number.isFinite(Date.parse(row.updatedAt)) || (row.archivedAt !== null && (typeof row.archivedAt !== 'string' || !Number.isFinite(Date.parse(row.archivedAt))))) throw new Error(`Invalid workspace timestamps for ${row.id}`);
        seen.add(row.id);
      }
      const backupIds = new Set();
      for (const row of backup.backups ?? []) {
        assertValid(row?.data, { registry: this.#registry });
        if (typeof row.id !== 'string' || backupIds.has(row.id) || row.projectId !== row.data.project.id || !Number.isSafeInteger(row.previousRevision) || row.previousRevision < 1 || typeof row.createdAt !== 'string' || !Number.isFinite(Date.parse(row.createdAt))) throw new Error(`Invalid or duplicate recovery point: ${row?.id}`);
        backupIds.add(row.id);
      }
      const existing = new Map((await this.list({ includeArchived: true })).map(row => [row.id, row]));
      const existingBackupIds = new Set((await this.listBackups()).map(row => row.id));
      const conflicts = [...seen].filter(id => existing.has(id));
      const backupConflicts = [...backupIds].filter(id => existingBackupIds.has(id));
      return { valid: true, canApply: conflicts.length === 0 && backupConflicts.length === 0, projectCount: seen.size, conflicts, backupConflicts, backup };
    } catch (error) { return { valid: false, canApply: false, errors: [error.message] }; }
  }

  async restoreBackup(json) {
    const preview = await this.previewBackup(json);
    if (!preview.valid) throw new Error(`Invalid backup: ${preview.errors.join('; ')}`);
    if (!preview.canApply) throw new Error(`Backup conflicts with existing project IDs: ${preview.conflicts.join(', ')}`);
    const rows = preview.backup.projects.map(row => ({ ...copy(row), data: copy(row.data) }));
    const recoveryPoints = (preview.backup.backups ?? []).map(copy);
    await this.#transact([WORKSPACE_STORES.projects, WORKSPACE_STORES.backups], 'readwrite', async tx => {
      const store = tx.objectStore(WORKSPACE_STORES.projects), backupStore = tx.objectStore(WORKSPACE_STORES.backups);
      for (const row of rows) await requestResult(store.add(row));
      for (const row of recoveryPoints) await requestResult(backupStore.add(row));
      return rows.length;
    });
    const restoredRows = await Promise.all(rows.map(row => this.load(row.id)));
    if (restoredRows.some((row, index) => !row || row.revision !== rows[index].revision || !sameData(row.data, rows[index].data))) {
      const safeProjectDeletes = restoredRows.filter((row, index) => row && row.revision === rows[index].revision && sameData(row.data, rows[index].data)).map(row => row.id);
      const storedBackups = await this.listBackups();
      const safeBackupDeletes = recoveryPoints.filter(item => {
        const found = storedBackups.find(row => row.id === item.id);
        return found && sameData(found, item);
      }).map(item => item.id);
      await this.#transact([WORKSPACE_STORES.projects, WORKSPACE_STORES.backups], 'readwrite', async tx => {
        const projects = tx.objectStore(WORKSPACE_STORES.projects), backups = tx.objectStore(WORKSPACE_STORES.backups);
        for (const id of safeProjectDeletes) await requestResult(projects.delete(id));
        for (const id of safeBackupDeletes) await requestResult(backups.delete(id));
      });
      throw new Error('Workspace backup verification failed; imported rows were removed.');
    }
    return rows.length;
  }

  async applyImport(project, { replace = false, expectedRevision } = {}) {
    assertValid(project, { registry: this.#registry });
    const id = project.project.id;
    const initial = await this.load(id);
    if (initial && !replace) throw new Error(`Duplicate project ID rejected: ${id}`);
    if (initial && (!Number.isSafeInteger(expectedRevision) || initial.revision !== expectedRevision)) throw new Error('Replacement requires the current project revision');
    let verifiedBackupId = null;
    if (initial) {
      const backup = { id: createId(), projectId: id, createdAt: new Date().toISOString(), previousRevision: initial.revision, data: copy(initial.data), reason: 'confirmed-import-replacement' };
      await this.#transact([WORKSPACE_STORES.backups], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.backups).add(backup)));
      const check = await this.#transact([WORKSPACE_STORES.backups], 'readonly', tx => requestResult(tx.objectStore(WORKSPACE_STORES.backups).get(backup.id)));
      if (!check || JSON.stringify(check.data) !== JSON.stringify(initial.data)) throw new Error('Replacement backup verification failed; original project was preserved');
      verifiedBackupId = backup.id;
    }
    const row = await this.#transact([WORKSPACE_STORES.projects, WORKSPACE_STORES.backups], 'readwrite', async tx => {
      const projects = tx.objectStore(WORKSPACE_STORES.projects);
      const current = await requestResult(projects.get(id));
      if (current && !replace) throw new Error(`Duplicate project ID rejected: ${id}`);
      if (current && (!Number.isSafeInteger(expectedRevision) || current.revision !== expectedRevision || current.revision !== initial?.revision)) throw new Error('Replacement revision changed after backup; original project was preserved');
      if (current && !verifiedBackupId) throw new Error('Verified replacement backup is required');
      if (!current && initial) throw new Error('Project changed after replacement backup; original project was preserved');
      const row = { id, data: copy(project), revision: (current?.revision ?? 0) + 1, archivedAt: null, updatedAt: project.project.updatedAt };
      await requestResult(projects.put(row));
      return { ...copy(row), backupId: verifiedBackupId };
    });
    const stored = await this.load(id);
    if (stored?.revision !== row.revision || !sameData(stored.data, project)) {
      if (row.backupId) await this.rollbackImport(row.backupId, { expectedRevision: row.revision });
      else if (stored?.revision === row.revision) await this.#transact([WORKSPACE_STORES.projects], 'readwrite', tx => requestResult(tx.objectStore(WORKSPACE_STORES.projects).delete(id)));
      throw new Error('Imported project verification failed; previous data was restored where possible.');
    }
    return { ...stored, backupId: row.backupId };
  }

  async listBackups(projectId) {
    return this.#transact([WORKSPACE_STORES.backups], 'readonly', async tx => {
      const rows = await requestResult(tx.objectStore(WORKSPACE_STORES.backups).getAll());
      return rows.filter(row => !projectId || row.projectId === projectId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(copy);
    });
  }

  async rollbackImport(backupId, { expectedRevision } = {}) {
    const result = await this.#transact([WORKSPACE_STORES.projects, WORKSPACE_STORES.backups], 'readwrite', async tx => {
      const backups = tx.objectStore(WORKSPACE_STORES.backups), projects = tx.objectStore(WORKSPACE_STORES.projects);
      const backup = await requestResult(backups.get(backupId));
      if (!backup) throw new Error(`Backup not found: ${backupId}`);
      assertValid(backup.data, { registry: this.#registry });
      const current = await requestResult(projects.get(backup.projectId));
      if (!current || current.revision !== expectedRevision) throw new Error('Rollback revision conflict');
      const restored = { ...current, data: copy(backup.data), revision: current.revision + 1, archivedAt: null, updatedAt: backup.data.project.updatedAt };
      await requestResult(projects.put(restored));
      return copy(restored);
    });
    const stored = await this.load(result.id);
    if (stored?.revision !== result.revision || !sameData(stored.data, result.data)) throw new Error('Rollback verification failed; retain the verified backup for manual recovery.');
    return stored;
  }
}
