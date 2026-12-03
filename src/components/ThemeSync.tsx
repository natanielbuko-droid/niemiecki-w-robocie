"use client";

import { useEffect } from "react";
import { useApp, useHydrated } from "@/lib/store";
import { THEME_COLOR } from "@/lib/theme";

/** Przenosi motyw z ustawień na <html data-theme> i kolor paska okna. */
export function ThemeSync() {
  const hydrated = useHydrated();
  const theme = useApp((s) => s.settings.theme);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  }, [hydrated, theme]);

  return null;
}
