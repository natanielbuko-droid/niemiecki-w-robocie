// Wersja desktopowa (Windows .exe) – Electron serwuje statyczny eksport Next.js z folderu `out/`
// przez własny protokół app://, dzięki czemu adres (a więc localStorage z postępami) jest stały.
const { app, BrowserWindow, protocol, shell } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");

const OUT_DIR = path.join(__dirname, "..", "out");
const ORIGIN = "app://niemiecki";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webp": "image/webp",
};

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

async function readStatic(urlPath) {
  const rel = decodeURIComponent(urlPath).replace(/^\/+/, "");
  let file = path.normalize(path.join(OUT_DIR, rel));
  if (!file.startsWith(OUT_DIR)) return null; // ochrona przed ../
  try {
    const stat = await fs.stat(file);
    if (stat.isDirectory()) file = path.join(file, "index.html");
  } catch {
    file = `${file}.html`;
  }
  try {
    return { body: await fs.readFile(file), type: MIME[path.extname(file)] ?? "application/octet-stream" };
  } catch {
    return null;
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 820,
    minWidth: 360,
    minHeight: 560,
    title: "Niemiecki w robocie",
    backgroundColor: "#f6f5f1",
    autoHideMenuBar: true,
    icon: path.join(__dirname, "..", "build", "icon.png"),
    webPreferences: { contextIsolation: true, sandbox: true, autoplayPolicy: "no-user-gesture-required" },
  });

  // linki zewnętrzne otwieraj w przeglądarce systemowej
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(ORIGIN)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith(ORIGIN)) {
      e.preventDefault();
      shell.openExternal(url);
    }
  });

  win.loadURL(`${ORIGIN}/`);
}

app.whenReady().then(() => {
  protocol.handle("app", async (request) => {
    const { pathname } = new URL(request.url);
    const found = (await readStatic(pathname)) ?? null;
    if (found) return new Response(found.body, { headers: { "content-type": found.type } });
    const notFound = await readStatic("/404.html");
    return new Response(notFound?.body ?? "Nie znaleziono", {
      status: 404,
      headers: { "content-type": MIME[".html"] },
    });
  });

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// jedna instancja aplikacji naraz
if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => {
  const [win] = BrowserWindow.getAllWindows();
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
