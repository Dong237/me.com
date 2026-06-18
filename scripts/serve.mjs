import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const serveRoot = resolve(root, process.argv[2] || ".");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".pdf", "application/pdf"],
  [".txt", "text/plain; charset=utf-8"],
  [".xml", "application/xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"]
]);

function resolveRequest(url) {
  const parsed = new URL(url || "/", `http://${host}:${port}`);
  const decoded = decodeURIComponent(parsed.pathname);
  const safePath = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  let filePath = resolve(join(serveRoot, safePath));

  if (!filePath.startsWith(serveRoot + sep) && filePath !== serveRoot) {
    return null;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  }

  return filePath;
}

createServer((request, response) => {
  const filePath = resolveRequest(request.url);

  if (!filePath || !existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    createReadStream(join(serveRoot, "404.html")).pipe(response);
    return;
  }

  response.writeHead(200, {
    "content-type": types.get(extname(filePath)) || "application/octet-stream",
    "x-content-type-options": "nosniff"
  });
  createReadStream(filePath).pipe(response);
}).listen(port, host, () => {
  console.log(`Static site available at http://${host}:${port}/`);
});
