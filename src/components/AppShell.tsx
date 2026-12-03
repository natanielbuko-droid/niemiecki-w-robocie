"use client";

import { motion } from "framer-motion";
import { BookOpen, Flame, Heart, HeartCrack, MapPin, Moon, Play, Route, Sun, User, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { REGIONAL_TIPS, REGIONS, variantMatchesRegion } from "@/data/regions";
import { nextLesson, REVIEW_ID } from "@/lib/path";
import { tipSpeakText } from "@/lib/spoken";
import { HEART_REGEN_MIN, MAX_HEARTS, effectiveStreak, todayXp, useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";
import { RegionalTipCard } from "./cards";
import { InstallHint } from "./InstallHint";
import { SpeakInline } from "./speech";
import { GenderedWord, Sheet } from "./ui";

export function LoadingScreen() {
  return (
    <div className="grid min-h-app place-items-center" role="status" aria-label="Wczytywanie">
      <motion.div
        className="size-14 rounded-2xl bg-hivis"
        animate={{ rotate: [0, 90, 180, 270, 360] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
      />
    </div>
  );
}

/** Czeka na wczytanie postępów i przekierowuje do onboardingu, jeśli trzeba. */
export function useReadyApp(requireOnboarding = true): boolean {
  const hydrated = useHydrated();
  const onboarded = useApp((s) => s.onboarded);
  const tickHearts = useApp((s) => s.tickHearts);
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    tickHearts();
    if (requireOnboarding && !onboarded) router.replace("/start");
  }, [hydrated, onboarded, requireOnboarding, router, tickHearts]);

  return hydrated && (!requireOnboarding || onboarded);
}

/* ---------------------------------------------------------------- elementy wspólne */

/** Znak aplikacji: kamizelka odblaskowa w dwóch pasach. */
export function Logo({ className = "size-11 rounded-xl text-base" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden bg-hivis font-black text-asphalt",
        className,
      )}
    >
      <span className="-translate-y-1/4 leading-none">DE</span>
      <span className="absolute inset-x-0 bottom-[22%] h-[7%] bg-white" />
      <span className="absolute inset-x-0 bottom-[10%] h-[7%] bg-white" />
    </span>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useApp((s) => s.settings.theme);
  const update = useApp((s) => s.updateSettings);
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => update({ theme: dark ? "light" : "dark" })}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-xl px-3 font-extrabold text-soft hover:bg-surface-2",
        className,
      )}
    >
      <Icon className="size-5" strokeWidth={2.5} /> {dark ? "Jasny motyw" : "Ciemny motyw"}
    </button>
  );
}

const NAV = [
  { href: "/", label: "Ścieżka", icon: Route },
  { href: "/slowniczek", label: "Słowniczek", icon: BookOpen },
  { href: "/profil", label: "Profil", icon: User },
];

const isActive = (href: string, path: string) => (href === "/" ? path === "/" : path.startsWith(href));

/* ---------------------------------------------------------------- telefon */

export function StatsBar() {
  const streak = useApp(effectiveStreak);
  const xpToday = useApp(todayXp);
  const goal = useApp((s) => s.dailyGoal);
  const hearts = useApp((s) => s.hearts);

  return (
    <header className="sticky top-safe z-30 border-b border-line bg-paper lg:hidden">
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-1.5 text-xl font-black" aria-label={`Passa: ${streak}`}>
          <Flame className={cn("size-6", streak > 0 ? "fill-flame text-flame" : "text-faint")} strokeWidth={2.5} />
          <span className={streak > 0 ? "text-flame" : "text-faint"}>{streak}</span>
        </div>
        <div className="flex flex-1 items-center gap-2" aria-label={`Cel dzienny: ${xpToday} z ${goal} XP`}>
          <Zap className="size-5 shrink-0 fill-hivis text-hivis" strokeWidth={2.5} />
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-track">
            <motion.div
              className="h-full rounded-full bg-hivis"
              initial={false}
              animate={{ width: `${Math.min(1, xpToday / goal) * 100}%` }}
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
            />
          </div>
          <span className="text-sm font-black tabular-nums text-soft">
            {xpToday}/{goal}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xl font-black" aria-label={`Serca: ${hearts} z ${MAX_HEARTS}`}>
          <Heart className={cn("size-6", hearts > 0 ? "fill-bad text-bad" : "text-faint")} strokeWidth={2.5} />
          <span className={hearts > 0 ? "text-bad-ink" : "text-faint"}>{hearts}</span>
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface safe-bottom lg:hidden">
      <ul className="mx-auto flex max-w-xl justify-around px-2 pt-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(href, path);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "mx-1 flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-extrabold",
                  active ? "bg-warn-soft text-warn-ink" : "text-muted hover:bg-surface-2",
                )}
              >
                <Icon className="size-6" strokeWidth={2.5} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------------------------------------------------------------- komputer */

function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sticky top-safe hidden h-app w-56 shrink-0 flex-col border-r border-line bg-surface p-4 lg:flex">
      <div className="flex items-center gap-3 px-1 pb-6 pt-1">
        <Logo />
        <span className="text-lg font-black leading-tight">
          Niemiecki
          <br />w robocie
        </span>
      </div>
      <nav className="space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(href, path);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-xl px-3 text-lg font-extrabold",
                active ? "bg-warn-soft text-warn-ink" : "text-soft hover:bg-surface-2",
              )}
            >
              <Icon className="size-6" strokeWidth={2.5} /> {label}
            </Link>
          );
        })}
      </nav>
      <ThemeToggle className="mt-auto" />
    </aside>
  );
}

function GoalRing({ value }: { value: number }) {
  const r = 42;
  const len = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90" aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" strokeWidth="11" className="stroke-track" />
      <motion.circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={len}
        initial={false}
        animate={{ strokeDashoffset: len * (1 - Math.min(1, value)) }}
        className={value > 0 ? "stroke-hivis" : "stroke-transparent"}
      />
    </svg>
  );
}

/** Prawy panel: cel dnia, następna lekcja, serca i regionalizm na dziś. */
function ProgressRail() {
  const s = useApp();
  const streak = effectiveStreak(s);
  const xp = todayXp(s);
  const next = nextLesson(s.track, s.completed);
  const [tipOpen, setTipOpen] = useState(false);

  const tips = Object.values(REGIONAL_TIPS).filter((t) => t.variants.some((v) => variantMatchesRegion(v.region, s.region)));
  const tip = tips[new Date().getDate() % tips.length];
  const mine = tip?.variants.find((v) => variantMatchesRegion(v.region, s.region));
  const left = Math.max(0, s.dailyGoal - xp);

  return (
    <>
    <aside className="sticky top-safe hidden h-app w-72 shrink-0 space-y-4 overflow-y-auto py-6 pr-6 lg:block">
      <section className="rounded-2xl bg-surface p-4">
        <div className="flex items-center gap-4">
          <GoalRing value={xp / s.dailyGoal} />
          <div>
            <div className="text-2xl font-black tabular-nums leading-none">
              {xp}
              <span className="text-lg text-muted"> / {s.dailyGoal} XP</span>
            </div>
            <div className="mt-1 font-bold text-soft">{left > 0 ? `Dziś brakuje ${left} XP` : "Cel na dziś zrobiony!"}</div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3 font-extrabold">
          <span className={cn("flex items-center gap-2", streak > 0 ? "text-flame" : "text-muted")}>
            <Flame className={cn("size-5", streak > 0 && "fill-flame")} strokeWidth={2.5} />
            {streak} {streak === 1 ? "dzień" : "dni"} passy
          </span>
          <span className="flex gap-0.5" role="img" aria-label={`Serca: ${s.hearts} z ${MAX_HEARTS}`}>
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <Heart
                key={i}
                className={cn("size-5", i < s.hearts ? "fill-bad text-bad" : "text-line-strong")}
                strokeWidth={2.5}
              />
            ))}
          </span>
        </div>
      </section>

      {next && s.hearts > 0 && (
        <Link
          href={`/lekcja/${next.id}`}
          className="btn-3d flex items-center gap-3 rounded-2xl border-hivis-dark bg-hivis p-4 text-asphalt hover:brightness-105"
        >
          <Play className="size-8 shrink-0 fill-asphalt" />
          <span>
            <span className="block font-bold">Kontynuuj naukę</span>
            <span className="block text-lg font-black leading-tight">{next.title}</span>
          </span>
        </Link>
      )}

      {(s.mistakes.length > 0 || s.hearts < MAX_HEARTS) && (
        <Link
          href={`/lekcja/${REVIEW_ID}`}
          className="flex items-center gap-3 rounded-2xl bg-bad-soft p-4 text-bad-ink hover:brightness-110"
        >
          <HeartCrack className="size-8 shrink-0" strokeWidth={2.5} />
          <span>
            <span className="block text-lg font-black leading-tight">Napraw błędy</span>
            <span className="block text-sm font-bold">Odnawia serca. Samo wraca 1 co {HEART_REGEN_MIN} min.</span>
          </span>
        </Link>
      )}

      {tip && mine && (
        <section className="rounded-2xl bg-surface p-4">
          <h2 className="flex items-center gap-2 font-extrabold text-warn-ink">
            <MapPin className="size-5" strokeWidth={2.5} /> Tak mówią: {REGIONS[s.region].short}
          </h2>
          <div className="mt-2 flex items-center gap-1">
            <GenderedWord text={mine.word} className="min-w-0 flex-1 text-xl font-black leading-tight" />
            <SpeakInline text={tipSpeakText(mine.word)} />
          </div>
          <button onClick={() => setTipOpen(true)} className="mt-1 min-h-11 text-left font-bold text-der-ink hover:underline">
            {tip.title}
          </button>
        </section>
      )}
    </aside>
    <Sheet open={tipOpen} onClose={() => setTipOpen(false)}>
      {tip && <RegionalTipCard tip={tip} region={s.region} />}
    </Sheet>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const ready = useReadyApp();
  if (!ready) return <LoadingScreen />;
  return (
    <div className="mx-auto min-h-app max-w-7xl lg:flex">
      <Sidebar />
      <div className="min-w-0 flex-1 pb-28 lg:pb-10">
        <StatsBar />
        <main className="mx-auto max-w-xl px-4 lg:max-w-2xl lg:px-6 lg:pt-2">
          <InstallHint />
          {children}
        </main>
      </div>
      <ProgressRail />
      <BottomNav />
    </div>
  );
}
