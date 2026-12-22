import { readHistory, summarize } from "./lib/monitor.mjs";
import { createReadStream } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "out",
);
const port = Number(process.argv[2] || process.env.PORT || 4173);
const hosting = JSON.parse(await readFile(new URL("../firebase.json", import.meta.url), "utf8")).hosting;

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mdx", "text/plain; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
]);

async function isFile(filePath) {
  try {
    return (await stat(filePath)).isFile();
  } catch {
    return false;
  }
}

function isInsideRoot(filePath) {
  const relativePath = path.relative(rootDir, filePath);

  return (
    relativePath === "" ||
    (!relativePath.startsWith("..") && !path.isAbsolute(relativePath))
  );
}

function safeJoin(urlPath) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    return null;
  }

  const normalizedPath = path.normalize(decodedPath).replace(/^([/\\])+/, "");
  const filePath = path.resolve(rootDir, normalizedPath);

  return isInsideRoot(filePath) ? filePath : null;
}

async function resolveFile(urlPath) {
  const cleanPath = urlPath.replace(/\/+$/, "") || "/";
  const basePath = safeJoin(cleanPath);

  if (!basePath) return null;

  const candidates = [
    basePath,
    `${basePath}.html`,
    path.join(basePath, "index.html"),
  ];

  for (const candidate of candidates) {
    if (await isFile(candidate)) return { filePath: candidate, statusCode: 200 };
  }

  const notFoundPath = path.join(rootDir, "404.html");
  if (await isFile(notFoundPath)) return { filePath: notFoundPath, statusCode: 404 };

  return null;
}

function sendFile(response, filePath, statusCode, method) {
  const extension = path.extname(filePath);
  const imageRoutes = new Set(["icon", "apple-icon", "opengraph-image"]);
  const contentType = imageRoutes.has(path.basename(filePath))
    ? "image/png"
    : mimeTypes.get(extension) || "application/octet-stream";
  const normalizedPath = filePath.split(path.sep).join("/");
  let cacheControl =
    statusCode === 404 ? "no-store" : extension === ".html"
      ? "no-cache"
      : "public, max-age=300";

  if (
    normalizedPath.endsWith("/content/legal/manifest.json") &&
    statusCode !== 404
  ) {
    cacheControl = "no-cache";
  } else if (
    normalizedPath.includes("/content/legal/") &&
    extension === ".mdx" &&
    statusCode !== 404
  ) {
    cacheControl = "no-cache";
  } else if (normalizedPath.includes("/_next/static/") && statusCode !== 404) {
    cacheControl = "public, max-age=31536000, immutable";
  } else if ([".json", ".xml", ".txt", ".webmanifest"].includes(extension) && statusCode !== 404) {
    cacheControl = "no-cache";
  }

  response.writeHead(statusCode, {
    "Cache-Control": cacheControl,
    "Content-Type": contentType,
  });

  if (method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(filePath).pipe(response);
}

try {
  await access(rootDir);
} catch {
  console.error("Missing ./out. Run `npm run build` before starting the export preview.");
  process.exit(1);
}

const server = createServer(async (request, response) => {
  if (!request.url || !["GET", "HEAD"].includes(request.method || "")) {
    response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Method not allowed");
    return;
  }

  const { pathname, search } = new URL(request.url, "http://localhost");
  if (pathname === "/api/status") {
    const summary = await readHistory().then(rows => summarize(rows)).catch(() => null);
    response.writeHead(summary ? 200 : 503, {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(request.method === "HEAD" ? undefined : JSON.stringify(summary));
    return;
  }
  const redirect = hosting.redirects.find(rule => rule.source === pathname.replace(/\/$/, ""));
  if (redirect) {
    response.writeHead(redirect.type, { Location: redirect.destination + search });
    response.end();
    return;
  }
  const resolved = await resolveFile(pathname);

  if (!resolved) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  sendFile(response, resolved.filePath, resolved.statusCode, request.method);
});

const host = process.env.PREVIEW_HOST || "127.0.0.1";
server.listen(port, host, () => {
  console.log(`Static export preview: http://${host}:${port}`);
});
