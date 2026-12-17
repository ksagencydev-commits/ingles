import json, uuid, sys

root = "public/content/"
manifest = json.load(open(root + "manifest.json"))
level = sys.argv[3].upper() if len(sys.argv) > 3 else "A1"
band = level[0]
base_difficulty = {"A1": 1, "A2": 1, "B1": 2, "B2": 3, "C1": 4, "C2": 5}[level]
units = [u for l in manifest for u in l["units"]]
unit = next(u for u in units if u["id"] == level.lower() + "-u" + sys.argv[1].zfill(2))
assert unit == next(u for u in units if not u["lessons"]), "Unidade fora de ordem"
U = unit["id"]
assert not unit["lessons"]
previous = units[units.index(unit) - 1]["lessons"][-1:]
outputs = []


def rec(id=None, **kw):
    return dict(version=1, id=id or "r-" + uuid.uuid4().hex[:16], **kw)


def entry(*args, **kw):
    return rec(*args, level=level, **kw)


def pair(line, **kw):
    en, pt = line.split("|")
    return rec(en=en, pt=pt, **kw)


def ans(a, w):
    a, *v = a.split("/")
    return rec(value=a, variants=v, why=w)


def exam(target, lines):
    qs = []
    for skill, weight, line in zip(
        [
            "Grammar",
            "Vocabulary",
            "Reading",
            "Writing",
            "Translation",
            "Listening",
            "Speaking",
        ],
        (
            [20, 15, 15, 10, 15, 15, 10]
            if level.startswith("A")
            else [15, 10, 15, 15, 15, 15, 15]
        ),
        lines,
        strict=True,
    ):
        p, a, w, *src = line.split("|")
        qs.append(
            rec(
                skill=skill,
                weight=weight,
                prompt=p,
                mode="self" if skill in ["Speaking", "Writing"] else "auto",
                answer=ans(a, w),
                **({"source": src[0]} if src else {}),
            )
        )
    return entry(
        target + "-exam",
        target=target,
        scope="unit" if target == U else "lesson",
        questions=qs,
    )


def save(d):
    outputs.append(d)


for block in open(sys.argv[2]).read().strip().split("\n###\n"):
    lines = iter(block.splitlines())
    if block.startswith("EXAM"):
        next(lines)
        save(exam(U, list(lines)))
        continue
    slug, title, pt, objective = next(lines).split("|")
    L = U + "-" + slug
    theory = [
        rec(title=t, body=next(lines))
        for t in ["Para que serve", "Como usar", "Compare e pratique"]
    ]
    table = [r.split("=") for r in next(lines).split("|")]
    summary, mistake, expressions = next(lines).split("|")
    examples = []
    words = []
    cards = []
    for _ in range(len(block.splitlines()) - 33):
        en, ptw, ipa, pron, pos, col, usage, error, e, p = next(lines).split("|")
        pos = dict(
            n="substantivo",
            v="verbo",
            a="adjetivo",
            p="pronome",
            d="determinante",
            adv="advérbio",
            exp="expressão",
            prep="preposição",
        ).get(pos, pos)
        ex = pair(e + "|" + p)
        examples.append(ex)
        w = entry(
            en=en,
            pt=ptw,
            definition=usage,
            pronunciation=pron,
            ipa="/" + ipa + "/",
            pos=pos,
            category=title,
            example=ex["id"],
            synonyms=[],
            antonyms=[],
            family=[en],
            collocation=col,
            usage=usage,
            error=error,
            tts=en,
        )
        words.append(w)
        cards.append(
            entry(
                lesson=L,
                word=w["id"],
                example=ex["id"],
                front=en,
                back=ptw,
                category=title,
                why=usage,
            )
        )
    exercises = []
    for kind, n in [("Escolha", 5), ("Lacuna", 4), ("Escrita", 3), ("Tradução", 3)]:
        for i in range(n):
            q, a, w, *opts = next(lines).split("|")
            exercises.append(
                entry(
                    unit=U,
                    lesson=L,
                    kind=kind,
                    prompt=q,
                    difficulty=min(5, base_difficulty + (0 if opts else 1)),
                    options=opts,
                    answer=ans(a, w),
                    skill={
                        "Escolha": "Reconhecimento",
                        "Lacuna": "Vocabulário",
                        "Escrita": "Produção escrita",
                        "Tradução": "Tradução",
                    }[kind],
                    tags=[slug, kind],
                )
            )
    translation = pair(next(lines))
    name, en, p, q, a, w = next(lines).split("|")
    reading = entry(
        title=name,
        en=en,
        pt=p,
        question=q,
        answer=ans(a, w),
        genre="Cena cotidiana",
        synopsis=w,
        minutes=1,
        vocabulary=[v["en"] for v in words],
    )
    en, p, q, a, w = next(lines).split("|")
    listening = entry(
        en=en,
        pt=p,
        question=q,
        answer=ans(a, w),
        seconds=round(len(en.split()) * 0.65),
        difficulty={"A": "Inicial", "B": "Intermediária", "C": "Avançada"}[band],
    )
    q, en, p, c = next(lines).split("|")
    speaking = entry(
        prompt=q,
        en=en,
        pt=p,
        criteria=c.split(";"),
        seconds={"A": 30, "B": 60, "C": 90}[band],
        vocabulary=[v["en"] for v in words],
    )
    context, *turns = next(lines).split("|")
    assert len(turns) % 2 == 0
    nodes = [
        pair(a + "|" + b, speaker="AB"[i % 2], next=[])
        for i, (a, b) in enumerate(zip(turns[::2], turns[1::2]))
    ]
    for a, b in zip(nodes, nodes[1:]):
        a["next"] = [b["id"]]
    dialogue = entry(context=context, objective=objective, nodes=nodes)
    save(
        entry(
            L,
            unit=U,
            title=title,
            pt=pt,
            objectives=objective.split(";"),
            requires=unit["lessons"][-1:] or previous,
            minutes={"A": 25, "B": 35, "C": 45}[band],
            theory=theory,
            table=table,
            summary=summary,
            mistakes=mistake.split(";"),
            expressions=expressions.split(";"),
            examples=examples,
            words=words,
            cards=cards,
            exercises=exercises,
            translation=translation,
            reading=reading,
            listening=listening,
            speaking=speaking,
            dialogue=dialogue,
            assessment=exam(L, list(lines)),
        )
    )
    unit["lessons"].append(L)
assert len(outputs) == 6
prompts = set()
for prior in units:
    if prior == unit:
        break
    if prior["level"] == level:
        for lesson_id in prior["lessons"]:
            with open(root + level.lower() + "/" + lesson_id + ".json") as source:
                prompts.update(
                    " ".join(q["prompt"].lower().split())
                    for q in json.load(source)["exercises"]
                )
for lesson in outputs[:-1]:
    for q in lesson["exercises"]:
        prompt = " ".join(q["prompt"].lower().split())
        assert prompt not in prompts, (lesson["id"], prompt)
        prompts.add(prompt)
from pathlib import Path

(rootdir := Path(root) / level.lower()).mkdir(exist_ok=True)
for d in outputs:
    if "words" in d:
        assert 10 <= len(d["words"]) <= 15
        assert all(q["answer"]["value"] in q["options"] for q in d["exercises"][:5])
    assert not (rootdir / (d["id"] + ".json")).exists()
for d in outputs:
    json.dump(
        d,
        open(root + level.lower() + "/" + d["id"] + ".json", "x"),
        ensure_ascii=False,
        indent=2,
    )
json.dump(manifest, open(root + "manifest.json", "w"), indent=2, ensure_ascii=False)
