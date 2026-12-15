import type { Conversation, ConversationNode } from "./schema";
import Bank, { type Props } from "./Bank";
export default function ConversationLab({ s, update }: Props) {
  return (
    <Bank<Conversation> kind="conversation" s={s}>
      {(d) => {
        const nodes = d.nodes as (ConversationNode & { why?: string })[],
          start = nodes[0],
          chosen = nodes.find((n) => n.id === s[d.id]),
          reply = nodes.find((n) => n.id === chosen?.next[0]);
        return (
          <>
            <h2>{d.context}</h2>
            <p>{d.objective}</p>
            <b>
              {start.speaker} · {start.en}
            </b>
            <details>
              <summary>Tradução da pergunta</summary>
              {start.pt}
            </details>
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
                Experimente a outra resposta para comparar.
              </section>
            )}
          </>
        );
      }}
    </Bank>
  );
}
