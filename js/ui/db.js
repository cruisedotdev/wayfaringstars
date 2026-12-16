// IndexedDB database `wfs` (docs/editor/PLAN.md §4.5). Stores:
//   discs     imported discs: { id, manifest, disc, added, updated } (newest version only)
//   assets    disc MP3s: { key: '<discId>/<path>', disc, path, blob }
//   saves     slots 1–10: { slot, state, meta }
//   projects  editor projects (pass 6)
//   kv        small things: { key, value }
// Where IndexedDB isn't available (some private modes), everything falls back to an in-memory
// store and `db.persistent` is false: saves then go to localStorage the old way (ui/store.js).

const NAME = 'wfs';
const VERSION = 1;
const STORES = { discs: 'id', assets: 'key', saves: 'slot', projects: 'id', kv: 'key' };

function req(r) {
  return new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
}

// Turn the browser's quota error into words a player can act on.
export function storageError(e) {
  const full = e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));
  return new Error(full ? 'Browser storage is full. Export your saves or projects, delete a disc or a slot, and try again.' : `Browser storage failed: ${e?.message || e}`);
}

class MemoryDB {
  constructor() { this.s = Object.fromEntries(Object.keys(STORES).map((k) => [k, new Map()])); this.persistent = false; }
  async get(store, key) { return structuredClone(this.s[store].get(key)); }
  async put(store, value) { this.s[store].set(value[STORES[store]], structuredClone(value)); }
  async del(store, key) { this.s[store].delete(key); }
  async all(store) { return [...this.s[store].values()].map((v) => structuredClone(v)); }
}

class IDB {
  constructor(db) { this.db = db; this.persistent = true; }
  tx(store, mode = 'readonly') { return this.db.transaction(store, mode).objectStore(store); }
  async get(store, key) { return req(this.tx(store).get(key)); }
  async put(store, value) {
    try {
      const t = this.db.transaction(store, 'readwrite');
      t.objectStore(store).put(value);
      await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
    } catch (e) { throw storageError(e); }
  }
  async del(store, key) {
    const t = this.db.transaction(store, 'readwrite');
    t.objectStore(store).delete(key);
    await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); });
  }
  async all(store) { return req(this.tx(store).getAll()); }
}

let opening = null;
export function openDB() {
  if (opening) return opening;
  opening = (async () => {
    if (typeof indexedDB === 'undefined') return new MemoryDB();
    try {
      const db = await new Promise((resolve, reject) => {
        const r = indexedDB.open(NAME, VERSION);
        r.onupgradeneeded = () => {
          for (const [name, keyPath] of Object.entries(STORES)) if (!r.result.objectStoreNames.contains(name)) r.result.createObjectStore(name, { keyPath });
        };
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.onblocked = () => reject(new Error('blocked by another open tab'));
      });
      // Ask the browser not to evict discs and projects under storage pressure (best effort).
      navigator.storage?.persist?.().catch(() => {});
      return new IDB(db);
    } catch (e) {
      console.warn('IndexedDB unavailable, using memory:', e);
      return new MemoryDB();
    }
  })();
  return opening;
}
