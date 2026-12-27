// Serves docs/dist/client for browser tests that only read pages (layout audits). The site is
// prerendered, so no Worker logic is involved; wrangler dev routes every asset through workerd and
// serves ~10x fewer requests per second. HTTP contracts stay covered by test:runtime on wrangler.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/client/", import.meta.url));
const assets = join(root, "assets/");
const port = Number(process.argv[2] ?? 3005);
const types: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

function resolve(pathname: string) {
  const path = normalize(join(root, decodeURIComponent(pathname)));
  if (!path.startsWith(root)) return undefined;
  for (const candidate of [path, `${path}.html`, join(path, "index.html")])
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
}

createServer((request, response) => {
  const file = resolve(new URL(request.url ?? "/", "http://localhost").pathname);
  const target = file ?? join(root, "404.html");
  response.statusCode = file ? 200 : 404;
  response.setHeader("content-type", types[extname(target)] ?? "application/octet-stream");
  // Built assets have a content hash in their name. Without this header a browser downloads and
  // compiles the same scripts again on each of the pages that one audit visits.
  if (target.startsWith(assets))
    response.setHeader("cache-control", "public, max-age=31536000, immutable");
  createReadStream(target).pipe(response);
}).listen(port, "127.0.0.1");
