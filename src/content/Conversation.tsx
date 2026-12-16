import type { Conversation, ConversationNode } from "./schema";
import Bank, { type Props } from "./Bank";
type Scenario = Conversation & {
  title: string;
  vocabulary: string[];
  expressions: string[];
  characters: string[];
};
export default function ConversationLab({ s, update }: Props) {
  return (
    <Bank<Scenario> kind="conversation" s={s}>
      {(d) => {
        const nodes = d.nodes as (ConversationNode & { why?: string })[],
          start = nodes[0],
          chosen = nodes.find((n) => n.id === s[d.id]),
          reply = nodes.find((n) => n.id === chosen?.next[0]);
        return (
          <>
            <h2>{d.title}</h2>
            <small>{d.characters.join(" e ")}</small>
            <p>{d.context}</p>
            <p>{d.objective}</p>
            <b>
              {start.speaker} · {start.en}
            </b>
            <details>
              <summary>Traduzir a fala</summary>
              {start.pt}
            </details>
            <details>
              <summary>Vocabulário e expressões</summary>
              {[...d.vocabulary, ...d.expressions].map((pair) => {
                const [en, pt] = pair.split("=");
                return (
                  <p key={en}>
                    <strong lang="en">{en}</strong> · {pt}
                  </p>
                );
              })}
            </details>
            <small>Escolha uma das duas respostas possíveis.</small>
            {nodes
              .filter((n) => start.next.includes(n.id))
              .map((n) => (
                <button
                  key={n.id}
                  aria-pressed={chosen === n}
                  onClick={() =>
                    update({ [d.id]: n.id, ["read:" + d.id]: "1" })
                  }
                >
                  {n.en}
                </button>
              ))}
            {chosen && reply && (
              <section role="status" className="card study">
                <b>
                  {reply.speaker} · {reply.en}
                </b>
                <p>{chosen.why}</p>
                <details>
                  <summary>Ver em português</summary>
                  {chosen.pt}
                  <p>{reply.pt}</p>
                </details>
                <button onClick={() => update({ [d.id]: "" })}>
                  Tentar outro caminho
                </button>
              </section>
            )}
          </>
        );
      }}
    </Bank>
  );
}
