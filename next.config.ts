import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 → statyczny eksport do folderu `out/` (używany przez wersję desktopową .exe).
 * Bez zmiennej → zwykły tryb Next.js (dev / hosting z serwerem).
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport ? { output: "export", trailingSlash: true } : {}),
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
