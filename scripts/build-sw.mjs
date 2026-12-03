// Generuje out/sw.js – service worker wersji na telefon (PWA).
// Zapisuje w pamięci telefonu całą aplikację razem z nagraniami lektora, żeby lekcje działały bez zasięgu.
// Uruchamiany po `next build` w trybie STATIC_EXPORT (patrz `npm run build:pages`).
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("out");
const BASE = process.env.BASE_PATH ?? "";

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat();
}

const files = (await walk(OUT))
  .map((f) => path.relative(OUT, f).split(path.sep).join("/"))
  .filter((f) => f !== "sw.js" && f !== ".nojekyll" && !f.endsWith(".map"))
  .sort();

const hash = createHash("sha256");
for (const f of files) hash.update(f).update(await readFile(path.join(OUT, f)));
const version = hash.digest("hex").slice(0, 12);

const sw = `// wygenerowane przez scripts/build-sw.mjs – nie edytuj ręcznie
const BASE = ${JSON.stringify(BASE)};
const CACHE = "nwr-${version}";
const FILES = ${JSON.stringify(files.map((f) => `${BASE}/${f}`))};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("nwr-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Safari odtwarza dźwięk tylko z odpowiedzi 206 na zapytania z nagłówkiem Range. */
async function partial(request, response) {
  const range = /bytes=(\\d*)-(\\d*)/.exec(request.headers.get("range") || "");
  if (!range) return response;
  const buf = await response.arrayBuffer();
  const size = buf.byteLength;
  let start = range[1] === "" ? size - Number(range[2]) : Number(range[1]);
  let end = range[1] !== "" && range[2] !== "" ? Number(range[2]) : size - 1;
  start = Math.max(0, start);
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": \`bytes \${start}-\${end}/\${size}\`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function fromCache(url) {
  const cache = await caches.open(CACHE);
  return (await cache.match(url, { ignoreSearch: true })) || (url.endsWith("/") ? cache.match(url + "index.html") : undefined);
}

/** Strony: najpierw sieć (świeża wersja), bez zasięgu – kopia z telefonu. */
async function page(request) {
  try {
    const res = await fetch(request);
    if (res.ok) return res;
    throw new Error(String(res.status));
  } catch {
    const url = new URL(request.url);
    return (await fromCache(url.pathname)) || (await fromCache(BASE + "/")) || Response.error();
  }
}

/** Reszta (skrypty z hashem w nazwie, nagrania, ikony): najpierw kopia z telefonu. */
async function file(request) {
  const url = new URL(request.url);
  const hit = await fromCache(url.pathname);
  if (hit) return request.headers.has("range") ? partial(request, hit) : hit;
  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(BASE + "/")) return;
  event.respondWith(request.mode === "navigate" ? page(request) : file(request));
});
`;

await writeFile(path.join(OUT, "sw.js"), sw);
// GitHub Pages: bez tego Jekyll pominąłby folder _next
await writeFile(path.join(OUT, ".nojekyll"), "");
const kb = (await Promise.all(files.map((f) => readFile(path.join(OUT, f))))).reduce((n, b) => n + b.length, 0) / 1024;
console.log(`sw.js: ${files.length} plików (${(kb / 1024).toFixed(1)} MB) w pamięci offline, wersja ${version}`);
