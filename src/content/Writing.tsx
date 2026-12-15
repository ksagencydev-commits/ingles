import { useEffect, useState } from "react";
import { today, type State } from "../store";
import type { WritingTask } from "./schema";
type Info = { id: string; title: string; level: string };
export default function Writing({
  s,
  update,
}: {
  s: State;
  update: (p: State) => void;
}) {
  const [list, setList] = useState<Info[]>([]),
    [task, setTask] = useState<WritingTask>(),
    [error, fail] = useState(false);
  const id = s.writingTask;
  useEffect(() => {
    const controller = new AbortController();
    const read = (path: string) =>
      fetch("./content/writing/" + path + ".json", {
        signal: controller.signal,
      }).then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      });
    fail(false);
    read("index")
      .then((items: Info[]) => {
        setList(items);
        const active = items.find((t) => t.id === id) || items[0];
        return read(active.level.toLowerCase() + "/" + active.id);
      })
      .then(setTask)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [id]);
  if (error)
    return (
      <p role="alert">
        Não foi possível abrir a atividade. Reabra a aba para tentar novamente.
      </p>
    );
  if (!task) return <p>Carregando proposta…</p>;
  const draft = "essay:" + task.id,
    submitted = "submitted:" + task.id,
    value = s[draft] || "",
    model = task.model;
  return (
    <>
      <h1>Writing Lab</h1>
      <label>
        Escolha uma proposta
        <select
          value={task.id}
          onChange={(e) => {
            setTask(undefined);
            update({ writingTask: e.target.value });
          }}
        >
          {list.map((t) => (
            <option key={t.id} value={t.id}>
              {t.level} · {t.title}
            </option>
          ))}
        </select>
      </label>
      <h2>{task.topic}</h2>
      <p>{task.objective}</p>
      <div className="card">
        Meta aproximada de {task.words} palavras
        <ol>
          {task.outline.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        Vocabulário de apoio<p>{task.vocabulary.join(" • ")}</p>Conector
        sugerido · {task.connectors.join(", ")}
      </div>
      <details>
        <summary>Não sei como começar</summary>
        {task.questions.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <b>Inícios possíveis</b>
        <p>{task.starters.join(" / ")}</p>
      </details>
      <label>
        Sua redação
        <textarea
          lang="en"
          value={value}
          onChange={(e) => update({ [draft]: e.target.value })}
        />
      </label>
      <small>
        {value.trim() ? value.trim().split(/\s+/).length : 0} palavras
      </small>
      <b>Autoavaliação</b>
      {task.criteria.map((t) => (
        <label key={task.id + t}>
          <input
            style={{
              display: "inline",
              width: 22,
              minHeight: 20,
              verticalAlign: "middle",
              margin: 4,
            }}
            type="checkbox"
          />
          {t}
        </label>
      ))}
      <button
        className="primary"
        disabled={!value.trim()}
        onClick={() =>
          update({
            [submitted]: value,
            ["day" + today()]: "1",
            [today() + "essay"]: "1",
          })
        }
      >
        Concluir tentativa
      </button>
      {value.trim() && s[submitted] === value && (
        <details>
          <summary>Ver redação modelo</summary>
          <small>Uma possibilidade entre várias respostas válidas.</small>
          <article lang="en">{model.en}</article>
          <p>{model.pt}</p>
          <b>Introdução</b>
          <p>{model.intro}</p>
          <b>Desenvolvimento</b>
          <p>{model.development}</p>
          <b>Conclusão</b>
          <p>{model.ending}</p>
          <b>Gramática</b>
          <p>{model.grammar}</p>
          <b>Vocabulário e conexão</b>
          <p>
            {task.vocabulary.join(" • ")} · {task.connectors.join(", ")}
          </p>
          <b>Reescrita</b>
          <p>{model.rewrite}</p>
        </details>
      )}
    </>
  );
}
