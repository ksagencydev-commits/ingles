import { useState, useEffect } from "react";
import type { Workshop } from "./schema";
import type { State } from "../store";
import { today } from "../store";
export default function Workshops({
  category,
  s,
  update,
}: {
  category?: string;
  s: State;
  update: (p: State) => void;
}) {
  const [data, set] = useState<Workshop[]>([]),
    [key, choose] = useState(category || "academic"),
    [error, fail] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    fetch("./content/labs-a1.json", { signal: c.signal })
      .then((r) => r.json())
      .then(set)
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, []);
  if (error) return <p role="alert">Não foi possível abrir as oficinas.</p>;
  if (!data.length) return <p>Carregando…</p>;
  const names = new Map(data.map((l) => [l.key, l.name]));
  return (
    <>
      <h1>Oficinas A1</h1>
      <label>
        Área
        <select value={key} onChange={(e) => choose(e.target.value)}>
          {Array.from(names, ([k, t]) => (
            <option key={k} value={k}>
              {t}
            </option>
          ))}
        </select>
      </label>
      {data
        .filter((t) => t.key === key)
        .map((t) => (
          <section key={t.id} className="card study">
            <h2>{t.title}</h2>
            {t.theory}
            <b lang="en">{t.en}</b>
            <p>{t.pt}</p>
            <label>
              {t.question}
              <textarea
                value={s[t.id] || ""}
                onChange={(e) => update({ [t.id]: e.target.value })}
              />
            </label>
            <button
              disabled={!s[t.id]?.trim()}
              onClick={() =>
                update({
                  ["submitted:" + t.id]: s[t.id],
                  ["day" + today()]: "1",
                })
              }
            >
              Comparar resposta
            </button>
            {s[t.id] && s[t.id] === s["submitted:" + t.id] && (
              <div role="status">
                <b>{t.model}</b>
                <p>{t.why}</p>
              </div>
            )}
          </section>
        ))}
    </>
  );
}
