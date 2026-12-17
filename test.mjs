import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import fs from "node:fs";
const server = await preview({
  base: "/ingles/",
  preview: { host: "127.0.0.1", port: 4181, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on("requestfailed", (r) => errors.push(r.url()));
  p.on("pageerror", console.log);
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) => p.getByText(name, { exact: true }).first().click();
  const url = "http://127.0.0.1:4181/ingles/";
  await p.goto(url);
  await p.waitForSelector("main");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector("main");
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1440, 768, 390, 375, 320]) {
    await p.setViewportSize({ width, height: 900 });
    for (const tab of ["Início", "Curso", "Tradução", "Prática", "Perfil"]) {
      await click(tab);
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        width + tab,
      );
      if (tab === "Início")
        await p.screenshot({
          path: "/tmp/english-" + width + ".png",
          animations: "disabled",
        });
    }
  }
  await click("Preferências");
  for (const t of ["Escuro", "Claro", "Sistema"]) {
    await click(t);
    assert.equal(
      (await p.locator("html").getAttribute("class")) === "dark",
      t === "Escuro",
    );
  }
  await p.goBack();
  await click("Dados e backups");
  const download = p.waitForEvent("download");
  await click("Exportar backup");
  const file = await (await download).path();
  assert(JSON.parse(fs.readFileSync(file)).version);
  const upload = p.locator("[type=file]");
  await upload.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await p.getByRole("alert").click();
  p.once("dialog", (d) => d.accept());
  await upload.setInputFiles(file);
  await click("Tradução");
  await click("C2");
  await p.getByText(/Nenhum texto/).waitFor();
  await click("A1");
  await p.getByText(/The Blue Scarf/).click();
  await p.locator("textarea").first().fill("Esse cachecol azul é meu.");
  await p.locator("textarea").last().fill("Ele pertence à minha irmã.");
  await click("Corrigir");
  await click("50% de correspondência atual");
  await p.locator("textarea").first().fill("Esse cachecol azul não é meu.");
  await click("Corrigir");
  await click("100% de correspondência atual");
  await click("Tradução");
  await click("PT → EN");
  await p.getByText(/The Blue Scarf/).click();
  await p.locator("textarea").first().fill("This isn't my blue scarf.");
  await p.locator("textarea").last().fill("It belongs to my sister.");
  await click("Corrigir");
  await click("100% de correspondência atual");
  await click("Tradução");
  await click("EN → PT");
  await p.getByText(/My Morning Routine/).click();
  await p.locator("textarea").first().fill("Eu acordo cedo");
  await p.reload();
  await p.locator("textarea").last().fill("Eu tomo café da manhã em casa");
  await click("Corrigir");
  await p.getByText(/100% de correspondência/).waitFor();
  const sample = JSON.parse(
    fs.readFileSync("public/content/a2/a2-text-the-blue-bowl.json"),
  );
  await p.goto(url + "#/texto/" + sample.id);
  await p.getByRole("heading", { name: sample.title }).waitFor();
  const parts = sample.paragraphs.flat();
  for (const [i, part] of parts.entries()) {
    await p.locator("textarea").nth(i).fill(part.alternatives[0]);
  }
  await click("Corrigir");
  await p.getByText(/100% de correspondência/).waitFor();
  assert.equal(
    await p.getByText(/Coincide com uma versão cadastrada/).count(),
    parts.length,
  );
  await p.locator("textarea").last().fill("Minha tentativa");
  assert.equal(
    await p.getByText(/Coincide com uma versão cadastrada/).count(),
    0,
  );
  await click("Corrigir");
  await p.getByText(/Compare com as traduções abaixo/).waitFor();
  await p.locator("textarea").last().fill(parts.at(-1).pt);
  await click("Corrigir");
  await click("Prática");
  await p
    .getByText(/Redação/)
    .first()
    .click();
  await click("Writing Lab");
  assert.equal(await p.getByText("Ver redação modelo").count(), 0);
  await p.fill("textarea", "My morning");
  await click("Concluir tentativa");
  await click("Ver redação modelo");
  await click("Prática");
  await p
    .getByText(/Biblioteca/)
    .first()
    .click();
  await p
    .getByText(/A Kite for Two/)
    .first()
    .click();
  await click("Adicionar aos favoritos");
  await click("Prática");
  await p
    .getByText(/Conversação/)
    .first()
    .click();
  const levelFilter = p.getByRole("combobox", { name: "Nível" });
  await levelFilter.selectOption("A2");
  await p
    .getByText(/Chaves esquecidas/)
    .first()
    .waitFor();
  assert.equal(await p.getByText(/Primeiro dia/).count(), 0);
  await levelFilter.selectOption("A1");
  await p
    .getByText(/Primeiro dia/)
    .first()
    .click();
  await click("Traduzir a fala");
  await click("Início");
  for (const kind of ["Listening", "Speaking"]) {
    await click("Prática");
    await p.getByText(new RegExp(kind)).first().click();
    const first = JSON.parse(
      fs.readFileSync("public/content/" + kind.toLowerCase() + "/index.json"),
    )[0];
    await p.getByRole("button", { name: first.title }).first().click();
    await click("Voltar ao catálogo");
  }
  await click("Início");
  await click("Continuar aula");
  await click("The Alphabet");
  assert.equal(await p.locator("table tbody tr").count(), 26);
  assert.equal(await p.locator("table tbody td").first().innerText(), "êi");
  assert(!/[ɐ-ʿːˈˌθðæ]/.test(await p.locator("main").innerText()));
  await p.screenshot({ path: "/tmp/a1.png" });
  const lesson = JSON.parse(
    fs.readFileSync("public/content/a1/a1-u01-spelling.json"),
  );
  await p
    .getByRole("main")
    .getByText("Prática", { exact: true })
    .first()
    .click();
  for (const q of lesson.exercises) {
    if (q.options.length) await click(q.answer.value);
    else await p.fill("textarea", q.answer.value);
    await click("Verificar resposta");
    await click("Muito bem!");
    await click("Continuar");
  }
  await click("Prática concluída");
  await click("Curso");
  await click("Avaliação da unidade 1");
  await p.fill("textarea", "am");
  await click("Verificar resposta");
  await click("Muito bem!");
  await click("Curso");
  await p
    .getByText("Contrações e respostas curtas", { exact: false })
    .first()
    .click();
  await click("Yes, I Am!");
  await p.getByRole("main").getByText("Vocabulário", { exact: true }).click();
  await p.locator("summary").first().click();
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await click("Cartões");
  await p.locator(".flash").click();
  await click("Curso");
  await click("Avaliação da unidade 2");
  const exam = JSON.parse(
    fs.readFileSync("public/content/a1/a1-u02-exam.json"),
  );
  for (const q of exam.questions) {
    await p.fill("textarea", q.answer.value);
    if (q.mode === "self") {
      await click("Comparar com modelo");
      await click("Atendi aos critérios");
    } else {
      await click("Verificar resposta");
      await click("Continuar");
    }
  }
  await click("100% · Meta atingida");
  await click("Curso");
  await p.getByText("Artigos A e An", { exact: false }).first().click();
  await click("A or An?");
  await click("Curso");
  await click("Aula extra · My Daily Routine");
  await click("Iniciar exercícios");
  await click("I wake up early.");
  for (const answer of ["", "reads", "I have breakfast"]) {
    if (answer) await p.fill("input", answer);
    await click("Verificar resposta");
    await p.getByText(/Muito bem/).waitFor();
    await click("Continuar");
  }
  await click("Aula concluída!");
  await click("Prática");
  await p
    .getByText(/Pronúncia/)
    .first()
    .click();
  await click("1. Letras e sons");
  await click("Conferir explicação");
  assert(!/[ɐ-ʿːˈˌθðæ]/.test(await p.locator("main").innerText()));
  await click("Próxima atividade");
  await click("Vogais de sit e seat");
  await click("Prática");
  await p
    .getByText(/Vocabulário/)
    .first()
    .click();
  await click("Abrir dicionário");
  await p.fill("input[type=search]", "guarda-chuva");
  await p
    .getByText(/umbrella · guarda-chuva/)
    .first()
    .click();
  await click("Marcar como revisada");
  await click("Prática");
  await p
    .getByText(/Oficinas/)
    .first()
    .click();
  await p.locator("textarea").first().fill("Two students.");
  await p.getByText("Comparar resposta").first().click();
  await p.locator("main [role=status]").first().waitFor();
  const levels = JSON.parse(fs.readFileSync("public/content/manifest.json"));
  for (const u of levels
    .flatMap((level) => level.units)
    .filter((u) => u.lessons.length)) {
    for (const id of u.lessons) {
      const data = JSON.parse(
        fs.readFileSync(
          "public/content/" + u.level.toLowerCase() + "/" + id + ".json",
        ),
      );
      await p.goto(url + "#/estudo/" + id);
      await p
        .getByRole("heading", { name: data.title, exact: true })
        .first()
        .waitFor();
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        id,
      );
      assert(!/[ɐ-ʿːˈˌθðæ]/.test(await p.locator("main").innerText()), id);
    }
  }
  for (const level of levels) {
    const available = level.units.filter((u) => u.lessons.length === 5);
    if (!available.length) continue;
    await click("Curso");
    await p.getByRole("button", { name: level.level, exact: true }).click();
    await p
      .getByRole("heading", {
        name: "Unidade " + available.length + " · " + available.at(-1).title,
        exact: true,
      })
      .waitFor();
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      level.level,
    );
    if (available.length !== level.units.length) {
      assert.equal(
        await p.getByText("Avaliação de nível " + level.level).count(),
        0,
      );
      await p
        .getByRole("button")
        .filter({ hasText: available.at(-1).topics[4] })
        .last()
        .click();
      await p.waitForURL("**/#/estudo/" + available.at(-1).lessons[4]);
      continue;
    }
    await click("Avaliação de nível " + level.level);
    const paper = JSON.parse(
      fs.readFileSync(
        "public/content/" + level.id + "/" + level.id + "-exam.json",
      ),
    );
    for (const q of paper.questions) {
      if (q.options) await click(q.answer.value);
      else await p.fill("textarea", q.answer.value);
      if (q.mode === "self") {
        await click("Comparar com modelo");
        await click("Atendi aos critérios");
      } else {
        await click("Verificar resposta");
        await click("Muito bem!");
        await click("Continuar");
      }
    }
    await click("100% · Meta atingida");
    await click("Tentar novamente");
    assert.equal(await p.locator("main [aria-pressed=true]").count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK: offline, cinco larguras, temas, navegação, backup, tradução, redação e aula",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
