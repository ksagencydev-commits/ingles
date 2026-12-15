import fs from "node:fs";
const matrix = fs.readFileSync("docs/CURRICULUM.md", "utf8");
const levels = matrix
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [head, ...units] = block.split(/^### Unidade /m);
    const [level, title] = head.split("\n")[0].split(" — ");
    return {
      version: 1,
      id: level.toLowerCase(),
      level,
      title,
      units: units.map((unit) => {
        const [heading, ...lines] = unit.trim().split("\n");
        const [number, title] = heading.split(" — ");
        const id = level.toLowerCase() + "-u" + number.padStart(2, "0");
        const topics = lines
          .join(" ")
          .trim()
          .split(/; |\d\. /)
          .filter(Boolean)
          .map((t) => t.trim().replace(/\.$/, ""));
        return { version: 1, id, level, title, topics, lessons: [] };
      }),
    };
  });
const file = "public/content/manifest.json";
if (fs.existsSync(file)) {
  const previous = JSON.parse(fs.readFileSync(file)).flatMap((l) => l.units);
  for (const u of levels.flatMap((l) => l.units))
    u.lessons = previous.find((p) => p.id === u.id)?.lessons ?? [];
}
fs.writeFileSync(file, JSON.stringify(levels, null, 2));
