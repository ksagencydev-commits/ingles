import fs from "node:fs";
import assert from "node:assert/strict";
import {
  WritingTask,ReadingText,SpeakingActivity,ListeningActivity,Conversation,Level,
  Lesson,
  Assessment,
  TranslationText,
  skills,
} from "../src/content/schema.ts";
const root = "public/content/",
  read = (p) => JSON.parse(fs.readFileSync(root + p, "utf8"));
const ids = new Set(),
  texts = new Set(),
  files = new Set(),
  lessons = [],
  checks = [];
function visit(x) {
  if (typeof x === "string")
    assert(x.trim() && !/lorem ipsum|placeholder|^todo$/i.test(x), x);
  if (x && typeof x === "object") {
    if (x.id) {
      assert(!ids.has(x.id), "ID duplicado " + x.id);
      ids.add(x.id);
    }
    Object.values(x).forEach(visit);
  }
}
function load(id, schema) {
  const f = id.slice(0, 2) + "/" + id + ".json";
  files.add(f);
  const data = schema.parse(read(f));
  assert.equal(data.id, id);
  visit(data);
  return data;
}
const levels = read("manifest.json").map((l) => Level.parse(l));
assert.deepEqual(
  levels.map((l) => l.units.length),
  [15, 15, 20, 20, 25, 25],
);
visit(levels);
for (const level of levels)
  for (const unit of level.units) {
    assert.equal(unit.level, level.level);
    if (!unit.lessons.length) continue;
    assert.equal(unit.lessons.length, 5, unit.title);
    for (const id of unit.lessons) {
      const l = load(id, Lesson);
      lessons.push(l);
      checks.push(l.assessment);
      assert(l.unit === unit.id && l.level === level.level);
      assert(
        l.requires.every((r) => lessons.some((a) => a.id === r) && r !== id),
      );
      for (const t of [l.translation, l.reading, l.listening]) {
        assert(!texts.has(t.en), t.en);
        texts.add(t.en);
      }
      assert.equal(l.words.length, l.cards.length);
      for (const w of l.words)
        assert(
          l.examples.some((e) => e.id === w.example) &&
            l.cards.some(
              (c) =>
                c.word === w.id && c.example === w.example && c.lesson === id,
            ),
        );
      for (const n of l.dialogue.nodes)
        assert(n.next.every((k) => l.dialogue.nodes.some((x) => x.id === k)));
      for (const q of l.exercises) {
        assert(
          q.lesson === id && q.unit === unit.id && q.level === level.level,
        );
        if (q.options.length)
          assert(
            q.options.length >= 2 &&
              new Set(q.options).size === q.options.length &&
              q.options.includes(q.answer.value),
            q.prompt,
          );
      }
    }
    checks.push(load(unit.id + "-exam", Assessment));
  }
for (const a of checks) {
  assert(ids.has(a.target));
  const weights = a.level.startsWith("A")
    ? [20, 15, 15, 10, 15, 15, 10]
    : [15, 10, 15, 15, 15, 15, 15];
  assert.deepEqual(
    skills.map((s) => a.questions.find((q) => q.skill === s)?.weight),
    weights,
  );
}
const catalog = read("translations.json");
files.add("translations.json");
for (const meta of catalog) {
  const t = load(meta.id, TranslationText),
    units = t.paragraphs.flat();
  assert.equal(t.title, meta.name);
  assert.equal(t.level, meta.level);
  assert.equal(t.theme, meta.theme);
  assert.equal(
    units.reduce((v, u) => v + u.weight, 0),
    100,
  );
  const counts = ["en", "pt"].map((k) =>
    units.reduce((n, u) => n + u[k].split(/\s+/).length, 0),
  );
  assert.deepEqual(counts, meta.counts);
  assert.equal(t.words, counts[0]);
  if (t.level === "A1") assert(t.words >= 10 && t.words <= 180, t.title);
  const en = units.map((u) => u.en).join(" ");
  assert(!texts.has(en));
  texts.add(en);
}
const banks={writing:WritingTask,reading:ReadingText,conversation:Conversation,listening:ListeningActivity,speaking:SpeakingActivity}
const counts={}
for(const [bank,schema] of Object.entries(banks)){
 const path=bank+'/index.json'
 if(!fs.existsSync(root+path)) continue
 files.add(path)
 const index=read(path)
 counts[bank]=index.length
 for(const meta of index){
 const file=bank+'/'+meta.level.toLowerCase()+'/'+meta.id+'.json'
 const item=schema.parse(read(file))
 assert.equal(item.id,meta.id);assert.equal(item.level,meta.level)
 files.add(file);visit(item)
 if(bank==='conversation')for(const n of item.nodes)assert(n.next.every(k=>item.nodes.some(x=>x.id===k)))
 const en=item.model?.en||item.en||item.nodes.map(n=>n.en).join(' ')
 assert(!texts.has(en),en);texts.add(en)
 }
}
const terms=lessons.flatMap(l=>l.words.map(({id,en,pt,level})=>({id,en,pt,level,lesson:l.id})))
terms.sort((a,b)=>a.en.localeCompare(b.en,'en'))
fs.writeFileSync(root+'vocabulary.json',JSON.stringify(terms))
files.add('vocabulary.json')
for (const f of fs.readdirSync(root, { recursive: true }))
  if (f.endsWith(".json") && f !== "manifest.json") assert(files.has(f), f);
const total = (k) => lessons.reduce((n, l) => n + l[k].length, 0);
console.log({
  ...counts,translations:catalog.length,
  units: lessons.length / 5,
  lessons: lessons.length,
  missing: 600 - lessons.length,
  exercises: total("exercises"),
  words: total("words"),uniqueSpellings:new Set(terms.map(t=>t.en.toLowerCase())).size,
  cards: total("cards"),
  assessments: checks.length,
  files: files.size + 1,
  passageWords: [...texts].reduce((n, t) => n + t.split(/\s+/).length, 0),
});
if (process.argv.includes("--complete")) assert.equal(lessons.length, 600);
