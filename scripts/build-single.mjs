/** Tek dosyalık sürüm üretir: dist/bayes-vault.html. Çift tıklayınca internetsiz çalışır. */
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { sourceHash } from "./source-hash.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
// fileURLToPath: boşluklu, Türkçe karakterli ve Windows yollarında da doğru çalışır.
const entry = fileURLToPath(new URL("../src/main.js", import.meta.url));
const { outputFiles } = await build({ entryPoints: [entry], bundle: true, format: "iife", write: false, target: "es2022", charset: "utf8", legalComments: "none" });

let fonts = await read("src/fonts/fonts.css");
for (const [, name] of [...fonts.matchAll(/url\("\.\/([^"]+)"\)/g)]) {
  const data = (await readFile(new URL(`../src/fonts/${name}`, import.meta.url))).toString("base64");
  fonts = fonts.replace(`./${name}`, `data:font/woff2;base64,${data}`);
}
const styles = await read("src/styles.css");
const script = outputFiles[0].text.replaceAll("</script", "<\\/script");
const html = (await read("index.html"))
  .replace("<head>", `<head>\n<!-- kaynak-ozeti: ${await sourceHash()} -->`)
  .replace(/<link rel="stylesheet" href="\.\/src\/fonts\/fonts\.css">\n/, () => `<style>\n${fonts}</style>\n`)
  .replace(/<link rel="stylesheet" href="\.\/src\/styles\.css">/, () => `<style>\n${styles}</style>`)
  .replace(/<script type="module" src="\.\/src\/main\.js"><\/script>/, () => `<script>\n${script}</script>`);
if (/(src|href)="\.\/src/.test(html)) throw new Error("Dış dosya bağlantısı kaldı.");
await mkdir(new URL("../dist/", import.meta.url), { recursive: true });
await writeFile(new URL("../dist/bayes-vault.html", import.meta.url), html);
console.log(`dist/bayes-vault.html yazıldı (${Math.round(html.length / 1024)} KB)`);
