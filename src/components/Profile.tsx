"use client";

import { BookOpen, Flame, GraduationCap, RotateCcw, Volume2, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ALL_LESSONS } from "@/data/curriculum";
import { REGIONS, VARIANT_FLAGS, resolveRegional } from "@/data/regions";
import type { Region, Track } from "@/data/types";
import { VOCABULARY } from "@/data/vocabulary";
import { speak, speechSupported } from "@/lib/speech";
import { effectiveStreak, todayXp, useApp, type Settings } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button, ProgressBar, Sheet } from "./ui";

const TRACKS: { id: Track; label: string }[] = [
  { id: "transport", label: "🚛 Transport" },
  { id: "bau", label: "🏗️ Budowa" },
  { id: "mix", label: "🔀 Mix" },
];
const REGION_IDS: Region[] = ["nord", "sued", "west", "ost", "alle"];
const GOALS = [10, 30, 50];

const TOGGLES: { key: keyof Settings; label: string; desc: string }[] = [
  { key: "slowAudio", label: "Tryb żółwia 🐢", desc: "Domyślnie czytaj wolniej (0.8x)" },
  { key: "autoplay", label: "Automatyczne czytanie", desc: "Lektor czyta niemieckie zdania w zadaniach" },
  { key: "sounds", label: "Dźwięki", desc: "Sygnał dobrej i złej odpowiedzi" },
  { key: "unlockAll", label: "Odblokuj wszystkie lekcje", desc: "Dla osób, które już znają podstawy" },
];

export function Profile() {
  const router = useRouter();
  const s = useApp();
  const streak = effectiveStreak(s);
  const xpToday = todayXp(s);
  const lessonsDone = ALL_LESSONS.filter((l) => s.completed[l.id]).length;
  const words = VOCABULARY.filter((v) => s.completed[v.lesson]).length;
  const [confirmReset, setConfirmReset] = useState(false);
  const [hasGermanVoice, setHasGermanVoice] = useState<boolean | null>(null);

  useEffect(() => {
    if (!speechSupported()) return;
    const check = () =>
      setHasGermanVoice(window.speechSynthesis.getVoices().some((v) => v.lang?.toLowerCase().startsWith("de")));
    check();
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", check);
  }, []);

  return (
    <div className="space-y-8 pt-4">
      <section>
        <h1 className="text-3xl font-black">Twój postęp</h1>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Tile icon={Flame} value={streak} label={streak === 1 ? "dzień passy" : "dni passy"} color="text-orange-600" />
          <Tile icon={Zap} value={s.xp} label="XP łącznie" color="text-hivis-dark" />
          <Tile icon={GraduationCap} value={`${lessonsDone}/${ALL_LESSONS.length}`} label="lekcji" color="text-ok-dark" />
          <Tile icon={BookOpen} value={words} label="słówek" color="text-der" />
        </div>
        <div className="mt-4 rounded-2xl border-2 border-stone-200 bg-white p-4">
          <div className="mb-2 flex justify-between font-black">
            <span>Cel na dziś</span>
            <span className="text-stone-500">
              {xpToday}/{s.dailyGoal} XP
            </span>
          </div>
          <ProgressBar value={xpToday / s.dailyGoal} color="bg-hivis" />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-black">Ustawienia</h2>

        <Field label="Branża">
          <div className="grid grid-cols-3 gap-2">
            {TRACKS.map((t) => (
              <Chip key={t.id} active={s.track === t.id} onClick={() => s.setTrack(t.id)}>
                {t.label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Region pracy">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REGION_IDS.map((r) => (
              <Chip key={r} active={s.region === r} onClick={() => s.setRegion(r)} className="justify-start px-4">
                <span className="text-xl" aria-hidden>
                  {VARIANT_FLAGS[r === "alle" ? "std" : r]}
                </span>
                {REGIONS[r].label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Cel dzienny">
          <div className="grid grid-cols-3 gap-2">
            {GOALS.map((g) => (
              <Chip key={g} active={s.dailyGoal === g} onClick={() => s.setDailyGoal(g)}>
                {g} XP
              </Chip>
            ))}
          </div>
        </Field>

        <div className="divide-y-2 divide-stone-100 overflow-hidden rounded-2xl border-2 border-stone-200 bg-white">
          {TOGGLES.map((t) => (
            <label key={t.key} className="flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="text-lg font-black">{t.label}</div>
                <div className="text-sm font-semibold text-stone-500">{t.desc}</div>
              </div>
              <input
                type="checkbox"
                role="switch"
                checked={s.settings[t.key]}
                onChange={(e) => s.updateSettings({ [t.key]: e.target.checked })}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "relative h-8 w-14 shrink-0 rounded-full transition-colors peer-focus-visible:outline-4 peer-focus-visible:outline-der",
                  s.settings[t.key] ? "bg-ok" : "bg-stone-300",
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 size-6 rounded-full bg-white shadow transition-all",
                    s.settings[t.key] ? "left-7" : "left-1",
                  )}
                />
              </span>
            </label>
          ))}
        </div>

        <div className="rounded-2xl border-2 border-stone-200 bg-white p-4">
          <div className="text-lg font-black">Lektor (Web Speech API)</div>
          <p className="text-sm font-semibold text-stone-500">
            {!speechSupported()
              ? "Twoja przeglądarka nie obsługuje syntezy mowy."
              : hasGermanVoice === false
                ? "Nie znaleziono niemieckiego głosu. Na Androidzie: Ustawienia → Zamiana tekstu na mowę → zainstaluj język niemiecki."
                : "Głos de-DE z Twojego telefonu/komputera. Działa bez internetu, jeśli głos jest zainstalowany."}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => speak(resolveRegional("{{gruss}}! Ich bin Fahrer aus Polen.", s.region))}
              className="text-base"
            >
              <Volume2 className="size-5" strokeWidth={2.5} /> Test
            </Button>
            <Button
              variant="secondary"
              onClick={() => speak(resolveRegional("{{gruss}}! Ich bin Fahrer aus Polen.", s.region), { slow: true })}
              className="text-base"
            >
              🐢 Wolniej
            </Button>
          </div>
        </div>

        <div className="grid gap-3">
          <Button variant="secondary" onClick={() => router.push("/start")}>
            Przejdź onboarding ponownie
          </Button>
          <Button variant="ghost" className="text-bad" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="size-5" strokeWidth={3} /> Wyzeruj postępy
          </Button>
        </div>
      </section>

      <p className="pb-4 text-center text-sm font-semibold text-stone-400">
        Postępy zapisują się w tej przeglądarce (localStorage).
      </p>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)}>
        <div className="text-center">
          <h2 className="text-2xl font-black">Wyzerować wszystko?</h2>
          <p className="mt-2 text-lg font-semibold text-stone-600">
            Stracisz XP, passę, ukończone lekcje i słowniczek. Tego nie da się cofnąć.
          </p>
        </div>
        <div className="mt-6 grid gap-3">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            Anuluj
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              s.resetProgress();
              router.replace("/start");
            }}
          >
            Tak, wyzeruj
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

function Tile({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: typeof Flame;
  value: number | string;
  label: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-stone-200 bg-white p-4">
      <Icon className={cn("size-8 shrink-0", color)} strokeWidth={2.5} />
      <div>
        <div className="text-2xl font-black leading-none">{value}</div>
        <div className="text-sm font-bold text-stone-500">{label}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-sm font-black uppercase tracking-wider text-stone-500">{label}</div>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "btn-3d flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-2 text-base font-black",
        active ? "border-der bg-der-soft text-der" : "border-stone-300 bg-white text-stone-700",
        className,
      )}
    >
      {children}
    </button>
  );
}
