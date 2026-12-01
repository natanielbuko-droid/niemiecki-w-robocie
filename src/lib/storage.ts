import type { StateStorage } from "zustand/middleware";

/**
 * Warstwa zapisu postępów.
 *
 * Domyślnie localStorage – aplikacja działa bez backendu i kluczy API.
 * Żeby podpiąć bazę danych (np. Supabase, Firebase, własne API), wystarczy
 * podmienić ten obiekt na implementację StateStorage, np.:
 *
 *   export const progressStorage: StateStorage = {
 *     getItem: async (key) => (await fetch(`/api/progress/${key}`)).text(),
 *     setItem: async (key, value) => { await fetch(`/api/progress/${key}`, { method: "PUT", body: value }); },
 *     removeItem: async (key) => { await fetch(`/api/progress/${key}`, { method: "DELETE" }); },
 *   };
 *
 * Reszta aplikacji (store.ts) nie wymaga zmian.
 */
const memory = new Map<string, string>();

export const progressStorage: StateStorage = {
  getItem: (key) => {
    if (typeof window === "undefined") return memory.get(key) ?? null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memory.get(key) ?? null;
    }
  },
  setItem: (key, value) => {
    memory.set(key, value);
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* tryb prywatny / brak miejsca – zostaje zapis w pamięci */
    }
  },
  removeItem: (key) => {
    memory.delete(key);
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignoruj */
    }
  },
};
