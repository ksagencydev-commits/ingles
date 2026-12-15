import type { ReadingText, ExerciseAnswer } from "./schema";
import Bank, { type Props } from "./Bank";
type Story = ReadingText & {
  inference: { question: string; answer: ExerciseAnswer };
};
export default function Reading({ s, update }: Props) {
  return (
    <Bank<Story> kind="reading" s={s}>
      {(d) => {
        const star = "star:" + d.id,
          read = "read:" + d.id,
          notes = "notes:" + d.id;
        return (
          <>
            <h2>{d.title}</h2>
            <small>
              {d.genre} · {d.minutes} min
            </small>
            <p>{d.synopsis}</p>
            <button
              aria-pressed={!!s[star]}
              onClick={() => update({ [star]: s[star] ? "" : "1" })}
            >
              {s[star] ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            </button>
            <article lang="en">{d.en}</article>
            <details>
              <summary>Ver tradução</summary>
              {d.pt}
            </details>
            <b>Cartões de vocabulário</b>
            {d.vocabulary.map((v) => (
              <details key={v}>
                <summary>{v.split("=")[0]}</summary>
                {v.split("=")[1]}
              </details>
            ))}
            {[d, d.inference].map(({ question, answer }) => (
              <section className="study" key={answer.id}>
                <label>
                  {question}
                  <textarea
                    value={s[answer.id] || ""}
                    onChange={(e) => update({ [answer.id]: e.target.value })}
                  />
                </label>
                <details>
                  <summary>Conferir resposta</summary>
                  {answer.value === answer.why
                    ? answer.value
                    : answer.value + ". " + answer.why}
                </details>
              </section>
            ))}
            <label>
              Minhas anotações
              <textarea
                value={s[notes] || ""}
                onChange={(e) => update({ [notes]: e.target.value })}
              />
            </label>
            <button
              className="primary"
              onClick={() => update({ [read]: s[read] ? "" : "1" })}
            >
              {s[read] ? "Marcar como não lido" : "Concluir leitura"}
            </button>
          </>
        );
      }}
    </Bank>
  );
}
