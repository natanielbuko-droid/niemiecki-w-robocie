"use client";

import { motion } from "framer-motion";
import { BookOpen, Flame, Heart, Route, User, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { MAX_HEARTS, effectiveStreak, todayXp, useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";

export function LoadingScreen() {
  return (
    <div className="grid min-h-dvh place-items-center">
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

export function StatsBar() {
  const streak = useApp(effectiveStreak);
  const xpToday = useApp(todayXp);
  const goal = useApp((s) => s.dailyGoal);
  const hearts = useApp((s) => s.hearts);
  const goalPct = Math.min(1, xpToday / goal);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-stone-200 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-2 px-4">
        <div
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-xl font-black text-orange-600"
          title="Dni passy (seria)"
        >
          <Flame className={cn("size-7", streak > 0 ? "fill-orange-500" : "text-stone-400")} strokeWidth={2.5} />
          <span className={streak > 0 ? "" : "text-stone-400"}>{streak}</span>
        </div>

        <div className="flex flex-1 items-center gap-2 px-2" title={`Cel dzienny: ${xpToday}/${goal} XP`}>
          <Zap className="size-7 shrink-0 fill-hivis text-hivis-dark" strokeWidth={2.5} />
          <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-stone-200">
            <motion.div
              className="h-full rounded-full bg-hivis"
              initial={false}
              animate={{ width: `${goalPct * 100}%` }}
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
            />
          </div>
          <span className="text-sm font-black tabular-nums text-stone-600">
            {xpToday}/{goal}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xl font-black text-bad" title={`Serca: ${hearts}/${MAX_HEARTS}`}>
          <Heart className={cn("size-7", hearts > 0 ? "fill-bad" : "text-stone-400")} strokeWidth={2.5} />
          <span className={hearts > 0 ? "" : "text-stone-400"}>{hearts}</span>
        </div>
      </div>
    </header>
  );
}

const NAV = [
  { href: "/", label: "Ścieżka", icon: Route },
  { href: "/slowniczek", label: "Słowniczek", icon: BookOpen },
  { href: "/profil", label: "Profil", icon: User },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-stone-200 bg-white safe-bottom">
      <ul className="mx-auto flex max-w-xl justify-around px-2 pt-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "mx-1 flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 text-xs font-black uppercase tracking-wide",
                  active ? "border-sky-300 bg-sky-50 text-der" : "border-transparent text-stone-500 hover:bg-stone-100",
                )}
              >
                <Icon className="size-7" strokeWidth={2.5} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const ready = useReadyApp();
  if (!ready) return <LoadingScreen />;
  return (
    <div className="min-h-dvh pb-28">
      <StatsBar />
      <main className="mx-auto max-w-xl px-4">{children}</main>
      <BottomNav />
    </div>
  );
}
