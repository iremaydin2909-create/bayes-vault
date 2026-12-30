/** dist dosyasının güncel kaynaklardan üretildiğini kanıtlayan SHA-256 özeti. */
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

export async function sourceHash() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const files = (await readdir(join(root, "src"), { recursive: true }))
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => /\.(js|css|woff2)$/.test(name))
    .map((name) => `src/${name}`);
  const hash = createHash("sha256");
  for (const name of ["index.html", ...files].sort()) {
    const data = await readFile(join(root, name));
    hash.update(`${name}\0`);
    // Windows'ta satır sonları CRLF olabilir; özet yalnızca içeriğe bağlı kalsın.
    hash.update(name.endsWith(".woff2") ? data : data.toString("utf8").replaceAll("\r\n", "\n"));
  }
  return hash.digest("hex");
}
