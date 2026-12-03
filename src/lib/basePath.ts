/** Podkatalog, pod którym działa strona (np. `/niemiecki-w-robocie` na GitHub Pages; lokalnie pusty). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Czy włączona jest wersja instalowana na telefonie (service worker, podpowiedź instalacji). */
export const PWA_ENABLED = process.env.NEXT_PUBLIC_PWA === "1";

/** Ścieżka do pliku z `public/` z uwzględnieniem podkatalogu. */
export const asset = (path: string) => `${BASE_PATH}${path}`;
