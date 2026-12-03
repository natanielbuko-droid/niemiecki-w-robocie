import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 → statyczny eksport do folderu `out/` (wersja desktopowa .exe i strona na GitHub Pages).
 * BASE_PATH       → podkatalog strony, np. `/niemiecki-w-robocie` na GitHub Pages (tylko przy eksporcie).
 * PWA=1           → rejestracja service workera (instalacja na telefonie + działanie offline).
 * Bez zmiennych   → zwykły tryb Next.js (dev / hosting z serwerem).
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = staticExport ? (process.env.BASE_PATH ?? "") : "";

const nextConfig: NextConfig = {
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport ? { output: "export", trailingSlash: true, basePath } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_PWA: process.env.PWA === "1" ? "1" : "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
