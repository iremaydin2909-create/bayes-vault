/**
 * Yüklemeden önceki depo kontrolü: node scripts/repo-kontrol.mjs
 *
 * 1. Git'in yükleyeceği dosyalarda ve geçmişte gizli bilgi arar.
 * 2. dist dosyasının kaynaklarla eşleştiğini denetler.
 * 3. Doldurulmamış yer tutucuları hatırlatır.
 * Bulunan gizli değeri ekrana yazmaz. Sorun varsa çıkış kodu 1'dir.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sourceHash } from "./source-hash.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const SECRET_NAME = /recovery.*code|kurtarma.*kod|^\.env(\.|$)|\.(pem|key|p12|pfx)$|^id_(rsa|ed25519)|^credentials.*\.json$|secret/i;
const SECRET_TEXT = [
  ["GitHub erişim anahtarı", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ["özel anahtar", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["bulut ya da API anahtarı", /\b(?:AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9_-]{32,})/],
  ["GitHub kurtarma kodu listesi", /(?:^[+\s•*-]*[0-9a-f]{5}-[0-9a-f]{5}\s*$\n?){3,}/m],
];
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
const problems = [];
const say = (ok, message) => { console.log(`${ok ? "TAMAM " : "SORUN "} ${message}`); if (!ok) problems.push(message); };

function walk(dir = "") {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", ".git", ".venv", "_site"].includes(entry.name)) return [];
    const path = dir ? `${dir}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(path) : [path];
  });
}

let isRepo = false;
try { isRepo = git("rev-parse", "--show-cdup").trim() === ""; } catch { /* git yok ya da depo değil */ }
const files = isRepo ? git("-c", "core.quotepath=off", "ls-files", "-z", "-co", "--exclude-standard").split("\0").filter((f) => f && existsSync(join(root, f))) : walk();
console.log(isRepo ? `Git deposu bulundu, yüklenecek ${files.length} dosya inceleniyor.\n` : `Henüz git deposu değil; klasördeki ${files.length} dosya inceleniyor.\n`);

const badNames = files.filter((f) => SECRET_NAME.test(basename(f)));
say(badNames.length === 0, badNames.length ? `Gizli görünen dosya adı: ${badNames.join(", ")}` : "Yüklenecek dosyalarda gizli görünen ad yok");

const badText = [];
for (const file of files.filter((f) => !/\.(woff2|png|pdf|docx|pptx|html)$/.test(f))) {
  const text = readFileSync(join(root, file), "utf8");
  for (const [label, pattern] of SECRET_TEXT) if (pattern.test(text)) badText.push(`${file} (${label})`);
}
say(badText.length === 0, badText.length ? `Gizli bilgi içeriyor: ${badText.join(", ")}` : "Dosya içeriklerinde bilinen anahtar biçimi yok");

if (isRepo) {
  let hasCommits = true;
  try { git("rev-parse", "HEAD"); } catch { hasCommits = false; }
  if (hasCommits) {
    const names = [...new Set(git("-c", "core.quotepath=off", "log", "--all", "--format=", "--name-only").split("\n"))].filter((f) => f && SECRET_NAME.test(basename(f)));
    const history = git("log", "--all", "-p", "--format=", "--", ".", ":(exclude)dist", ":(exclude)*.lock", ":(exclude)package-lock.json");
    const labels = SECRET_TEXT.filter(([, pattern]) => pattern.test(history)).map(([label]) => label);
    say(!names.length && !labels.length, names.length || labels.length
      ? `Git geçmişinde gizli bilgi izi var: ${[...names, ...labels].join(", ")}. Dosyayı silmek yetmez; kodları ya da anahtarı hemen yenile.`
      : "Git geçmişinde gizli bilgi izi yok");
  }
}

const dist = join(root, "dist/bayes-vault.html");
if (!existsSync(dist)) say(false, "dist/bayes-vault.html yok: npm install ve npm run build çalıştır");
else {
  const data = readFileSync(dist);
  const recorded = data.toString("utf8").match(/kaynak-ozeti: ([0-9a-f]{64})/)?.[1];
  const current = await sourceHash();
  say(recorded === current, recorded === current ? `dist güncel, kaynak özeti ${current.slice(0, 16)}…` : "dist eski kalmış: npm install ve npm run build çalıştır");
  console.log(`       dist dosyasının SHA-256 değeri: ${createHash("sha256").update(data).digest("hex")}`);
}

const waiting = [["README.md", "[EKLE]"], ["docs/PROJE-RAPORU.md", "[DOLDURULACAK]"]]
  .map(([file, token]) => [file, readFileSync(join(root, file), "utf8").split(token).length - 1]).filter(([, count]) => count);
if (waiting.length) console.log(`\nHATIRLATMA: doldurulacak alan var: ${waiting.map(([file, count]) => `${file} (${count})`).join(", ")}`);
console.log(problems.length ? `\n${problems.length} sorun bulundu. Yüklemeden önce düzelt.` : "\nDepo yüklemeye hazır.");
process.exitCode = problems.length ? 1 : 0;
