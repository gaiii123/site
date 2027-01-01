import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createGzip } from "node:zlib";
const root = path.resolve(process.argv.includes("--dist") ? "dist" : ".");
const port = Number(
  process.argv.find((arg) => arg.startsWith("--port="))?.split("=")[1] || 8080,
);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
};
const server = http.createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    const relative =
      pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const file = path.resolve(root, relative);
    if (
      !file.startsWith(root + path.sep) ||
      relative.split(/[\\/]/).some((p) => p.startsWith(".")) ||
      !types[path.extname(file)]
    ) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end("Not found");
      return;
    }
    const compress =
      /gzip/.test(req.headers["accept-encoding"] || "") &&
      /\.(html|css|js|svg|txt)$/.test(file);
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)],
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      ...(compress
        ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" }
        : {}),
    });
    const stream = fs.createReadStream(file);
    if (compress) stream.pipe(createGzip()).pipe(res);
    else stream.pipe(res);
  } catch {
    res.writeHead(400).end("Bad request");
  }
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Zerofold preview: http://localhost:${port} (${root})`),
);
