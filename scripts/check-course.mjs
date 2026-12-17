import assert from "node:assert/strict";
import fs from "node:fs";

const code = process.argv[2]?.toLowerCase() ?? "a2";
const read = (name) =>
  JSON.parse(fs.readFileSync("public/content/" + name + ".json", "utf8"));
const level = read("manifest").find((l) => l.id === code);
assert(level, code);
const exercises = new Map(),
  terms = new Set(),
  exams = [];
let cards = 0;
const clean = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
function inspect(content) {
  const visible = JSON.stringify(content, (key, value) =>
    key === "ipa" ? undefined : value,
  );
  const leak = visible.match(/.{0,25}(?:[ɐ-ʿːˈˌθðæ]|&#x20;).{0,25}/);
  assert(!leak, content.id + " · " + leak?.[0]);
}
for (const unit of level.units) {
  assert.equal(unit.lessons.length, 5, unit.title);
  for (const id of unit.lessons) {
    const lesson = read(code + "/" + id);
    inspect(lesson);
    assert.equal(lesson.unit, unit.id);
    assert.equal(lesson.level, level.level);
    assert(lesson.exercises.length >= 15, id);
    for (const q of lesson.exercises) {
      const k = clean(q.prompt);
      assert(!exercises.has(k), id + " e " + exercises.get(k) + " · " + k);
      exercises.set(k, id);
    }
    for (const card of lesson.cards) {
      const w = lesson.words.find((w) => w.id === card.word);
      assert.equal(card.front, w.en, id);
      assert.equal(card.back, w.pt, id);
      terms.add(clean(w.en));
      cards++;
    }
    exams.push(lesson.assessment);
  }
  exams.push(read(code + "/" + unit.id + "-exam"));
}
exams.push(read(code + "/" + code + "-exam"));
for (const paper of exams) {
  inspect(paper);
  assert.equal(
    paper.questions.reduce((total, q) => total + q.weight, 0),
    100,
    paper.id,
  );
  for (const q of paper.questions) {
    assert(!exercises.has(clean(q.prompt)), paper.id + " · " + q.prompt);
  }
}
console.log({
  level: level.level,
  units: level.units.length,
  lessons: level.units.flatMap((u) => u.lessons).length,
  exercises: exercises.size,
  cards,
  spellings: terms.size,
  assessments: exams.length,
});
