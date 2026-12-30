import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sourceHash } from "../scripts/source-hash.mjs";
import { LEVELS } from "../src/levels.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");
const results = JSON.parse(read("docs/deney-sonuclari.json"));
const pct = (value) => `%${(value * 100).toFixed(1).replace(".", ",")}`;
const comma = (value) => value.toFixed(2).replace(".", ",");

test("Her adlandırılmış import, hedef modülün gerçek bir export'udur", async () => {
  const files = ["src", "src/ui"].flatMap((dir) =>
    readdirSync(join(root, dir)).filter((name) => name.endsWith(".js")).map((name) => join(root, dir, name)));
  for (const file of files) {
    for (const [, names, target] of readFileSync(file, "utf8").matchAll(/import\s+\{([^}]*)\}\s+from\s+"(\.[^"]+)"/g)) {
      const module = await import(pathToFileURL(resolve(dirname(file), target)));
      for (const name of names.split(",").map((n) => n.trim().split(" as ")[0]).filter(Boolean))
        assert.ok(name in module, `${file}: ${target} içinde ${name} yok`);
    }
  }
});

test("dist/bayes-vault.html güncel kaynaklardan üretilmiş", async () => {
  const [, recorded] = read("dist/bayes-vault.html").match(/kaynak-ozeti: ([0-9a-f]{64})/) ?? [];
  assert.equal(recorded, await sourceHash(), "dist eski kalmış: npm install && npm run build çalıştır");
});

test("Markdown belgelerindeki yerel görsel ve bağlantılar mevcut", () => {
  for (const file of ["README.md", ...readdirSync(join(root, "docs")).filter((n) => n.endsWith(".md")).map((n) => `docs/${n}`)])
    for (const [, target] of read(file).matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g))
      assert.ok(existsSync(resolve(root, dirname(file), target)), `${file}: ${target} bulunamadı`);
});

test("README ve rapordaki sonuç tabloları deney dosyasıyla aynı", () => {
  const readme = read("README.md"), report = read("docs/PROJE-RAPORU.md");
  for (const level of LEVELS) {
    const { ortak, rastgele } = results.stratejiler[level.id];
    assert.ok(readme.includes(`| ${level.name} | ${pct(ortak.dogruluk)} | ${pct(rastgele.dogruluk)} | ${pct(ortak.ortalamaGuven)} |`));
    assert.ok(report.includes(`| ${level.name} | ${pct(ortak.dogruluk)} | ${pct(ortak.ortalamaGuven)} | ${comma(ortak.harcananEnerji)} | ${pct(rastgele.dogruluk)} | ${comma(rastgele.harcananEnerji)} |`));
  }
  for (const row of results.butceDuyarliligi)
    assert.ok(report.includes(`| ${row.butce} | ${pct(row.eig.dogruluk)} | ${pct(row.rastgele.dogruluk)} |`));
});

test("Metindeki duyarlılık ve standart hata değerleri deney dosyasıyla aynı", () => {
  const row = results.gurultuDuyarliligi.find((r) => r.gercek === 0.38);
  const maxError = Math.max(...Object.values(results.stratejiler).flatMap((s) => Object.values(s)).map((s) => s.standartHata));
  for (const file of ["docs/PROJE-RAPORU.md", "docs/SUNUM-SLAYTLARI.md"]) {
    const text = read(file);
    assert.ok(text.includes(pct(row.dogruluk)) && text.includes(pct(row.ortalamaGuven)), file);
    assert.ok(text.includes(`Standart hata en çok ${comma(maxError * 100)}`), file);
  }
});
