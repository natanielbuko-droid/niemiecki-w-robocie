export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Tasowanie Fishera–Yatesa (zwraca nową tablicę). */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Lokalna data w formacie RRRR-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

/** Usuwa interpunkcję i normalizuje spacje – do porównywania zdań. */
export function normalizeSentence(s: string): string {
  return s
    .replace(/[.,!?;:„”"–]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Dzieli zdanie na kafelki (bez interpunkcji). */
export function tokenize(s: string): string[] {
  return s
    .replace(/[.,!?;:„”"–]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Odmiana polska: 1 serce, 2 serca, 5 serc. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10;
  const t = n % 100;
  if (d >= 2 && d <= 4 && (t < 12 || t > 14)) return few;
  return many;
}
