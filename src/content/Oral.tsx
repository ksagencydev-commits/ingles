import { useState, useEffect } from "react";
import AudioLab from "../AudioLab";
import { today, type State } from "../store";
import type { SpeakingActivity, ListeningActivity } from "./schema";
type Meta = { id: string; title: string; level: string };
type Activity = Meta & (SpeakingActivity | ListeningActivity);
export default function Oral({
  speaking,
  s,
  update,
}: {
  speaking: boolean;
  s: State;
  update: (p: State) => void;
}) {
  const mode = speaking ? "speaking" : "listening";
  const [index, list] = useState<Meta[]>([]),
    [id, choose] = useState(""),
    [item, load] = useState<Activity>(),
    [error, fail] = useState(false),
    [filter, setFilter] = useState(""),
    [query, setQuery] = useState("");
  useEffect(() => {
    const c = new AbortController();
    const path = id ? id.slice(0, 2) + "/" + id : "index";
    fail(false);
    fetch("./content/" + mode + "/" + path + ".json", { signal: c.signal })
      .then((r) => r.json())
      .then((data) => {
        if (!c.signal.aborted) {
          if (id) load(data);
          else list(data);
          window.scrollTo(0, 0);
        }
      })
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [mode, id]);
  const key = "oral:" + id;
  const matches = index.filter(
    (m) =>
      (!filter || m.title.startsWith(filter + " · ")) &&
      m.title.toLowerCase().includes(query.toLowerCase()),
  );
  if (error)
    return (
      <button onClick={() => location.reload()}>
        Material indisponível. Recarregar
      </button>
    );
  if (!index.length || (id && item?.id !== id))
    return <p role="status">Carregando…</p>;
  if (!id || !item)
    return (
      <>
        <h1>{speaking ? "Speaking" : "Listening"}</h1>
        <p>
          {index.filter((m) => s["oral:" + m.id]).length} de {index.length}{" "}
          atividades concluídas
        </p>
        <label>
          Buscar por título
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Formato
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Todos</option>
            {Array.from(new Set(index.map((m) => m.title.split(" · ")[0]))).map(
              (t) => (
                <option key={t}>{t}</option>
              ),
            )}
          </select>
        </label>
        {!matches.length && <p>Nenhuma atividade encontrada.</p>}
        {matches.map((m) => (
          <button key={m.id} onClick={() => choose(m.id)}>
            {m.title} <small>{m.level}</small>
            {s["oral:" + m.id] && <small>Concluída</small>}
          </button>
        ))}
      </>
    );
  const next = matches[matches.findIndex((m) => m.id === id) + 1];
  return (
    <>
      <button onClick={() => choose("")}>Voltar ao catálogo</button>
      <h2>{item.title}</h2>
      <small>
        {item.level} · {item.seconds} s{" "}
        {"prompt" in item ? "para praticar" : "de áudio estimado"} · A voz
        depende do aparelho.
      </small>
      {"prompt" in item ? (
        <>
          <b>{item.prompt}</b>
          <p>{item.vocabulary.join(" · ")}</p>
        </>
      ) : (
        <>
          <b>{item.question}</b>
          <p>
            {item.difficulty} · Escute antes de abrir a transcrição. Sem áudio,
            leia o texto.
          </p>
        </>
      )}
      <AudioLab key={id} speaking={speaking} text={item.en} />
      {"question" in item && (
        <label>
          Resposta ou anotações
          <textarea
            value={s["notes:" + id] || ""}
            onChange={(e) => update({ ["notes:" + id]: e.target.value })}
          />
        </label>
      )}
      <details key={id + "pt"}>
        <summary>Tradução</summary>
        {item.pt}
      </details>
      {"question" in item ? (
        <details key={id + "answer"}>
          <summary>Conferir resposta</summary>
          <b>{item.answer.value}</b>
          <p>{item.answer.why}</p>
        </details>
      ) : (
        <section className="study">
          <h2>Autoavaliação</h2>
          {item.criteria.map((c) => (
            <label key={c}>
              <input
                type="checkbox"
                style={{
                  display: "inline",
                  width: 24,
                  minHeight: 24,
                  verticalAlign: "middle",
                }}
              />{" "}
              {c}
            </label>
          ))}
        </section>
      )}
      <button
        className="primary"
        disabled={!!s[key]}
        onClick={() => update({ [key]: "1", ["day" + today()]: "1" })}
      >
        {s[key] ? "Concluída" : "Concluir atividade"}
      </button>
      {next && (
        <button onClick={() => choose(next.id)}>Próxima atividade</button>
      )}
    </>
  );
}
