import { useState, useEffect } from "react";
import type { PronunciationActivity } from "./schema";
import AudioLab from "../AudioLab";
type Topic = PronunciationActivity & { title: string; answer: string };
export default function Pronunciation() {
  const [topics, set] = useState<Topic[]>([]),
    [selected, select] = useState(""),
    [error, fail] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("./content/pronunciation/a1.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, []);
  if (error)
    return (
      <p role="alert">
        Não foi possível abrir as atividades de pronúncia. Confira a conexão e
        recarregue.
      </p>
    );
  if (!topics.length) return <p role="status">Carregando atividades…</p>;
  const index = topics.findIndex((t) => t.id === selected);
  const topic = topics[index],
    next = topics[index + 1];
  function open(id: string) {
    select(id);
    window.scrollTo(0, 0);
  }
  if (!topic)
    return (
      <>
        <h1>Pronúncia</h1>
        <p>
          Pratique para ser compreendido. Você pode manter seu sotaque. As vozes
          disponíveis variam por aparelho.
        </p>
        {topics.map((t, i) => (
          <button key={t.id} onClick={() => open(t.id)}>
            {i + 1}. {t.title}
          </button>
        ))}
      </>
    );
  return (
    <>
      <button onClick={() => open("")}>Voltar aos temas</button>
      <small>
        A1 · {index + 1} de {topics.length}
      </small>
      <h2>{topic.title}</h2>
      <div className="card">
        <b lang="en">{topic.en}</b>
        <p>{topic.pt}</p>
      </div>
      <p>{topic.instructions}</p>
      <AudioLab speaking text={topic.en} key={topic.id} />
      <b>{topic.practice}</b>
      <details key={topic.id + "-answer"}>
        <summary>Conferir explicação</summary>
        {topic.answer}
      </details>
      <button className="primary" onClick={() => open(next?.id || "")}>
        {next ? "Próxima atividade" : "Rever temas"}
      </button>
    </>
  );
}
