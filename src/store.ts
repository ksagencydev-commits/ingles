export const today = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
export type State = Record<string, string>;
const key = "english-v1";
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open(key, 1);
  req.onupgradeneeded = () => req.result.createObjectStore("progress");
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
export async function read(): Promise<State> {
  const pending = localStorage.getItem(key + "-pending");
  if (pending) return JSON.parse(pending);
  const req = (await db)
    .transaction("progress")
    .objectStore("progress")
    .get(key);
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result ?? {});
    req.onerror = () => reject(req.error);
  });
}
export async function save(data: State) {
  const pending = JSON.stringify(data);
  try {
    localStorage.setItem(key + "-pending", pending);
  } catch {}
  const tx = (await db).transaction("progress", "readwrite");
  tx.objectStore("progress").put(data, key);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  if (localStorage.getItem(key + "-pending") === pending)
    localStorage.removeItem(key + "-pending");
  localStorage.setItem(key, data.theme || "Sistema");
}
export function restore(raw: string): State {
  const { version, data } = JSON.parse(raw);
  if (
    version !== key ||
    !data ||
    Array.isArray(data) ||
    typeof data !== "object" ||
    Object.values(data).some((v) => typeof v !== "string") ||
    Object.keys(data).some((k) => k in Object.prototype)
  )
    throw Error();
  return data;
}
export function backup(data: State) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: key, data })], {
      type: "application/json",
    }),
  );
  a.download = "english-" + today() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
