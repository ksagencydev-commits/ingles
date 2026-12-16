import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  chromiumSandbox: true,
});
try {
  const p = await browser.newPage();
  const root = "http://127.0.0.1:5173/";
  p.setDefaultTimeout(7000);
  const old = JSON.parse(
    fs.readFileSync("dist/content/a1/a1-u01-spelling.json"),
  );
  old.table = [["A B C D E F G", "/eɪ biː siː diː iː ɛf dʒiː/"]];
  const oldWorker = fs
    .readFileSync("dist/sw.js", "utf8")
    .replace(
      "self.skipWaiting()",
      `caches.open(name).then(c=>c.put('./content/a1/a1-u01-spelling.json',new Response(${JSON.stringify(JSON.stringify(old))})))`,
    )
    .replace("name=prefix+", "name=prefix+'old'+");
  await p
    .context()
    .route("**/sw.js", (r) =>
      r.fulfill({ body: oldWorker, contentType: "application/javascript" }),
    );
  await p.goto(root + "#/estudo/a1-u01-spelling");
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await p.reload();
  await p.getByText("A B C D E F G", { exact: true }).waitFor();
  await p.context().unroute("**/sw.js");
  await p.goto(root + "atualizar.html");
  await p.getByText("Como se lê", { exact: true }).waitFor();
  assert.equal(await p.locator("tbody tr").count(), 26);
  console.log(await p.locator("tbody").innerText());
  await p.context().setOffline(true);
  await p.reload();
  await p.getByText("Como se lê", { exact: true }).waitFor();
  assert.equal(await p.locator("tbody tr").count(), 26);
} finally {
  await browser.close();
}
