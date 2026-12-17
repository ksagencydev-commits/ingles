import { useEffect, useState, type ReactNode } from "react";
import type { State } from "../store";
export type Props = { s: State; update: (p: State) => void };
type Meta = { title: string; id: string; level: string };
export default function Bank<T>({
  kind,
  s,
  children,
}: {
  kind: string;
  s: State;
  children: (data: T) => ReactNode;
}) {
  const [index, list] = useState<Meta[]>([]),
    [id, open] = useState(""),
    [data, set] = useState<T>(),
    [error, fail] = useState(false),
    [query, search] = useState(""),
    [level, selectLevel] = useState(""),
    [fav, filter] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    fail(false);
    fetch(
      "./content/" +
        kind +
        "/" +
        (id ? id.slice(0, 2) + "/" + id : "index") +
        ".json",
      {
        signal: ctrl.signal,
      },
    )
      .then((r) => r.json())
      .then((v) => (id ? set(v) : list(v)))
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    return () => ctrl.abort();
  }, [kind, id]);
  const levels = [...new Set(index.map((item) => item.level))];
  const filtered = index.filter(
    (t) =>
      (!level || t.level === level) &&
      t.title.toLowerCase().includes(query.toLowerCase()) &&
      (!fav || s["star:" + t.id]),
  );
  return (
    <section className="study">
      {error && <p role="alert">Não foi possível carregar o material.</p>}
      {id ? (
        <>
          <button
            onClick={() => {
              open("");
              set(undefined);
            }}
          >
            Voltar ao catálogo
          </button>
          {data && children(data)}
        </>
      ) : (
        <>
          <label>
            Buscar por título
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {levels.length > 1 && (
            <label>
              Nível
              <select
                value={level}
                onChange={(e) => selectLevel(e.target.value)}
              >
                <option value="">Todos os níveis</option>
                {levels.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          )}
          {kind === "reading" && (
            <button aria-pressed={fav} onClick={() => filter(!fav)}>
              Somente favoritos
            </button>
          )}
          {!filtered.length && index.length > 0 && <p>Nenhum resultado.</p>}
          {filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                open(t.id);
                window.scrollTo(0, 0);
              }}
            >
              {t.title}
              <small>
                {t.level} · {s["read:" + t.id] ? "Concluído" : "Disponível"}
              </small>
            </button>
          ))}
        </>
      )}
    </section>
  );
}
