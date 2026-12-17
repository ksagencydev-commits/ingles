"""Build a level paper from two original tasks for each skill."""

from pathlib import Path
import json, sys

code = sys.argv[1].lower()
assert code in ("b1", "b2", "c1", "c2")
units = next(
    l["units"]
    for l in json.loads(Path("public/content/manifest.json").read_text())
    if l["id"] == code
)
skills = [
    "Grammar",
    "Vocabulary",
    "Reading",
    "Writing",
    "Translation",
    "Listening",
    "Speaking",
]
questions = []
for i, line in enumerate(
    Path("scripts/material/" + code + "-exam").read_text().strip().splitlines()
):
    skill = skills[i // 2]
    prompt, correct, why, *extra = line.split("|")
    key = f"{code}-exam-q{i+1}"
    value, *variants = correct.split("~")
    mode = "self" if skill in ("Writing", "Speaking") else "auto"
    q = dict(
        id=key,
        version=1,
        skill=skill,
        weight=5 if skill == "Vocabulary" else 7.5,
        prompt=prompt,
        mode=mode,
        answer=dict(
            id=key + "-answer", version=1, value=value, variants=variants, why=why
        ),
    )
    if skill == "Listening":
        q["source"] = extra.pop(0)
    if extra:
        assert (
            value in extra and len(set(extra)) == len(extra) and mode == "auto"
        ), prompt
        q["options"] = extra
    questions.append(q)
assert len(questions) == 14
assert sum(q["weight"] for q in questions) == 100
paper = dict(
    version=1,
    id=code + "-exam",
    level=code.upper(),
    target=code,
    scope="level",
    questions=questions,
)
if "--verify" not in sys.argv:
    assert all(len(u["lessons"]) == 5 for u in units)
    with Path("public/content", code, code + "-exam.json").open("x") as f:
        json.dump(paper, f, indent=2, ensure_ascii=False)
print(code, len(questions), "questões verificadas")
