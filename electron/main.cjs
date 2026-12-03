// Wersja desktopowa (Windows .exe) – Electron serwuje statyczny eksport Next.js z folderu `out/`
// przez własny protokół app://, dzięki czemu adres (a więc localStorage z postępami) jest stały.
const { app, BrowserWindow, nativeTheme, protocol, screen, shell } = require("electron");
const fs = require("node:fs/promises");
const { readFileSync, writeFileSync } = require("node:fs");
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

/* ---------------------------------------------------------------- rozmiar i położenie okna */

const windowFile = () => path.join(app.getPath("userData"), "window.json");
const DEFAULT_BOUNDS = { width: 1180, height: 840 };

function loadWindowState() {
  try {
    const s = JSON.parse(readFileSync(windowFile(), "utf8"));
    const { x, y, width, height } = s.bounds;
    if (![x, y, width, height].every(Number.isFinite)) throw new Error("uszkodzony zapis");
    // okno mogło zostać na monitorze, którego już nie ma
    const a = screen.getDisplayMatching(s.bounds).workArea;
    const visible = x < a.x + a.width - 80 && x + width > a.x + 80 && y >= a.y - 10 && y < a.y + a.height - 80;
    return { bounds: visible ? s.bounds : DEFAULT_BOUNDS, maximized: !!s.maximized };
  } catch {
    return { bounds: DEFAULT_BOUNDS, maximized: false };
  }
}

function createWindow() {
  const state = loadWindowState();
  const win = new BrowserWindow({
    ...state.bounds,
    show: false,
    minWidth: 360,
    minHeight: 560,
    title: "Niemiecki w robocie",
    backgroundColor: "#11151b",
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

  // okno pojawia się od razu z treścią, bez pustego prostokąta
  win.once("ready-to-show", () => {
    if (state.maximized) win.maximize();
    win.show();
  });
  win.on("close", () => {
    try {
      writeFileSync(windowFile(), JSON.stringify({ bounds: win.getNormalBounds(), maximized: win.isMaximized() }));
    } catch {
      /* brak zapisu nie może blokować zamknięcia */
    }
  });

  // pasek tytułu idzie za motywem aplikacji (meta theme-color z ThemeSync)
  win.webContents.on("did-change-theme-color", (_e, color) => {
    nativeTheme.themeSource = color?.toLowerCase().startsWith("#f3f4f6") ? "light" : "dark";
  });

  win.loadURL(`${ORIGIN}/`);
}

nativeTheme.themeSource = "dark";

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
