const clone = value => value === undefined ? undefined : structuredClone(value);

class Request {
  constructor(transaction, operation) {
    this.transaction = transaction;
    transaction.addRequest();
    queueMicrotask(() => {
      if (transaction.aborted) return;
      try {
        this.result = operation();
        this.onsuccess?.({ target: this });
      } catch (error) {
        this.error = error;
        this.onerror?.({ target: this });
        transaction.abort(error);
      } finally { transaction.requestFinished(); }
    });
  }
}

class FakeStore {
  constructor(transaction, name, definition) { this.tx = transaction; this.name = name; this.definition = definition; }
  get(key) { return new Request(this.tx, () => clone(this.tx.snapshot(this.name).get(key))); }
  getAll() { return new Request(this.tx, () => [...this.tx.snapshot(this.name).values()].map(clone)); }
  add(value) {
    return new Request(this.tx, () => {
      const key = value[this.definition.keyPath];
      if (this.tx.snapshot(this.name).has(key)) { const error = new Error(`Duplicate key: ${key}`); error.name = 'ConstraintError'; throw error; }
      this.tx.snapshot(this.name).set(key, clone(value)); return key;
    });
  }
  put(value) { return new Request(this.tx, () => { if (this.tx.database.factory.failNextPut) { this.tx.database.factory.failNextPut = false; throw new Error('Injected interrupted write'); } const key = value[this.definition.keyPath]; this.tx.snapshot(this.name).set(key, clone(value)); return key; }); }
  delete(key) { return new Request(this.tx, () => this.tx.snapshot(this.name).delete(key)); }
  createIndex() { return {}; }
}

class Transaction {
  constructor(database, names, mode) {
    this.database = database; this.mode = mode; this.aborted = false; this.pending = 0; this.completionScheduled = false;
    this.snapshots = new Map(names.map(name => [name, new Map([...database.stores.get(name).rows].map(([key, value]) => [key, clone(value)]))]));
  }
  snapshot(name) { return this.snapshots.get(name); }
  objectStore(name) { if (!this.snapshots.has(name)) throw new Error(`Store not in transaction: ${name}`); return new FakeStore(this, name, this.database.stores.get(name)); }
  requestFinished() { this.pending--; this.maybeComplete(); }
  addRequest() { this.pending++; }
  maybeComplete() {
    if (this.pending || this.aborted || this.completionScheduled) return;
    this.completionScheduled = true;
    queueMicrotask(() => {
      this.completionScheduled = false;
      if (this.pending || this.aborted) return;
      if (this.mode !== 'readonly') for (const [name, rows] of this.snapshots) this.database.stores.get(name).rows = rows;
      this.oncomplete?.();
    });
  }
  abort(error = new Error('Transaction aborted')) {
    if (this.aborted) return;
    this.aborted = true; this.error = error;
    queueMicrotask(() => this.onabort?.());
  }
}

class Database {
  constructor(name, version) { this.name = name; this.version = version; this.stores = new Map(); this.objectStoreNames = { contains: key => this.stores.has(key) }; }
  createObjectStore(name, options) {
    if (this.stores.has(name)) throw new Error(`Store already exists: ${name}`);
    const definition = { keyPath: options.keyPath, rows: new Map() }; this.stores.set(name, definition);
    return { createIndex() { return {}; } };
  }
  transaction(names, mode) { return new Transaction(this, Array.isArray(names) ? names : [names], mode); }
  close() {}
}

export class FakeIndexedDB {
  databases = new Map();
  failNextPut = false;
  open(name, version) {
    const request = {};
    queueMicrotask(() => {
      let db = this.databases.get(name), upgrade = false;
      if (!db) { db = new Database(name, version); db.factory = this; this.databases.set(name, db); upgrade = true; }
      request.result = db;
      if (upgrade) request.onupgradeneeded?.({ target: request });
      request.onsuccess?.({ target: request });
    });
    return request;
  }
}
