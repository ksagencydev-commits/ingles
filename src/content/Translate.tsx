import { useState, useEffect } from "react";
import type { TranslationText } from "./schema";
import type { State } from "../store";
import { today } from "../store";
export type TextInfo = {
  id: string;
  level: string;
  name: string;
  theme: string;
  size: string;
  counts: number[];
};
const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[.,?!]/g, "")
    .replace(/\s+/g, " ")
    .trim();
export default function Translate({
  id,
  dir,
  s,
  update,
}: {
  id: string;
  dir: number;
  s: State;
  update: (x: State) => void;
}) {
  const [text, set] = useState<TranslationText>(),
    [checked, show] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    fetch("./content/" + id.slice(0, 2) + "/" + id + ".json", {
      signal: c.signal,
    })
      .then((r) => r.json())
      .then(set)
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [id]);
  if (!text)
    return (
      <p>
        {error ? "Texto indisponível. Volte ao catálogo." : "Carregando texto…"}
      </p>
    );
  const units = text.paragraphs.flat();
  const key = (k: string) => "translate:" + dir + ":" + k;
  const matches = units.map((u) => {
    const answer = norm(s[key(u.id)] || "");
    return (dir ? [u.en, ...u.english] : [u.pt, ...u.alternatives]).some(
      (v) => norm(v) === answer,
    );
  });
  const score = units.reduce((n, u, i) => n + (matches[i] ? u.weight : 0), 0);
  return (
    <>
      <h1>{text.title}</h1>
      <small>
        {text.level} · {text.theme} · {text.genre} ·{" "}
        {dir ? "PT → EN" : "EN → PT"}
      </small>
      <p>
        O percentual soma o peso dos trechos que coincidem com uma versão
        cadastrada. Outras traduções podem ser válidas.
      </p>
      {units.map((u, i) => (
        <section key={u.id} className="study">
          <label>
            {dir ? u.pt : u.en}
            <textarea
              value={s[key(u.id)] || ""}
              onChange={(e) => {
                show(false);
                update({ [key(u.id)]: e.target.value });
              }}
            />
          </label>
          {checked && (
            <p>
              <strong>
                Trecho {i + 1} · {u.weight}%
              </strong>{" "}
              {matches[i]
                ? "Coincide com uma versão cadastrada."
                : "Compare com as traduções abaixo. Sua versão também pode ser válida."}
            </p>
          )}
          <details>
            <summary>Revelar tradução</summary>
            <b>{dir ? u.en : u.pt}</b>
            <p>{(dir ? u.english : u.alternatives).join(" · ")}</p>
            {u.why}
          </details>
        </section>
      ))}
      <button
        className="primary"
        disabled={units.some((u) => !s[key(u.id)]?.trim())}
        onClick={() => {
          show(true);
          update({
            ["done" + id + dir]: score + "%",
            ["day" + today()]: "1",
            [today() + "text"]: "1",
          });
        }}
      >
        Corrigir
      </button>
      {checked && <b role="status">{score}% de correspondência atual</b>}
      <details>
        <summary>Vocabulário</summary>
        {text.vocabulary.map((v) => (
          <p key={v}>{v}</p>
        ))}
      </details>
      {text.questions.map((q) => (
        <details key={q.id}>
          <summary>{q.prompt}</summary>
          {q.value}
          <p>{q.why}</p>
        </details>
      ))}
    </>
  );
}
