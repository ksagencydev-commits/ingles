import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import type { State } from "../store";
import { today } from "../store";
import AudioLab from "../AudioLab";
import type { Assessment, Lesson, Level } from "./schema";
import { loadLesson } from "./load";
type Props = { s: State; update: (p: State) => void };
export function Index({ levels, s, update }: Props & { levels: Level[] }) {
  const nav = useNavigate();
  const level = levels.find((l) => l.level === s.course) || levels[0];
  const [search, set] = useState("");
  return (
    <>
      <label>
        Buscar no nível
        <input
          type="search"
          value={search}
          onChange={(e) => set(e.target.value)}
          placeholder="Unidade ou assunto"
        />
      </label>
      {level.units.every((u) => u.lessons.length === 5) && (
        <button
          className="primary"
          onClick={() => nav("/estudo/" + level.id + "-exam")}
        >
          Avaliação de nível {level.level}
        </button>
      )}
      {level.units.map((u, j) => {
        if (
          ![u.title, ...u.topics]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
        )
          return null;
        const done = u.lessons.filter((id) => s["done:" + id]).length;
        if (!u.lessons.length)
          return (
            <details key={u.id}>
              <summary>
                {j + 1}. {u.title}
                <small>Em planejamento</small>
              </summary>
              <ol>
                {u.topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </details>
          );
        return (
          <section key={u.id} className="study">
            <div className="card">
              <b>
                {level.level} · {level.title}
              </b>
              <h2>
                Unidade {j + 1} · {u.title}
              </h2>
              <small>
                {done} de {u.lessons.length} aulas concluídas
              </small>
              <progress value={done} max={u.lessons.length} />
            </div>
            <div className={s.view === "Lista" ? "list" : "trail"}>
              {u.lessons.map((id, i) => (
                <button
                  key={id}
                  onClick={() => {
                    update({ current: id });
                    nav("/estudo/" + id);
                  }}
                >
                  <em>{s["done:" + id] ? <Check /> : i + 1}</em>
                  {u.topics[i]}
                  <small>
                    {s["done:" + id]
                      ? "Concluída"
                      : s["seen:" + id] || "Estudo livre"}
                  </small>
                </button>
              ))}
            </div>
            <button onClick={() => nav("/estudo/" + u.id + "-exam")}>
              Avaliação da unidade {j + 1}
            </button>
          </section>
        );
      })}
    </>
  );
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/[.,?!:¡¿]/g, "")
    .replace(/\s+/g, " ");
type QuizProps = Props & { data: Lesson | Assessment; exit: () => void };
function Quiz({ data, s, update, exit }: QuizProps) {
  const exam = "questions" in data;
  const qs = exam ? data.questions : data.exercises;
  const [index, step] = useState(() => {
    const pos = qs.findIndex((q) => q.id === s["at:" + data.id]);
    return Math.max(0, pos);
  });
  const [show, reveal] = useState(false);
  const q = qs[index];
  const score = qs.reduce(
    (v, x) =>
      v + (s["result:" + x.id] === "yes" ? ("weight" in x ? x.weight : 1) : 0),
    0,
  );
  if (!q)
    return (
      <>
        <h2>{exam ? "Resultado" : "Prática concluída"}</h2>
        <b>
          {exam
            ? score +
              "% · " +
              (score >= 80 ? "Meta atingida" : "Meta de 80% ainda não atingida")
            : score + " de " + qs.length + " respostas reconhecidas"}
        </b>
        {exam && (
          <p>
            Resultado interno com autoavaliação de escrita e fala. Não certifica
            proficiência.
          </p>
        )}
        {qs.map((x) => (
          <details key={x.id}>
            <summary>
              {s["result:" + x.id] === "yes" ? "✓" : "Rever"} · {x.prompt}
            </summary>
            {s["draft:" + x.id]}
            <p>
              {x.answer.value} · {x.answer.why}
            </p>
          </details>
        ))}
        <button
          onClick={() => {
            update(
              Object.fromEntries(
                qs.flatMap((q) => [
                  ["draft:" + q.id, ""],
                  ["result:" + q.id, ""],
                ]),
              ),
            );
            step(0);
            window.scrollTo(0, 0);
          }}
        >
          Tentar novamente
        </button>
        <button className="primary" onClick={exit}>
          {exam ? "Voltar" : "Revisar a aula"}
        </button>
      </>
    );
  const draft = "draft:" + q.id,
    a = s[draft] || "";
  const self = "mode" in q && q.mode === "self";
  const ok = [q.answer.value, ...q.answer.variants].some(
    (t) => norm(a) === norm(t),
  );
  function advance(yes: boolean) {
    const next = qs[index + 1],
      day = today();
    update({
      ["result:" + q.id]: yes ? "yes" : "no",
      ["at:" + data.id]: next?.id || "",
      ["day" + day]: "1",
      ...(!exam
        ? {
            ["seen:" + data.id]: index + 1 + " de " + qs.length + " exercícios",
            ...(!next
              ? { ["done:" + data.id]: "1", [day + "lesson"]: "1" }
              : {}),
          }
        : {}),
    });
    step(index + 1);
    reveal(false);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <small>
        {index + 1}/{qs.length} ·{" "}
        {"weight" in q ? q.skill + " · " + q.weight + "%" : q.kind}
        {self ? " · Autoavaliação" : ""}
      </small>
      <progress value={index + 1} max={qs.length} />
      <h2>{q.prompt}</h2>
      {"source" in q && q.source && (
        <AudioLab key={q.id} text={q.source} speaking={false} />
      )}
      {q.options?.length ? (
        q.options.map((o) => (
          <button
            key={o}
            disabled={show}
            aria-pressed={o === a}
            onClick={() => update({ [draft]: o })}
          >
            {o}
          </button>
        ))
      ) : (
        <label>
          {q.skill === "Speaking"
            ? "Notas sobre sua fala (opcional)"
            : "Sua resposta"}
          <textarea
            disabled={show}
            value={a}
            onChange={(e) => update({ [draft]: e.target.value })}
          />
        </label>
      )}
      {show ? (
        <>
          <div role="status" className={self ? "card" : ok ? "good" : "bad"}>
            <b>
              {self
                ? "Modelo possível"
                : ok
                  ? "Muito bem!"
                  : "Compare com a referência"}
            </b>
            <p>{q.answer.value}</p>
            {q.answer.why}
          </div>
          {self ? (
            <>
              <button onClick={() => advance(true)}>
                Atendi aos critérios
              </button>
              <button onClick={() => advance(false)}>Preciso revisar</button>
            </>
          ) : (
            <>
              <button onClick={() => reveal(false)}>Editar resposta</button>
              <button className="primary" onClick={() => advance(ok)}>
                Continuar
              </button>
            </>
          )}
        </>
      ) : (
        <button
          className="primary"
          disabled={!a.trim() && q.skill !== "Speaking"}
          onClick={() => reveal(true)}
        >
          {self ? "Comparar com modelo" : "Verificar resposta"}
        </button>
      )}
      <small>
        A conferência local reconhece apenas as formas cadastradas. Outras
        respostas podem ser válidas.
      </small>
    </>
  );
}
function Material({ l, s, update }: { l: Lesson } & Props) {
  const [tab, open] = useState("Aula"),
    [card, turn] = useState(0),
    [flip, show] = useState(false);
  const nav = useNavigate();
  const c = l.cards[card],
    w = l.words.find((x) => x.id === c.word)!,
    ex = l.examples.find((e) => e.id === c.example)!;
  const field = (key: string, label: string) => (
    <label>
      {label}
      <textarea
        value={s[key] || ""}
        onChange={(e) => update({ [key]: e.target.value })}
      />
    </label>
  );
  const sections = [
    "Aula",
    "Exemplos",
    "Vocabulário",
    "Cartões",
    "Prática",
    "Tradução",
    "Leitura",
    "Diálogo",
    "Listening",
    "Speaking",
    "Revisão",
    "Avaliação",
  ];
  const next = sections[sections.indexOf(tab) + 1];
  const choose = (t: string) => {
    open(t);
    window.scrollTo(0, 0);
  };
  return (
    <>
      <h1>{l.title}</h1>
      <small>
        {l.pt} · {l.minutes} min · {l.level}
      </small>
      <div className="chips">
        {sections.map((t) => (
          <button
            key={t}
            aria-label={t === "Prática" ? "Prática da aula" : undefined}
            aria-pressed={t === tab}
            onClick={() => choose(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Aula" && (
        <>
          <div className="card">
            {l.objectives.join(" · ")}
            {l.requires.length ? (
              <button onClick={() => nav("/estudo/" + l.requires[0])}>
                Rever aula anterior
              </button>
            ) : (
              <small>Sem pré-requisitos</small>
            )}
          </div>
          {l.theory.map((t) => (
            <section className="study card" key={t.id}>
              <h2>{t.title}</h2>
              {t.body}
            </section>
          ))}
          <table>
            {l.id === "a1-u01-spelling" && (
              <>
                <caption>
                  Pronúncia americana aproximada para quem fala português
                </caption>
                <thead>
                  <tr>
                    <th>Letra</th>
                    <th>Como se lê</th>
                  </tr>
                </thead>
              </>
            )}
            <tbody>
              {l.table.map(([a, b]) => (
                <tr key={a}>
                  <th>{a}</th>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <b>Expressões úteis</b>
          {l.expressions.join(" · ")}
        </>
      )}
      {tab === "Exemplos" &&
        l.examples.map((e) => (
          <div key={e.id} className="card">
            <b lang="en">{e.en}</b>
            <p>{e.pt}</p>
          </div>
        ))}
      {tab === "Vocabulário" &&
        l.words.map((x) => (
          <details key={x.id}>
            <summary>
              {x.en} · {x.pt}
            </summary>
            <div className="card">
              <b>{x.pos}</b>
              <p>
                Pronúncia aproximada · <strong>{x.pronunciation}</strong>
              </p>
              {x.pronunciation.includes("th") && (
                <small>
                  Para o “th”, encoste a ponta da língua entre os dentes e solte
                  o ar.
                </small>
              )}
              {x.pronunciation.includes("dh") && (
                <small>
                  Para o “dh”, encoste a ponta da língua entre os dentes e solte
                  o ar com a voz vibrando.
                </small>
              )}
              {x.pronunciation.startsWith("h") && (
                <small>Solte um pouco de ar no “h” inicial.</small>
              )}
              <p>{x.definition}</p>
              <b>{x.collocation}</b>
              <p>{x.error}</p>
              {x.synonyms.length > 0 && (
                <p>Sentido próximo · {x.synonyms.join(", ")}</p>
              )}
              {x.antonyms.length > 0 && (
                <p>Contraste · {x.antonyms.join(", ")}</p>
              )}
              {x.family.length > 1 && <p>Família · {x.family.join(", ")}</p>}
              {l.examples
                .filter((e) => e.id === x.example)
                .map((e) => (
                  <div key={e.id}>
                    {e.en}
                    <small>{e.pt}</small>
                  </div>
                ))}
            </div>
          </details>
        ))}
      {tab === "Cartões" && (
        <>
          <button className="flash" onClick={() => show(!flip)}>
            {flip ? c.back : c.front}
            <small>{flip ? ex.pt : ex.en}</small>
            <small>Virar cartão</small>
          </button>
          {flip && <p>{w.definition}</p>}
          <button
            onClick={() => {
              turn((card + 1) % l.cards.length);
              show(false);
            }}
          >
            Próximo cartão · {card + 1}/{l.cards.length}
          </button>
        </>
      )}
      {tab === "Tradução" && (
        <>
          <article>{l.translation.en}</article>
          {field(l.translation.id, "Traduza para português")}
          <details>
            <summary>Comparar tradução</summary>
            {l.translation.pt}
          </details>
        </>
      )}
      {["Leitura", "Listening"].includes(tab) &&
        [tab === "Leitura" ? l.reading : l.listening].map((t) => (
          <section className="study" key={t.id}>
            {"title" in t ? (
              <>
                <h2>{t.title}</h2>
                <article>{t.en}</article>
              </>
            ) : (
              <AudioLab speaking={false} text={t.en} />
            )}
            {field(t.id, t.question)}
            <details>
              <summary>Ver resposta e tradução</summary>
              {t.answer.value} · {t.answer.why}
              <p>{t.pt}</p>
            </details>
          </section>
        ))}
      {tab === "Diálogo" && (
        <>
          <b>{l.dialogue.context} · Leia os dois papéis</b>
          {l.dialogue.nodes.map((n) => (
            <details key={n.id}>
              <summary>
                {n.speaker} · {n.en}
              </summary>
              {n.pt}
            </details>
          ))}
        </>
      )}
      {tab === "Speaking" && (
        <>
          <b>{l.speaking.prompt}</b>
          <AudioLab speaking text={l.speaking.en} />
          <p>{l.speaking.pt}</p>
          {l.speaking.criteria.map((t) => (
            <div key={t}>{t}</div>
          ))}
        </>
      )}
      {tab === "Revisão" && (
        <>
          <b>{l.summary}</b>
          {l.mistakes.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </>
      )}
      {tab === "Prática" || tab === "Avaliação" ? (
        <Quiz
          key={tab}
          data={tab === "Prática" ? l : l.assessment}
          s={s}
          update={update}
          exit={() => choose(tab === "Prática" ? "Revisão" : "Aula")}
        />
      ) : (
        <button className="primary" onClick={() => choose(next)}>
          {next}
        </button>
      )}
    </>
  );
}
export function Study({ id, ...props }: Props & { id: string }) {
  const [data, set] = useState<Lesson | Assessment>(),
    [error, fail] = useState(false);
  const nav = useNavigate();
  useEffect(() => {
    const abort = new AbortController();
    loadLesson(id, abort.signal)
      .then(set)
      .catch(() => {
        if (!abort.signal.aborted) fail(true);
      });
    return () => abort.abort();
  }, [id]);
  if (!data)
    return (
      <p role="status">
        {error
          ? "Material indisponível. Volte ao curso e tente novamente."
          : "Carregando aula…"}
      </p>
    );
  return "theory" in data ? (
    <Material {...props} l={data} />
  ) : (
    <>
      <h1>
        {data.scope === "level"
          ? "Avaliação interna · " + data.level
          : "Avaliação da unidade"}
      </h1>
      <Quiz {...props} data={data} exit={() => nav("/curso")} />
    </>
  );
}
