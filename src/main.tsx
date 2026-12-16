import Pronunciation from "./content/Pronunciation";
import Workshops from "./content/Workshops";
import Dictionary from "./content/Dictionary";
import Oral from "./content/Oral";
import Reading from "./content/Reading";
import Conversation from "./content/Conversation";
import Writing from "./content/Writing";
import Translate, { type TextInfo } from "./content/Translate";
let translations: TextInfo[];
import { Index, Study } from "./content/Study";
import type { Level } from "./content/schema";
let matrix: Level[];
import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, useLocation, useNavigate } from "react-router-dom";
import {
  Volume2,
  House,
  Map,
  Languages,
  Shapes,
  UserRound,
  Flame,
  Gem,
  Star,
  ChevronRight,
  ArrowLeft,
  Check,
  Headphones,
  MessagesSquare,
  PenLine,
  BookOpen,
  Mic,
  Layers,
  RotateCcw,
  Library,
  Play,
  Heart,
  Sun,
  Moon,
  Trophy,
  Settings,
  Database,
  Store,
  ChartColumn,
  X,
  CloudCheck,
  WifiOff,
  GraduationCap,
} from "lucide-react";
import "./style.css";
import type demo from "../public/demo.json";
let d: typeof demo;
import { today, read, save, restore, backup, type State } from "./store";
import AudioLab from "./AudioLab";

const tabs = [
  ["", "Início", House],
  ["curso", "Curso", Map],
  ["traducao", "Tradução", Languages],
  ["pratica", "Prática", Shapes],
  ["perfil", "Perfil", UserRound],
] as const;
const labs = [
  ["traducao", "Tradução", Languages, "Textos bilíngues", "#3478ed"],
  ["redacao", "Redação", PenLine, "Escrita", "#ed5192"],
  ["conversa", "Conversação", MessagesSquare, "Diálogos", "#8b48ee"],
  ["listening", "Listening", Headphones, "Escuta", "#089ebd"],
  ["oficinas/grammar", "Gramática", BookOpen, "Revisão por tema", "#ea8528"],
  ["palavras", "Vocabulário", Layers, "Flashcards", "#13a673"],
  ["pronuncia", "Pronúncia", Volume2, "Sons e ritmo", "#4b76eb"],
  ["speaking", "Speaking", Mic, "Fala", "#dd5683"],
  ["biblioteca", "Biblioteca", Library, "Leitura", "#6862e8"],
  ["oficinas", "Oficinas", GraduationCap, "Inglês em contexto", "#7c3aed"],
  ["revisao", "Revisão", RotateCcw, "Exercícios", "#428fe3"],
] as const;
const profile = [
  ["inicio", "Boas-vindas", GraduationCap],
  ["ajustes", "Preferências", Settings],
  ["dados", "Dados e backups", Database],
  ["estatisticas", "Estatísticas", ChartColumn],
  ["medalhas", "Conquistas", Trophy],
  ["loja", "Loja", Store],
] as const;
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const count = (s: string) => normalize(s).split(" ").filter(Boolean).length;
function Bar({ value }: { value: number }) {
  return (
    <progress
      max="1"
      value={value}
      aria-label={Math.round(value * 100) + "%"}
    />
  );
}
function Lex({ pose = "book" }: { pose?: string }) {
  return (
    <svg
      className="lex"
      viewBox="0 0 200 200"
      aria-label="Lex, a raposa roxa"
      role="img"
    >
      <image href="./lex.svg" width="200" height="200" />
      {pose === "book" ? (
        <>
          <path
            d="M38 133L100 146L162 133L153 185L100 196L47 185Z"
            fill="#ffad18"
            stroke="#ab590b"
            strokeWidth="3"
          />
          <path
            d="M42 127Q76 124 100 140Q124 124 158 127L154 135L100 149L46 135"
            fill="white"
          />
          <path d="M100 147V195" stroke="#ffdb70" strokeWidth="6" />
          <Star x="118" y="148" width="20" fill="white" color="white" />
        </>
      ) : pose === "win" ? (
        <Trophy
          x="64"
          y="120"
          width="72"
          height="72"
          fill="#ffc733"
          color="#ffea80"
        />
      ) : pose === "listen" ? (
        <path
          d="M22 88C-3 -11 203 -11 178 88M17 74V98M183 74V98"
          stroke="#ffc733"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
      <g fill="#c084fc" stroke="#8235d3" strokeWidth="2">
        <ellipse
          cx={pose === "wave" ? 24 : 52}
          cy={pose === "wave" ? 123 : 162}
          rx="14"
          ry="18"
        />
        <ellipse
          cx={pose === "think" ? 99 : 148}
          cy={pose === "think" ? 130 : 162}
          rx="14"
          ry="18"
        />
      </g>
    </svg>
  );
}
function App({ initial }: { initial: State }) {
  const [s, set] = useState(initial),
    [error, fail] = useState(""),
    [offline, ready] = useState(false);
  function update(p: State, replace = false) {
    const next = replace ? { theme: "Sistema", ...p } : { ...s, ...p };
    set(next);
    save(next).catch(() =>
      fail("Não foi possível salvar. Exporte um backup antes de sair."),
    );
  }
  const nav = useNavigate(),
    path = useLocation().pathname.slice(1),
    go = (p: string) => nav("/" + p);
  const [page, id] = path.split("/");
  const [checked, check] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    check(false);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [path]);
  useEffect(() => {
    const timer = setInterval(() => setTick(today()), 30000);
    return () => clearInterval(timer);
  }, []);
  const [, setTick] = useState(today());
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      const previous = navigator.serviceWorker.controller;
      const refresh = () => {
        if (
          previous &&
          location.hash === "#/estudo/a1-u01-spelling" &&
          !document.querySelector("textarea:focus")
        )
          location.reload();
      };
      navigator.serviceWorker.addEventListener("controllerchange", refresh);
      navigator.serviceWorker
        .register("./sw.js", { updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => ready(true))
        .catch(() => fail("Cache offline indisponível."));
      return () =>
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          refresh,
        );
    }
  }, []);
  const theme = s.theme || "Sistema",
    dark =
      theme === "Escuro" ||
      (theme === "Sistema" &&
        matchMedia("(prefers-color-scheme:dark)").matches);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme:dark)"),
      apply = () =>
        document.documentElement.classList.toggle(
          "dark",
          theme === "Escuro" || (theme === "Sistema" && media.matches),
        );
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
  const day = today(),
    date = (offset: number) => {
      const t = new Date();
      t.setDate(t.getDate() + offset);
      return today(t);
    };
  const active = (n: number) => !!s["day" + date(n)];
  let streak = 0;
  while (active((active(0) ? 0 : -1) - streak)) streak++;
  const mark = (key: string) => ({ ["day" + day]: "1", [day + key]: "1" });
  const goals = [
    ["lesson", "Concluir uma aula", GraduationCap, "#7c3aed"],
    ["words", "Revisar 5 palavras", Layers, "#16b875"],
    ["text", "Traduzir um texto", Languages, "#3887fa"],
  ] as const;
  const score = Object.keys(s).filter((k) => k.startsWith("day")).length;
  const progress = d.questions.filter((_, i) => s["q" + i]).length;
  const available = matrix.flatMap((l) =>
    l.units.flatMap((u, j) =>
      u.lessons.map((id, i) => ({
        id,level:l.level,
        title: u.topics[i],
        label: l.level + " · Unidade " + (j + 1) + " · Aula " + (i + 1),
      })),
    ),
  );
  const preferred=available.filter(a=>a.level===(s.course||'A1'))
  const current =
    preferred.find((a) => a.id === s.current && !s["done:" + a.id]) ||
    preferred.find((a) => !s["done:" + a.id]) ||
    available.find((a) => !s["done:" + a.id]) ||
    available[0];
  const completed = available.filter((a) => s["done:" + a.id]).length;
  const section = tabs.some(([p]) => p === page)
    ? page
    : profile.some(([p]) => p === page)
      ? "perfil"
      : ["aula", "resultado", "estudo"].includes(page)
        ? "curso"
        : ["texto", "historico"].includes(page)
          ? "traducao"
          : "pratica";
  const cards = (all = false) => (
    <div className="grid">
      {labs
        .slice(all ? 1 : 0, all ? undefined : 4)
        .map(([p, t, I, sub, color]) => (
          <button className="card row" key={p} onClick={() => go(p)}>
            <span className="tile" style={{ color }}>
              <I />
            </span>
            <span>
              {t}
              <small>{sub}</small>
            </span>
            <ChevronRight className="end" />
          </button>
        ))}
    </div>
  );
  const week = (
    <div className="card week">
      <div className="row">
        <b>Sua sequência</b>
        <strong className="end orange">
          <Flame fill="currentColor" /> {streak} {streak === 1 ? "dia" : "dias"}
        </strong>
      </div>
      <div className="days">
        {Array.from("STQQSSD", (l, i) => {
          let n = i - ((new Date().getDay() + 6) % 7);
          return (
            <span key={i}>
              {l}
              <em className={n === 0 ? "today" : ""}>
                {active(n) ? (
                  <Check />
                ) : n === 0 ? (
                  <Flame fill="currentColor" />
                ) : (
                  "·"
                )}
              </em>
            </span>
          );
        })}
      </div>
    </div>
  );
  const reviewedToday=Math.min(5,Object.keys(s).filter(k=>k.startsWith(day+"visit:")&&s[k]).length+d.words.filter((_,i)=>s[day+'word'+i]).length)
  function home() {
    return (
      <>
        <h1>Hello, {s.name || "Ketlyn"}!</h1>
        <p>Pronta para aprender algo novo hoje?</p>
        <div className="dashboard">
          {week}
          <section className="hero">
            <div className="art">
              <i>✦</i>
              <i>✦</i>
              <i>✧</i>
              <Lex />
            </div>
            <label>
              {completed === available.length
                ? "REVISE SUA AULA"
                : "SUA PRÓXIMA AULA"}
            </label>
            <h2>{current.title}</h2>
            <div>{current.label}</div>
            <Bar value={completed / available.length} />
            <button
              className="primary"
              onClick={() => go("estudo/" + current.id)}
            >
              <Play size={18} fill="currentColor" />
              Continuar aula
            </button>
          </section>
          <section className="goals">
            <h2>Metas de hoje</h2>
            <div className="card">
              {goals.map(([k, t, I, color], i) => (
                <button
                  className="row"
                  key={k}
                  onClick={() => go(["curso", "palavras", "traducao"][i])}
                >
                  <I color={color} />
                  <span
                    style={
                      {
                        flex: 1,
                        accentColor: color,
                        "--fill": color,
                      } as React.CSSProperties
                    }
                  >
                    {t}
                    <Bar
                      value={
                        s[day + k]
                          ? 1
                          : i === 1
                            ? reviewedToday / 5
                            : i === 0 && !s.finished
                              ? progress / 3
                              : 0
                      }
                    />
                  </span>
                  {s[day + k] ? (
                    <Check />
                  ) : (
                    <small>
                      {i === 1
                        ? reviewedToday +
                          "/5"
                        : "0/1"}
                    </small>
                  )}
                </button>
              ))}
            </div>
          </section>
          <section className="practice">
            <h2>Pratique do seu jeito</h2>
            {cards()}
          </section>
        </div>
      </>
    );
  }
  const choices = (key: string, items: string[], def = items[0]) => (
    <div className="chips">
      {items.map((t) => (
        <button
          key={t}
          aria-pressed={(s[key] || def) === t}
          onClick={() => update({ [key]: t })}
        >
          {t}
        </button>
      ))}
    </div>
  );
  const field = (k: string, label: string, area = false) => {
    const Tag = area ? "textarea" : "input";
    return (
      <label>
        {label}
        <Tag
          value={s[k] || ""}
          onChange={(e) => update({ [k]: e.target.value })}
        />
      </label>
    );
  };
  const action = (t: string, p: string) => (
    <button className="primary" onClick={() => go(p)}>
      {t}
    </button>
  );
  function lesson() {
    const i = Number(id),
      q = d.questions[i];
    if (!q) return action("Curso", "curso");
    const a = s["draft" + i] || "",
      ok = normalize(a) === normalize(q.answer);
    return (
      <>
        <Bar value={(i + 1) / 3} />
        <small>Questão {i + 1} de 3</small>
        <Lex pose={checked ? "wave" : "think"} />
        <h2>{q.title}</h2>
        {q.text && <p>{q.text}</p>}
        {q.options?.map((t) => (
          <button
            key={t}
            disabled={checked}
            aria-pressed={a === t}
            onClick={() => {
              update({ ["draft" + i]: t });
            }}
          >
            {t}
          </button>
        )) ?? (
          <label>
            Sua resposta
            <input
              disabled={checked}
              value={a}
              onChange={(e) => update({ ["draft" + i]: e.target.value })}
            />
          </label>
        )}
        {checked ? (
          <>
            <div role="status" className={ok ? "good" : "bad"}>
              {ok ? <Check /> : <X />}
              {ok ? " Muito bem!" : " Resposta esperada"} <b>{q.answer}</b>
              <br />
              {q.why}
            </div>
            {!ok && (
              <button onClick={() => check(false)}>Tentar novamente</button>
            )}
            <button
              className="primary"
              onClick={() => {
                const done = d.questions.every((_, j) => i === j || s["q" + j]);
                update({
                  ...mark("study"),
                  ["q" + i]: ok ? "yes" : "no",
                  ["draft" + i]: "",
                  ...(done ? { finished: "1", ...mark("lesson") } : {}),
                });
                go(
                  done && !s.finished
                    ? "resultado"
                    : i === 2
                      ? done
                        ? "resultado"
                        : "curso"
                      : "aula/" + (i + 1),
                );
              }}
            >
              Continuar
            </button>
          </>
        ) : (
          <button
            disabled={!a.trim()}
            className="primary"
            onClick={() => check(true)}
          >
            Verificar resposta
          </button>
        )}
      </>
    );
  }
  const dir = s.direction === "PT → EN" ? 1 : 0;
  const allTexts = [
    ...translations,
    ...d.texts.map((t) => ({
      ...t,
      size: "Curto",
      counts: [0, 1].map((i) => count(t.lines.map((l) => l[i]).join(" "))),
    })),
  ];
  function catalog() {
    const list = allTexts.filter(
      (t) =>
        (!levels.includes(s.level) || t.level === s.level) &&
        (!s.themeText || s.themeText === "Todos" || s.themeText === t.theme) &&
        (!s.size || ["Todos", t.size].includes(s.size)) &&
        (!s.favs || s["fav" + t.id]) &&
        normalize(t.name).includes(normalize(s.search || "")),
    );
    return (
      <>
        <h1>Translation Lab</h1>
        <p>Escolha um texto para praticar nos dois sentidos.</p>
        {field("search", "Buscar por título")}Nível
        {choices("level", ["Todos", ...levels])}Tamanho
        {choices("size", [
          "Todos",
          "Muito curto",
          "Curto",
          "Médio",
          "Longo",
          "Extenso",
          "Projeto",
        ])}
        <label>
          Tema
          <select
            value={s.themeText || "Todos"}
            onChange={(e) => update({ themeText: e.target.value })}
          >
            {["Todos", ...new Set(allTexts.map((t) => t.theme))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {choices("direction", ["EN → PT", "PT → EN"])}
        <div className="row">
          <button
            aria-pressed={!!s.favs}
            onClick={() => update({ favs: s.favs ? "" : "1" })}
          >
            <Heart /> Favoritos
          </button>
          <button onClick={() => go("historico")}>Histórico</button>
        </div>
        {list.map((t) => (
          <div className="card row" key={t.id}>
            <button className="plain" onClick={() => go("texto/" + t.id)}>
              {t.name}
              <small>
                {t.level} · {t.theme} · {t.counts[dir]} palavras ·{" "}
                {s["done" + t.id + dir] ? "Concluído" : "Disponível"}
              </small>
            </button>
            <button
              className="end"
              aria-label={"Favoritar " + t.name}
              aria-pressed={!!s["fav" + t.id]}
              onClick={() =>
                update({ ["fav" + t.id]: s["fav" + t.id] ? "" : "1" })
              }
            >
              <Heart />
            </button>
          </div>
        ))}
        {!list.length && <p>Nenhum texto com esses filtros.</p>}
      </>
    );
  }
  function editor() {
    if (translations.some((t) => t.id === id))
      return (
        <Translate key={id + dir} id={id} dir={dir} s={s} update={update} />
      );
    const t = d.texts.find((x) => x.id === id);
    if (!t) return catalog();
    const k = id + dir;
    const percent =
      (100 *
        t.lines.filter(
          (l, i) => normalize(l[1 - dir]) === normalize(s[k + i] || ""),
        ).length) /
      t.lines.length;
    return (
      <>
        <h1>{t.name}</h1>
        <p>
          Exemplo local · porcentagem de trechos iguais à referência, ignorando
          pontuação e maiúsculas. Outras traduções podem ser válidas.
        </p>
        {t.lines.map((l, i) => (
          <div key={i}>
            {field(k + i, l[dir], true)}
            <details>
              <summary>Revelar tradução</summary>
              {l[1 - dir]}
            </details>
          </div>
        ))}
        <button
          className="primary"
          disabled={t.lines.some((_, i) => !s[k + i]?.trim())}
          onClick={() => {
            check(true);
            update({ ...mark("text"), ["done" + k]: percent + "%" });
          }}
        >
          Corrigir
        </button>
        {checked && <b role="status">{percent}% de correspondência atual</b>}
      </>
    );
  }
  function screen(): ReactNode {
    switch (page) {
      case "":
        return home();
      case "curso":
        return (
          <>
            <h1>Meu curso</h1>
            {choices("course", levels)}
            {choices("view", ["Trilha", "Lista"])}
            <Index levels={matrix} s={s} update={update} />
            {action("Aula extra · My Daily Routine", "gramatica")}
          </>
        );
      case "estudo":
        return <Study key={id} id={id} s={s} update={update} />;
      case "gramatica":
        return (
          <>
            <Lex />
            <h1>Presente simples</h1>
            <p>{d.intro}</p>
            <article>
              {d.texts[0].lines.map(([a, b]) => (
                <p key={a}>
                  {a}
                  <small>{b}</small>
                </p>
              ))}
            </article>
            {action("Iniciar exercícios", "aula/0")}
          </>
        );
      case "aula":
        return lesson();
      case "resultado":
        return (
          <div className="celebrate">
            <div className="confetti" aria-hidden>
              {Array.from({ length: 20 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: i * 5 + "%",
                    animationDelay: (i % 4) * 80 + "ms",
                    background: ["#7c3aed", "#fbbf24", "#06b6d4"][i % 3],
                  }}
                />
              ))}
            </div>
            <Lex pose="win" />
            <h1>{s.finished ? "Aula concluída!" : "Minha aula"}</h1>
            <p>
              {d.questions.filter((_, i) => s["q" + i] === "yes").length} de 3
              acertos
            </p>
            {s.finished && (
              <h2>
                <Star /> 30 XP · <Gem /> 5 gemas
              </h2>
            )}
            {action("Voltar ao início", "")}
          </div>
        );
      case "traducao":
        return catalog();
      case "texto":
        return editor();
      case "historico":
        return (
          <>
            <h1>Últimos resultados</h1>
            {allTexts.flatMap((t) =>
              [0, 1].map(
                (i) =>
                  s["done" + t.id + i] && (
                    <p key={t.id + i}>
                      {t.name} · {i ? "PT → EN" : "EN → PT"} ·{" "}
                      {s["done" + t.id + i]}
                    </p>
                  ),
              ),
            )}
            {!Object.keys(s).some(
              (k) => k.startsWith("done") && !k.startsWith("done:"),
            ) && (
              <p>Conclua sua primeira tradução para ver o resultado aqui.</p>
            )}
          </>
        );
      case "pronuncia":
        return <Pronunciation />;
      case "oficinas":
        return <Workshops category={id} s={s} update={update} />;
      case "pratica":
        return (
          <>
            <h1>Prática</h1>
            {cards(true)}
          </>
        );
      case "redacao":
        return (
          <>
            <Writing s={s} update={update} />
            {action("Extra · My morning", "extra-redacao")}
          </>
        );
      case "extra-redacao":
        return (
          <>
            <h1>My morning</h1>
            <p>{d.writing.prompt}</p>
            <small>Apoio · {d.words.map((w) => w[0]).join(" · ")}</small>
            {field("essay", "Sua redação", true)}
            <p>{count(s.essay || "")} palavras · meta de 20</p>
            <button
              className="primary"
              disabled={!s.essay?.trim()}
              onClick={() => update({ submitted: s.essay, ...mark("essay") })}
            >
              Concluir tentativa
            </button>
            {s.submitted && s.essay === s.submitted && (
              <details>
                <summary>Ver redação modelo</summary>
                <article>{d.writing.model}</article>
                <p>{d.writing.translation}</p>
                {d.writing.note}
              </details>
            )}
          </>
        );
      case "conversa":
        return (
          <>
            <h1>Conversação</h1>
            <Conversation s={s} update={update} />
            {action("Extra · Good morning", "extra-conversa")}
          </>
        );
      case "extra-conversa":
        return (
          <>
            <Lex pose="wave" />
            <h1>{d.dialog[0]}</h1>
            {[1, 2].map((n) => (
              <button
                key={n}
                onClick={() => update({ reply: String(n), ...mark("talk") })}
              >
                {d.dialog[n][0]}
              </button>
            ))}
            {["1", "2"].includes(s.reply) && (
              <p role="status">{d.dialog[+s.reply][1]}</p>
            )}
          </>
        );
      case "listening":
      case "speaking":
        return (
          <>
            <Lex pose="listen" />
            <Oral
              key={page}
              speaking={page === "speaking"}
              s={s}
              update={update}
            />
            {action("Exemplo extra", "extra-" + page)}
          </>
        );
      case "extra-listening":
      case "extra-speaking":
        return (
          <>
            <Lex pose="listen" />
            <AudioLab
              key={page}
              speaking={page === "extra-speaking"}
              text={d.texts[0].lines[0][0]}
            />
          </>
        );
      case "biblioteca":
        return (
          <>
            <h1>Biblioteca</h1>
            <Reading s={s} update={update} />
            {action("Extra · Textos da primeira versão", "extra-biblioteca")}
          </>
        );
      case "extra-biblioteca":
        return (
          <>
            <h1>Biblioteca</h1>
            {d.texts.map((t) => (
              <details key={t.id}>
                <summary>
                  {t.level} · {t.name}
                </summary>
                <article lang="en">
                  {t.lines.map((l) => l[0]).join(" ")}
                </article>
                {field("note" + t.id, "Notas", true)}
              </details>
            ))}
          </>
        );
      case "dicionario":
        return <Dictionary s={s} update={update} />;
      case "palavras": {
        const n = d.words.findIndex((_, i) => !s[day + "word" + i]);
        return (
          <>
            <h1>Flashcards</h1>
            {action("Abrir dicionário", "dicionario")}
            {action("Expressões em contexto", "oficinas/vocabulary")}
            {n < 0 ? (
              <>
                <p>Você revisou as cinco palavras!</p>
                <button
                  onClick={() =>
                    update(
                      Object.fromEntries(
                        d.words.map((_, i) => [day + "word" + i, ""]),
                      ),
                    )
                  }
                >
                  Recomeçar
                </button>
              </>
            ) : (
              <>
                <Bar value={n / 5} />
                <button className="flash" onClick={() => check(!checked)}>
                  {d.words[n][+checked]}
                  <small>Virar cartão</small>
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    update({
                      [day + "word" + n]: "1",
                      ...mark(n === 4 || reviewedToday>=4 ? "words" : "card"),
                    });
                    check(false);
                  }}
                >
                  Próxima
                </button>
              </>
            )}
          </>
        );
      }
      case "revisao":
        return (
          <>
            <h1>Revisão</h1>
            {d.questions.map(
              (q, i) =>
                s["q" + i] === "no" && (
                  <button key={i} onClick={() => go("aula/" + i)}>
                    {q.title}
                  </button>
                ),
            )}
            {!d.questions.some((_, i) => s["q" + i] === "no") && (
              <p>Nenhuma questão pendente.</p>
            )}
          </>
        );
      case "perfil":
        return (
          <>
            <Lex pose="wave" />
            <h1>{s.name || "Ketlyn"}</h1>
            <p>
              {current.level} · {(completed + Number(!!s.finished)) * 30} XP ·{" "}
              {(completed + Number(!!s.finished)) * 5} gemas
            </p>
            {profile.map(([p, t, I]) => (
              <button key={p} className="row" onClick={() => go(p)}>
                <I />
                {t}
                <ChevronRight className="end" />
              </button>
            ))}
            <small>
              {offline ? <CloudCheck /> : <WifiOff />}{" "}
              {offline
                ? "Disponível offline"
                : "Cache offline ainda não confirmado"}
            </small>
          </>
        );
      case "inicio":
        return (
          <>
            <Lex pose="wave" />
            <h1>Olá, eu sou o Lex!</h1>
            <p>
              Vamos praticar inglês com aulas curtas e traduções. Seu progresso
              fica neste aparelho.
            </p>
            {field("name", "Seu nome")}
            <b>Qual é seu nível?</b>
            {choices("course", levels)}
            <small>
              Escolha um nível para explorar a trilha. Os módulos ainda em produção estão identificados no curso.
            </small>
            {action("Começar", "")}
          </>
        );
      case "ajustes":
        return (
          <>
            <h1>Preferências</h1>
            {field("name", "Como podemos chamar você?")}Aparência
            {choices("theme", ["Sistema", "Claro", "Escuro"])}
          </>
        );
      case "dados":
        return (
          <>
            <h1>Dados e backups</h1>
            <p>
              Seu progresso fica neste navegador. Salve uma cópia antes de
              limpar os dados ou trocar de aparelho.
            </p>
            <button className="primary" onClick={() => backup(s)}>
              Exportar backup
            </button>
            <label>
              Importar backup JSON
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f)
                    try {
                      const data = restore(await f.text());
                      if (
                        confirm(
                          "Substituir seu progresso e preferências pelos do backup?",
                        )
                      ) {
                        update(data, true);
                        go("perfil");
                      }
                    } catch {
                      fail("Backup inválido. Seus dados foram mantidos.");
                    }
                }}
              />
            </label>
          </>
        );
      case "estatisticas":
        return (
          <>
            <h1>Estatísticas</h1>
            {week}
            <p>
              {score} dias de prática · {completed} aulas concluídas ·{" "}
              {progress}/3 atividades extras
            </p>
          </>
        );
      case "medalhas":
        return (
          <>
            <Trophy />
            <h1>Primeiros passos</h1>
            {s.finished || completed
              ? "Conquista desbloqueada!"
              : "Conclua sua primeira aula."}
          </>
        );
      case "loja":
        return (
          <>
            <h1>Loja</h1>
            <p>Prévia da Fase 4 · apenas gemas virtuais</p>
            {[
              "Proteção de sequência",
              "XP em dobro",
              "Temas e fundos",
              "Roupas do Lex",
              "Avatares",
            ].map((t) => (
              <div className="card" key={t}>
                <Gem /> {t}
              </div>
            ))}
          </>
        );
      default:
        return action("Início", "");
    }
  }
  return (
    <>
      <header>
        <div className="row">
          <button className="brand" onClick={() => go("")}>
            <span>
              <BookOpen />
            </span>{" "}
            English App
          </button>
          <span className="end orange" title="Dias seguidos">
            <Flame fill="currentColor" />
            {streak}
          </span>
          <span className="gold" title="XP">
            <Star fill="#fbbf24" />
            {(completed + Number(!!s.finished)) * 30}
          </span>
          <span className="cyan" title="Gemas">
            <Gem />
            {(completed + Number(!!s.finished)) * 5}
          </span>
          <button
            aria-label="Alternar tema"
            onClick={() => update({ theme: dark ? "Claro" : "Escuro" })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <main key={path} tabIndex={-1} className={page ? "inner" : ""}>
        {page && section !== page && (
          <button
            className="back"
            onClick={() => (history.state?.idx ? nav(-1) : go(section))}
          >
            <ArrowLeft /> Voltar
          </button>
        )}
        {error && (
          <button role="alert" onClick={() => fail("")}>
            {error} ×
          </button>
        )}
        {screen()}
      </main>
      <footer>
        <nav>
          {tabs.map(([p, t, I]) => (
            <button
              key={p}
              aria-current={section === p ? "page" : undefined}
              onClick={() => go(p)}
            >
              <I />
              {t}
            </button>
          ))}
        </nav>
      </footer>
    </>
  );
}
document.documentElement.classList.toggle(
  "dark",
  localStorage.getItem("english-v1") === "Escuro",
);
const root = createRoot(document.getElementById("root")!);
Promise.all([
  read(),
  fetch("./demo.json").then((r) => r.json()),
  fetch("./content/translations.json").then((r) => r.json()),
  fetch("./content/manifest.json").then((r) => r.json()),
])
  .then(([initial, content, catalogIndex, levels]) => {
    translations = catalogIndex;
    matrix = levels;
    d = content;
    root.render(
      <HashRouter>
        <App initial={initial} />
      </HashRouter>,
    );
  })
  .catch(() =>
    root.render(
      <p>
        Não foi possível abrir a aula. Verifique a conexão e o armazenamento
        local e recarregue o aplicativo.
      </p>,
    ),
  );
