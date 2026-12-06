import { access, open, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { pipeline } from "node:stream/promises";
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
    if (isInsideRoot(candidate) && await isFile(candidate)) {
      return { filePath: candidate, statusCode: 200 };
    }
  }

  const notFoundPath = path.join(rootDir, "404.html");
  if (await isFile(notFoundPath)) return { filePath: notFoundPath, statusCode: 404 };

  return null;
}

async function sendFile(response, filePath, statusCode, method) {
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

  const headers = {
    "Cache-Control": cacheControl,
    "Content-Type": contentType,
  };

  if (method === "HEAD") {
    response.writeHead(statusCode, headers);
    response.end();
    return;
  }

  const file = await open(filePath);
  try {
    response.writeHead(statusCode, headers);
    await pipeline(file.createReadStream(), response);
  } finally {
    await file.close();
  }
}

function sendError(response, statusCode, message) {
  response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

try {
  await access(rootDir);
} catch {
  console.error("Missing ./out. Run `npm run build` before starting the export preview.");
  process.exit(1);
}

const server = createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method || "")) {
    sendError(response, 405, "Method not allowed");
    return;
  }

  try {
    let url;
    try {
      if (!request.url?.startsWith("/") || request.url.startsWith("//")) {
        throw new TypeError("Expected an origin-relative request path.");
      }
      url = new URL(request.url, "http://localhost");
      if (url.origin !== "http://localhost" || decodeURIComponent(url.pathname).includes("\0")) {
        throw new TypeError("Invalid request path.");
      }
    } catch {
      sendError(response, 400, "Bad request");
      return;
    }

    const { pathname, search } = url;
    const redirect = hosting.redirects.find(rule => rule.source === pathname)
      ?? hosting.redirects.find(rule => rule.source === pathname.replace(/\/$/, ""));
    if (redirect) {
      response.writeHead(redirect.type, { Location: redirect.destination + search });
      response.end();
      return;
    }

    const resolved = await resolveFile(pathname);
    if (!resolved) {
      sendError(response, 404, "Not found");
      return;
    }

    await sendFile(response, resolved.filePath, resolved.statusCode, request.method);
  } catch {
    if (response.headersSent || response.destroyed) {
      response.destroy();
    } else {
      sendError(response, 500, "Internal server error");
    }
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Static export preview: http://127.0.0.1:${port}`);
});
