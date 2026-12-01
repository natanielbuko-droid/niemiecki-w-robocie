/**
 * Wspólne reguły „co i jak czyta lektor”.
 * Używane w aplikacji ORAZ w skrypcie scripts/collect-phrases.ts – dzięki temu
 * klucz nagrania liczony w przeglądarce zawsze pasuje do pliku public/audio/<klucz>.mp3.
 */
import type { VocabEntry } from "@/data/types";

/** Tekst w postaci, w jakiej trafia do syntezatora (bez luk, cudzysłowów i półpauz). */
export function speechText(text: string): string {
  return text
    .replace(/_{2,}/g, "…")
    .replace(/[„”"]/g, "")
    .replace(/\s+–\s+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Deterministyczny hash (cyrb53) → nazwa pliku nagrania. */
export function audioKey(text: string): string {
  const str = speechText(text);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Co czyta głośnik przy wariancie regionalnym, np. „die Semmel / das Weckle” → „die Semmel”. */
export function tipSpeakText(word: string): string {
  return word.split("/")[0].replace(/\(.*?\)/g, "").trim();
}

/** Co czyta głośnik przy słówku w słowniczku. */
export function vocabSpeakText(v: VocabEntry): string {
  return v.gender ? `${v.gender} ${v.de}` : v.de.replace("…", "").trim();
}

/** Zdanie testowe lektora w Profilu (z tokenem regionalnym). */
export const VOICE_TEST = "{{gruss}}! Ich bin Fahrer aus Polen.";
