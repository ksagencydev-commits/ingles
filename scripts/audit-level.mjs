import assert from "node:assert/strict";
import fs from "node:fs";
const read = (name) =>
  JSON.parse(fs.readFileSync("public/content/" + name + ".json", "utf8"));
const code = process.argv[2]?.toLowerCase() || "a1";
const levels = read("manifest"),
  level = levels.find((l) => l.id === code);
const quotas = {
  a1: [800, [25, 30, 25, 20, 0, 0], 60, 20, 50, 120, 80],
  a2: [1200, [30, 45, 45, 30, 0, 0], 100, 30, 80, 200, 120],
  b1: [1800, [30, 50, 60, 40, 20, 0], 150, 50, 120, 280, 170],
  b2: [2200, [30, 50, 70, 60, 40, 0], 190, 70, 175, 360, 230],
  c1: [2800, [30, 50, 70, 70, 50, 30], 250, 85, 225, 430, 300],
  c2: [3500, [30, 50, 80, 80, 70, 40], 300, 100, 300, 500, 350],
};
const [minimum, sizes, ...targets] = quotas[code];
const index = level.units.flatMap((u) => u.lessons);
assert.equal(index.length, level.units.length * 5);
const lessons = index.map((id) => read(code + "/" + id));
const clean = (t) => t.trim().toLowerCase().replace(/\s+/g, " ");
const prompts = lessons.flatMap((l) => l.exercises.map((e) => clean(e.prompt)));
assert.equal(prompts.length, new Set(prompts).size, "Enunciados idênticos");
assert(prompts.length >= index.length * 15);
const terms = lessons.flatMap((l) => l.words.map((w) => clean(w.en)));
const spellings = new Set(terms);
assert(
  spellings.size >= minimum,
  "Grafias distintas: " + spellings.size + " de " + minimum,
);
const catalog = read("translations").filter((t) => t.level === level.level);
assert.deepEqual(
  ["Muito curto", "Curto", "Médio", "Longo", "Extenso", "Projeto"].map(
    (s) => catalog.filter((t) => t.size === s).length,
  ),
  sizes,
);
const banks = ["writing", "conversation", "reading", "listening", "speaking"];
for (const [i, k] of banks.entries()) {
  const metas = read(k + "/index").filter((t) => t.level === level.level);
  assert.equal(metas.length, targets[i], k);
  for (const meta of metas) {
    const t = read(k + "/" + code + "/" + meta.id);
    if (k === "writing")
      assert.equal(t.model.en.trim().split(/\s+/).length, t.words, t.id);
    if (k === "conversation") {
      assert(t.nodes[0].next.length >= 2, t.id);
      for (const id of t.nodes[0].next)
        assert(t.nodes.find((n) => n.id === id)?.why, t.id);
    }
    if (k === "reading") assert(t.inference?.answer?.why, t.id);
  }
}
const exam = read(code + "/" + code + "-exam");
assert.equal(exam.scope, "level");
assert.equal(exam.target, code);
assert.equal(
  exam.questions.reduce((n, q) => q.weight + n, 0),
  100,
);
assert(read("pronunciation/" + code).length >= 1);
const labs = read("labs-" + code);
assert.equal(new Set(labs.map((l) => l.key)).size, 8);
console.log({
  level: level.level,
  lessons: lessons.length,
  exercises: prompts.length,
  terms: terms.length,
  spellings: spellings.size,
  translations: catalog.length,
  levelQuestions: exam.questions.length,
});
