const DB = 'kkn-tepus', ST = 'kv', KEY = 'data';
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(ST);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
export async function load() {
  try {
    const db = await open();
    const v = await new Promise((res) => {
      const q = db.transaction(ST).objectStore(ST).get(KEY);
      q.onsuccess = () => res(q.result); q.onerror = () => res(undefined);
    });
    if (v) return v;
    const old = localStorage.getItem('kkn39b-next-v1'); // migrasi versi lama
    return old ? JSON.parse(old) : undefined;
  } catch { return undefined; }
}
export async function save(v) {
  try { const db = await open(); db.transaction(ST, 'readwrite').objectStore(ST).put(v, KEY); } catch {}
}
