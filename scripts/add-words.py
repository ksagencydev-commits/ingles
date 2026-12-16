"""Append curated entries in lesson order without changing old identifiers."""

import json, sys, uuid
from pathlib import Path

root = Path("public/content")


def read(f):
    return json.loads(f.read_text())


def record(**kw):
    return dict(id="r-" + uuid.uuid4().hex[:16], version=1, **kw)


level = sys.argv[3].upper() if len(sys.argv) > 3 else "A1"
terms = {w["en"].lower() for w in read(root / "vocabulary.json")}
lines = Path(sys.argv[2]).read_text().splitlines()
ids = [
    id
    for unit in next(l for l in read(root / "manifest.json") if l["level"] == level)[
        "units"
    ]
    for id in unit["lessons"]
]
start = int(sys.argv[1]) - 1
pending = {}
for i, line in enumerate(lines):
    en, pt, ipa, pron, pos, col, usage, error, e, p = line.split("|")
    if en.lower() in terms:
        print("Já cadastrado:", en)
        continue
    terms.add(en.lower())
    id = ids[start + i // 2]
    f = root / level.lower() / (id + ".json")
    d = pending.setdefault(f, read(f))
    ex = record(en=e, pt=p)
    w = record(
        en=en,
        pt=pt,
        ipa="/" + ipa + "/",
        pronunciation=pron,
        pos=pos,
        collocation=col,
        usage=usage,
        definition=usage,
        error=error,
        level=level,
        category=d["title"],
        tts=en,
        example=ex["id"],
        synonyms=[],
        antonyms=[],
        family=[en],
    )
    d["examples"].append(ex)
    d["words"].append(w)
    d["cards"].append(
        record(
            lesson=id,
            word=w["id"],
            example=ex["id"],
            front=en,
            back=pt,
            category=d["title"],
            level=level,
            why=usage,
        )
    )
    assert len(d["examples"]) <= 15
for f, d in pending.items():
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2))
