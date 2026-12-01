"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Coffee, HardHat, Shuffle, Target, Truck, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { REGIONAL_LEXICON, REGIONS, VARIANT_FLAGS } from "@/data/regions";
import type { Region, Track } from "@/data/types";
import { speak } from "@/lib/speech";
import { useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";
import { LoadingScreen } from "./AppShell";
import { Button, ProgressBar } from "./ui";

const TRACKS: { id: Track; title: string; desc: string; icon: typeof Truck; color: string }[] = [
  {
    id: "transport",
    title: "Kierowca / Transport",
    desc: "C+E, spedycja, magazyn: rampa, CMR, czas pracy, kontrola BAG",
    icon: Truck,
    color: "bg-amber-500 border-amber-700",
  },
  {
    id: "bau",
    title: "Budowlanka",
    desc: "Plac budowy: narzędzia, BHP, polecenia majstra, materiały",
    icon: HardHat,
    color: "bg-orange-600 border-orange-800",
  },
  {
    id: "mix",
    title: "Obie branże (Mix)",
    desc: "Wszystkiego po trochu – transport i budowa",
    icon: Shuffle,
    color: "bg-sky-500 border-sky-700",
  },
];

const REGION_ORDER: Region[] = ["nord", "sued", "west", "ost", "alle"];

const GOALS = [
  { xp: 10, title: "Luz", desc: "1 lekcja na przerwie", icon: Coffee },
  { xp: 30, title: "Normalnie", desc: "2–3 lekcje dziennie", icon: Target },
  { xp: 50, title: "Na ostro", desc: "4+ lekcje dziennie", icon: Zap },
];

export function Onboarding() {
  const hydrated = useHydrated();
  const complete = useApp((s) => s.completeOnboarding);
  const saved = useApp(useShallow((s) => ({ track: s.track, region: s.region, goal: s.dailyGoal, onboarded: s.onboarded })));
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [track, setTrack] = useState<Track | null>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [goal, setGoal] = useState<number | null>(null);

  if (!hydrated) return <LoadingScreen />;

  const t = track ?? (saved.onboarded ? saved.track : null);
  const r = region ?? (saved.onboarded ? saved.region : null);
  const g = goal ?? (saved.onboarded ? saved.goal : null);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  const finish = () => {
    if (!t || !r || !g) return;
    complete({ track: t, region: r, dailyGoal: g });
    router.replace("/");
  };

  const canNext = step === 0 || (step === 1 && !!t) || (step === 2 && !!r) || (step === 3 && !!g);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4">
      {step > 0 && (
        <div className="flex h-16 items-center gap-3">
          <button
            onClick={() => go(step - 1)}
            aria-label="Wstecz"
            className="grid size-11 place-items-center rounded-xl text-stone-500 hover:bg-stone-200"
          >
            <ChevronLeft className="size-7" strokeWidth={3} />
          </button>
          <ProgressBar value={step / 3} color="bg-hivis" />
        </div>
      )}

      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ x: dir * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir * -60, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="py-4"
          >
            {step === 0 && (
              <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
                <motion.div
                  initial={{ scale: 0.6, rotate: -8 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  className="btn-3d grid size-28 place-items-center rounded-[2rem] border-hivis-dark bg-hivis text-5xl"
                  aria-hidden
                >
                  🦺
                </motion.div>
                <h1 className="mt-6 text-4xl font-black leading-tight">Niemiecki w robocie</h1>
                <p className="mt-3 max-w-sm text-xl font-bold text-stone-600">
                  Niemiecki od zera do A2 – dla kierowców, magazynu i budowy. Krótkie lekcje na przerwę, prawdziwe
                  sytuacje z rampy i placu.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm font-extrabold">
                  <span className="rounded-full bg-der-soft px-3 py-1 text-der">der</span>
                  <span className="rounded-full bg-die-soft px-3 py-1 text-die">die</span>
                  <span className="rounded-full bg-das-soft px-3 py-1 text-das">das</span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">Moin · Servus · Tach</span>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-3xl font-black leading-tight">Gdzie pracujesz?</h2>
                <p className="mt-1 text-lg font-semibold text-stone-600">Dobierzemy kolejność lekcji i słówka.</p>
                <div className="mt-5 space-y-3">
                  {TRACKS.map((o) => (
                    <Choice key={o.id} active={t === o.id} onClick={() => setTrack(o.id)}>
                      <span className={cn("btn-3d grid size-14 shrink-0 place-items-center rounded-2xl text-white", o.color)}>
                        <o.icon className="size-8" strokeWidth={2.5} />
                      </span>
                      <span className="min-w-0 text-left">
                        <span className="block text-xl font-black">{o.title}</span>
                        <span className="block font-semibold text-stone-600">{o.desc}</span>
                      </span>
                    </Choice>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-3xl font-black leading-tight">W jakim regionie pracujesz?</h2>
                <p className="mt-1 text-lg font-semibold text-stone-600">
                  Niemiecki brzmi inaczej w Hamburgu, a inaczej w Monachium. Pokażemy Ci lokalne słowa.
                </p>
                <div className="mt-5 space-y-3">
                  {REGION_ORDER.map((id) => {
                    const hello = REGIONAL_LEXICON.gruss[id];
                    return (
                      <Choice
                        key={id}
                        active={r === id}
                        onClick={() => {
                          setRegion(id);
                          speak(hello);
                        }}
                      >
                        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-stone-100 text-3xl" aria-hidden>
                          {VARIANT_FLAGS[id === "alle" ? "std" : id]}
                        </span>
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block text-xl font-black">{REGIONS[id].label}</span>
                          <span className="block text-sm font-semibold text-stone-600">{REGIONS[id].desc}</span>
                        </span>
                        <span className="shrink-0 rounded-xl bg-amber-100 px-2 py-1 text-sm font-black text-amber-800">
                          „{hello}!”
                        </span>
                      </Choice>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-3xl font-black leading-tight">Ile chcesz się uczyć dziennie?</h2>
                <p className="mt-1 text-lg font-semibold text-stone-600">Cel możesz zmienić w każdej chwili w Profilu.</p>
                <div className="mt-5 space-y-3">
                  {GOALS.map((o) => (
                    <Choice key={o.xp} active={g === o.xp} onClick={() => setGoal(o.xp)}>
                      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                        <o.icon className="size-8" strokeWidth={2.5} />
                      </span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="block text-xl font-black">{o.title}</span>
                        <span className="block font-semibold text-stone-600">{o.desc}</span>
                      </span>
                      <span className="shrink-0 text-lg font-black text-stone-500">{o.xp} XP</span>
                    </Choice>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="sticky bottom-0 bg-paper py-4 safe-bottom">
        <Button
          className="w-full"
          disabled={!canNext}
          onClick={() => (step < 3 ? go(step + 1) : finish())}
        >
          {step === 0 ? "Zaczynamy!" : step < 3 ? "Dalej" : "Do roboty!"}
        </Button>
      </div>
    </div>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "btn-3d flex w-full items-center gap-4 rounded-3xl border-2 p-4",
        active ? "border-der bg-der-soft" : "border-stone-300 bg-white hover:bg-stone-50",
      )}
    >
      {children}
    </motion.button>
  );
}
