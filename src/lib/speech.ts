"use client";

/**
 * Lektor niemiecki.
 *
 * 1. Najpierw nagrania wbudowane w aplikację (public/audio/<klucz>.mp3) – naturalny głos
 *    neuronowy Piper „Thorsten”, działa offline i brzmi tak samo na każdym urządzeniu.
 *    Nagrania generuje `npm run audio`.
 * 2. Gdy nagrania brak (np. nowa fraza przed ponownym generowaniem) – Web Speech API
 *    z głosem de-DE, jeśli system go ma.
 *
 * Tempo „żółw” = 0.8x (z zachowaniem wysokości głosu).
 */
import manifest from "@/data/audio-manifest.json";
import { asset } from "./basePath";
import { audioKey, speechText } from "./spoken";

export const NORMAL_RATE = 1;
export const SLOW_RATE = 0.8;

const RECORDED = new Set<string>(manifest as string[]);
let player: HTMLAudioElement | null = null;
let cachedVoice: SpeechSynthesisVoice | null | undefined;

/** Lektor jest zawsze dostępny (nagrania wbudowane), o ile działamy w przeglądarce. */
export function speechSupported(): boolean {
  return typeof window !== "undefined" && typeof Audio !== "undefined";
}

export function hasRecording(text: string): boolean {
  return RECORDED.has(audioKey(text));
}

/* ---------------------------------------------------------------- Web Speech (zapas) */

function webSpeechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function pickGermanVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  const german = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("de"));
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang === "de-DE" ? 4 : 0) +
    (/natural|online|neural/i.test(v.name) ? 3 : 0) +
    (/google|microsoft/i.test(v.name) ? 2 : 0);
  german.sort((a, b) => score(b) - score(a));
  cachedVoice = german[0] ?? null;
  return cachedVoice;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cachedVoice = undefined;
  });
}

function speakWithSystemVoice(text: string, slow: boolean, onEnd?: () => void): boolean {
  if (!webSpeechAvailable()) return false;
  const voice = pickGermanVoice();
  // bez niemieckiego głosu system czytałby niemiecki polskim lektorem – lepiej nie czytać
  if (!voice) return false;
  const u = new SpeechSynthesisUtterance(speechText(text));
  u.lang = "de-DE";
  u.voice = voice;
  u.rate = slow ? SLOW_RATE : NORMAL_RATE;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  window.speechSynthesis.speak(u);
  return true;
}

/* ---------------------------------------------------------------- API */

export function stopSpeaking() {
  if (player) {
    player.onended = null;
    player.pause();
  }
  if (webSpeechAvailable()) window.speechSynthesis.cancel();
}

/** Czyta tekst. Zwraca false, gdy nie ma ani nagrania, ani niemieckiego głosu w systemie. */
export function speak(text: string, opts: { slow?: boolean; onEnd?: () => void } = {}): boolean {
  if (!speechSupported()) return false;
  stopSpeaking();
  const slow = !!opts.slow;
  const key = audioKey(text);

  if (RECORDED.has(key)) {
    player ??= new Audio();
    player.src = asset(`/audio/${key}.mp3`);
    player.playbackRate = slow ? SLOW_RATE : NORMAL_RATE;
    player.preservesPitch = true;
    const done = () => opts.onEnd?.();
    player.onended = done;
    player.onerror = done;
    player.play().catch(done);
    return true;
  }

  const ok = speakWithSystemVoice(text, slow, opts.onEnd);
  if (!ok) opts.onEnd?.();
  return ok;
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

/** Instrukcja instalacji głosu systemowego (tylko dla fraz bez nagrania). */
export function voiceInstallHint(): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Android/i.test(ua))
    return "Android: Ustawienia → Zarządzanie ogólne → Zamiana tekstu na mowę → zainstaluj język niemiecki.";
  if (/iPhone|iPad|Mac/i.test(ua)) return "Ustawienia → Dostępność → Mowa → Głosy → Deutsch.";
  return "Windows: Ustawienia → Czas i język → Mowa → Dodaj głosy → Deutsch (Deutschland).";
}
