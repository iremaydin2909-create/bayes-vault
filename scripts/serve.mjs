/** Bağımlılıksız yerel sunucu. ES modülleri file:// üzerinden açılmadığı için gerekir. */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT) || 8080;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".json": "application/json; charset=utf-8" };

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    let file = resolve(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) throw new Error("Kök dizin dışı");
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Dosya bulunamadı");
  }
}).on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`${port} numaralı port dolu. Açık olan sunucuyu kapat ya da PORT ortam değişkeniyle başka bir port seç.`);
  process.exitCode = 1;
}).listen(port, "127.0.0.1", () => console.log(`Bayes's Vault: http://localhost:${port}`));
