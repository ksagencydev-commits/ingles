import type { Lesson, Assessment } from "./schema";
export async function loadLesson(
  id: string,
  signal: AbortSignal,
): Promise<Lesson | Assessment> {
  if (!/^[abc][12]-[a-z0-9-]+$/.test(id)) throw Error();
  const r = await fetch("./content/" + id.slice(0, 2) + "/" + id + ".json", {
    signal,
  });
  if (!r.ok) throw Error();
  const data = await r.json();
  if (data.version !== 1 || data.id !== id) throw Error();
  return data;
}
