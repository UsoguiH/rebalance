// Tiny promise wrapper around IndexedDB. IndexedDB holds hundreds of MB,
// unlike localStorage's ~5 MB, so 1000+ components with code fit easily.

const DB_NAME = "component-atlas";
const DB_VERSION = 2;
export type StoreName = "items" | "rooms" | "meta" | "code";

let dbPromise: Promise<IDBDatabase | null> | null = null;

// When the browser refuses IndexedDB (private mode, sandboxed frames), keep everything in memory.
const mem: Record<StoreName, Map<string, unknown>> = { items: new Map(), rooms: new Map(), meta: new Map(), code: new Map() };
const keyOfValue = (v: unknown) => String((v as { id: string }).id);

function open(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("items")) db.createObjectStore("items", { keyPath: "id" });
      if (!db.objectStoreNames.contains("rooms")) db.createObjectStore("rooms", { keyPath: "id" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
      // v2: each component's code lives here, read only when it is needed
      if (!db.objectStoreNames.contains("code")) db.createObjectStore("code", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch(() => null);
  return dbPromise;
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function getAll<T>(store: StoreName): Promise<T[]> {
  const db = await open();
  if (!db) return [...mem[store].values()] as T[];
  return new Promise((resolve, reject) => {
    const req = db.transaction(store).objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function putMany<T>(store: StoreName, values: T[]): Promise<void> {
  if (!values.length) return;
  const db = await open();
  if (!db) return void values.forEach((v) => mem[store].set(keyOfValue(v), v));
  const tx = db.transaction(store, "readwrite");
  const os = tx.objectStore(store);
  for (const v of values) os.put(v);
  return done(tx);
}

export async function deleteMany(store: StoreName, keys: string[]): Promise<void> {
  if (!keys.length) return;
  const db = await open();
  if (!db) return void keys.forEach((k) => mem[store].delete(k));
  const tx = db.transaction(store, "readwrite");
  const os = tx.objectStore(store);
  for (const k of keys) os.delete(k);
  return done(tx);
}

export async function clear(store: StoreName): Promise<void> {
  const db = await open();
  if (!db) return void mem[store].clear();
  const tx = db.transaction(store, "readwrite");
  tx.objectStore(store).clear();
  return done(tx);
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await open();
  if (!db) return mem.meta.get(key) as T | undefined;
  return new Promise((resolve, reject) => {
    const req = db.transaction("meta").objectStore("meta").get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await open();
  if (!db) return void mem.meta.set(key, value);
  const tx = db.transaction("meta", "readwrite");
  tx.objectStore("meta").put(value, key);
  return done(tx);
}

export async function get<T>(store: StoreName, key: string): Promise<T | undefined> {
  const db = await open();
  if (!db) return mem[store].get(key) as T | undefined;
  return new Promise((resolve, reject) => {
    const req = db.transaction(store).objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}
