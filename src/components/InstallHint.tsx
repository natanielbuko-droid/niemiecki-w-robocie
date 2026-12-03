"use client";

import { Download, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PWA_ENABLED } from "@/lib/basePath";

const DISMISS_KEY = "nwr-install-hint-hidden";

type InstallPrompt = Event & { prompt: () => Promise<void> };

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  // iPadOS udaje Maca – rozpoznajemy go po ekranie dotykowym
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function dismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/** Podpowiedź „Dodaj do ekranu początkowego” – iPhone (instrukcja) i Android (przycisk instalacji). */
export function InstallHint() {
  const [mode, setMode] = useState<"ios" | "android" | null>(null);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    if (!PWA_ENABLED || isStandalone() || dismissed()) return;
    if (isIos()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- wykrycie urządzenia możliwe dopiero w przeglądarce
      setMode("ios");
      return;
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!mode) return null;

  const close = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
    setMode(null);
  };

  return (
    <section className="relative mt-4 rounded-2xl border-2 border-line bg-surface p-4 pr-12" aria-label="Zainstaluj aplikację">
      <button
        type="button"
        onClick={close}
        aria-label="Ukryj podpowiedź"
        className="absolute right-1 top-1 grid size-11 place-items-center rounded-xl text-muted hover:bg-surface-2"
      >
        <X className="size-5" strokeWidth={2.5} />
      </button>
      <p className="font-black">Zainstaluj na telefonie</p>
      {mode === "ios" ? (
        <p className="mt-1 font-bold text-soft">
          Stuknij <Share className="inline size-5 -translate-y-0.5 text-der-ink" strokeWidth={2.5} aria-label="Udostępnij" />{" "}
          na dole Safari, potem <span className="whitespace-nowrap">
            <SquarePlus className="inline size-5 -translate-y-0.5" strokeWidth={2.5} aria-hidden /> „Do ekranu początkowego”
          </span>
          . Apka otworzy się na pełnym ekranie i zadziała bez internetu.
        </p>
      ) : (
        <>
          <p className="mt-1 font-bold text-soft">Ikona na ekranie, pełny ekran i lekcje bez internetu.</p>
          <button
            type="button"
            onClick={async () => {
              await prompt?.prompt();
              setMode(null);
            }}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-hivis px-4 font-extrabold text-asphalt"
          >
            <Download className="size-5" strokeWidth={2.5} /> Zainstaluj
          </button>
        </>
      )}
    </section>
  );
}
