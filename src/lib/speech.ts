"use client";

/**
 * Czytanie niemieckiego tekstu przez natywne Web Speech API (bez kluczy API).
 * Tempo „żółw” = 0.8x.
 */
export const NORMAL_RATE = 1;
export const SLOW_RATE = 0.8;

let cachedVoice: SpeechSynthesisVoice | null | undefined;

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function pickGermanVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined && cachedVoice !== null) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  const german = voices.filter((v) => v.lang?.toLowerCase().startsWith("de"));
  // preferuj de-DE i głosy „naturalne” / Google / Microsoft
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang === "de-DE" ? 4 : 0) +
    (/natural|online|neural/i.test(v.name) ? 3 : 0) +
    (/google|microsoft/i.test(v.name) ? 2 : 0) +
    (v.localService ? 0 : 1);
  german.sort((a, b) => score(b) - score(a));
  cachedVoice = german[0] ?? null;
  return cachedVoice;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  // lista głosów w Chrome ładuje się asynchronicznie
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cachedVoice = undefined;
  });
}

/** Czyści tekst z luk i znaków, których syntezator nie powinien czytać. */
function clean(text: string): string {
  return text.replace(/_{2,}/g, "…").replace(/[„”"]/g, "").replace(/\s+–\s+/g, ". ");
}

/**
 * Czy brakuje niemieckiego głosu? true tylko, gdy lista głosów jest już wczytana
 * i nie ma w niej żadnego „de-*” (np. Windows bez pakietu mowy Deutsch).
 */
export function germanVoiceMissing(): boolean {
  if (!speechSupported()) return true;
  const voices = window.speechSynthesis.getVoices();
  return voices.length > 0 && !voices.some((v) => v.lang?.toLowerCase().startsWith("de"));
}

/** Instrukcja instalacji głosu zależna od systemu. */
export function voiceInstallHint(): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Android/i.test(ua))
    return "Android: Ustawienia → Zarządzanie ogólne → Zamiana tekstu na mowę → zainstaluj język niemiecki.";
  if (/iPhone|iPad|Mac/i.test(ua)) return "Ustawienia → Dostępność → Mowa → Głosy → Deutsch.";
  return "Windows: Ustawienia → Czas i język → Mowa → Dodaj głosy → Deutsch (Deutschland). Potem uruchom aplikację ponownie.";
}

export function speak(text: string, opts: { slow?: boolean; onEnd?: () => void } = {}): boolean {
  if (!speechSupported()) return false;
  // bez niemieckiego głosu system czytałby niemiecki tekst polskim lektorem – lepiej nie czytać
  if (germanVoiceMissing()) {
    opts.onEnd?.();
    return false;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(clean(text));
  u.lang = "de-DE";
  u.rate = opts.slow ? SLOW_RATE : NORMAL_RATE;
  const voice = pickGermanVoice();
  if (voice) u.voice = voice;
  if (opts.onEnd) {
    u.onend = opts.onEnd;
    u.onerror = opts.onEnd;
  }
  synth.speak(u);
  return true;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

let autoSpeak = true;
let autoSlow = false;

/** Ustawienia automatycznego czytania (z Profilu). */
export function configureAutoSpeak(opts: { enabled: boolean; slow: boolean }) {
  autoSpeak = opts.enabled;
  autoSlow = opts.slow;
}

/** Czyta tekst tylko, gdy włączone jest automatyczne odtwarzanie. */
export function speakAuto(text: string) {
  if (autoSpeak) speak(text, { slow: autoSlow });
}
