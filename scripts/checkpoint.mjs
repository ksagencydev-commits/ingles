import fs from "node:fs";
import { execFileSync } from "node:child_process";
execFileSync("npm", ["run", "content"], { stdio: "inherit" });
const load = (p) =>
  JSON.parse(fs.readFileSync("public/content/" + p + ".json", "utf8"));
const units = load("manifest").flatMap((l) => l.units),
  published = units.filter((u) => u.lessons.length),
  last = published.at(-1),
  next = units.find((u) => !u.lessons.length);
const lessons = published.flatMap((u) =>
  u.lessons.map((id) => load(u.level.toLowerCase() + "/" + id)),
);
const total = (k) => lessons.reduce((n, l) => n + l[k].length, 0);
const banks = [
  "translations",
  "writing",
  "conversation",
  "reading",
  "listening",
  "speaking",
];
const counts = banks.map(
  (b) => load(b === "translations" ? b : b + "/index").length,
);
const recent = process.argv[2];
if (!recent) throw Error("Informe revisão e testes específicos");
const path = "docs/CONTENT_PROGRESS.md";
const prev = fs.readFileSync(path, "utf8").split("## Quadro atualizado")[0];
fs.writeFileSync(
  path,
  prev +
    "\n- " +
    last.id +
    " · " +
    recent +
    "\n\n## Quadro atualizado\n\n" +
    [
      "Última unidade validada — " + last.level + " · " + last.title,
      "Próxima unidade curricular — " +
        (next
          ? next.level + " · " + next.title + " · " + next.topics[0]
          : "nenhuma") +
        ". Completar e revisar os bancos do nível atual primeiro.",
      "Unidades " +
        published.length +
        "/120. Aulas " +
        lessons.length +
        "/600. Exercícios " +
        total("exercises") +
        "/9000. Fichas " +
        total("words") +
        "/12300. Cartões " +
        total("cards") +
        ". Avaliações de aula e unidade " +
        (lessons.length + published.length) +
        ".",
      "Grafias distintas no curso — " +
        new Set(lessons.flatMap((l) => l.words.map((w) => w.en.toLowerCase())))
          .size +
        ". As fichas incluem aplicações de uma mesma palavra em contextos diferentes.",
      "Traduções, leituras, diálogos, escutas e produções orais internos — " +
        lessons.length +
        " de cada, separados dos bancos.",
      "Bancos independentes — " +
        banks
          .map(
            (b, i) =>
              b + " " + counts[i] + "/" + [1350, 1050, 355, 950, 1890, 1250][i],
          )
          .join(", ") +
        ".",
      "Auditoria npm run content aprovada. Seguem pendentes as metas restantes, revisão pedagógica e validação integral do nível antes da passagem ao próximo.",
    ].join("\n\n") +
    "\n",
);
