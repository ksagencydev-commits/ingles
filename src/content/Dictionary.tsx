import { useState, useEffect } from "react";
import type { State } from "../store";
import type { VocabularyItem, Example } from "./schema";
import { today } from "../store";
type Meta = Pick<VocabularyItem, "id" | "en" | "pt" | "level"> & {
  lesson: string;
};
type RecordItem = VocabularyItem & { exampleData: Example };
const clean = (v: string) =>
  v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export default function Dictionary({
  s,
  update,
}: {
  s: State;
  update: (x: State) => void;
}) {
  const [items, setItems] = useState<Meta[]>([]),
    [term, search] = useState(""),
    [limit, more] = useState(15),
    [word, select] = useState<RecordItem>(),
    [error, fail] = useState(false),
    [stars, filter] = useState(false);
  const [active, pick] = useState<Meta>();
  useEffect(() => {
    const ctrl = new AbortController();
    const file = active
      ? active.lesson.slice(0, 2) + "/" + active.lesson
      : "vocabulary";
    fail(false);
    fetch("./content/" + file + ".json", { signal: ctrl.signal })
      .then((r) => r.json())
      .then((data) => {
        if (!active) {
          setItems(data);
          return;
        }
        const w = data.words.find((e: VocabularyItem) => e.id === active.id);
        select({
          ...w,
          exampleData: data.examples.find((e: Example) => e.id === w.example),
        });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    return () => ctrl.abort();
  }, [active]);
  const [level,choose]=useState("")
  const matches = items.filter(
    (t) =>
      (!level||level===t.level)&&(!stars || s["star:" + t.id]) &&
      clean(t.en + " " + t.pt).includes(clean(term)),
  );
  const star = "star:" + word?.id;
  const now = today();
  const visited = items.filter((t) => s[now + "visit:" + t.id]).length;
  return (
    <>
      <h1>Dicionário</h1>
      <p>{visited} fichas revisadas hoje</p>
      {error && <p role="alert">Não foi possível abrir o material.</p>}
      {active ? (
        <>
          <button
            onClick={() => {
              select(undefined);
              pick(undefined);
            }}
          >
            Voltar à busca
          </button>
          {word && (
            <>
              <h2>
                {word.en} · {word.pt}
              </h2>
              <small>
                {word.level} · {word.pos} · {word.category}
              </small>
              <b>Pronúncia aproximada · {word.pronunciation}</b>
              <p>{word.definition}</p>
              <div className="card">
                <b>{word.exampleData.en}</b>
                <p>{word.exampleData.pt}</p>
              </div>
              <b>Combinação frequente · {word.collocation}</b>
              <p>{word.error}</p>
              {word.family.length > 1 && (
                <p>Família · {word.family.join(", ")}</p>
              )}
              {!!word.synonyms.length && (
                <p>Sentidos próximos · {word.synonyms.join(", ")}</p>
              )}
              {!!word.antonyms.length && (
                <p>Contraste · {word.antonyms.join(", ")}</p>
              )}
              <button
                aria-pressed={!!s[star]}
                onClick={() => update({ [star]: s[star] ? "" : "1" })}
              >
                {s[star] ? "Remover dos favoritos" : "Favoritar"}
              </button>
              <button
                className="primary"
                disabled={!!s[now + "visit:" + word.id]}
                onClick={() =>
                  update({
                    [now + "visit:" + word.id]: "1",
                    ["day" + now]: "1",
                    ...(visited + Object.keys(s).filter(k=>k.startsWith(now+"word")&&k!==now+"words"&&s[k]).length >= 4 ? { [now + "words"]: "1" } : {}),
                  })
                }
              >
                {s[now + "visit:" + word.id]
                  ? "Revisada"
                  : "Marcar como revisada"}
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <label>Nível<select value={level} onChange={e=>choose(e.target.value)}><option value="">Todos</option>{Array.from(new Set(items.map(t=>t.level))).sort().map(l=><option key={l}>{l}</option>)}</select></label>
          <label>
            Palavra em inglês ou português
            <input
              type="search"
              value={term}
              onChange={(e) => {
                search(e.target.value);
                more(15);
              }}
            />
          </label>
          <button aria-pressed={stars} onClick={() => filter(!stars)}>
            Somente favoritos
          </button>
          <small>{matches.length} resultados</small>
          {matches.slice(0, limit).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                pick(t);
                window.scrollTo(0, 0);
              }}
            >
              {t.en} · {t.pt}
              <small>{t.level}</small>
            </button>
          ))}
          {limit < matches.length && (
            <button onClick={() => more(limit + 15)}>Ver mais</button>
          )}
        </>
      )}
    </>
  );
}
