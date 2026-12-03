"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Region, Track } from "@/data/types";
import { dayKey, yesterdayKey } from "./utils";
import { progressStorage } from "./storage";
import type { Theme } from "./theme";

export const MAX_HEARTS = 5;
/** co ile minut odnawia się jedno serce */
export const HEART_REGEN_MIN = 30;
const HEART_REGEN_MS = HEART_REGEN_MIN * 60 * 1000;

export interface MistakeRef {
  lessonId: string;
  step: number;
}

export interface LessonResult {
  /** najlepsza trafność 0–1 */
  best: number;
  times: number;
}

export interface Settings {
  /** domyślnie wolniejsze tempo czytania (żółw) */
  slowAudio: boolean;
  /** dźwięki poprawnej/błędnej odpowiedzi */
  sounds: boolean;
  /** automatyczne odtwarzanie niemieckich zdań */
  autoplay: boolean;
  /** wszystkie lekcje odblokowane (dla osób, które już coś umieją) */
  unlockAll: boolean;
  /** wygląd aplikacji */
  theme: Theme;
}

interface State {
  onboarded: boolean;
  track: Track;
  region: Region;
  dailyGoal: number;
  xp: number;
  dailyXp: { date: string; xp: number };
  streak: number;
  lastActiveDate: string | null;
  hearts: number;
  heartsUpdatedAt: number;
  completed: Record<string, LessonResult>;
  mistakes: MistakeRef[];
  settings: Settings;
}

interface Actions {
  completeOnboarding: (p: { track: Track; region: Region; dailyGoal: number }) => void;
  setTrack: (t: Track) => void;
  setRegion: (r: Region) => void;
  setDailyGoal: (g: number) => void;
  updateSettings: (s: Partial<Settings>) => void;
  /** nalicza odnowione serca (wywoływane przy wejściu do aplikacji) */
  tickHearts: () => void;
  loseHeart: () => void;
  refillHearts: () => void;
  addMistake: (m: MistakeRef) => void;
  removeMistake: (m: MistakeRef) => void;
  finishLesson: (lessonId: string, xp: number, accuracy: number) => void;
  finishReview: (xp: number) => void;
  resetProgress: () => void;
}

const initial: State = {
  onboarded: false,
  track: "mix",
  region: "alle",
  dailyGoal: 30,
  xp: 0,
  dailyXp: { date: "", xp: 0 },
  streak: 0,
  lastActiveDate: null,
  hearts: MAX_HEARTS,
  heartsUpdatedAt: 0,
  completed: {},
  mistakes: [],
  settings: { slowAudio: false, sounds: true, autoplay: true, unlockAll: false, theme: "dark" },
};

function addXp(s: State, amount: number): Pick<State, "xp" | "dailyXp" | "streak" | "lastActiveDate"> {
  const today = dayKey();
  const dailyXp = s.dailyXp.date === today ? { date: today, xp: s.dailyXp.xp + amount } : { date: today, xp: amount };
  let streak = s.streak;
  if (s.lastActiveDate !== today) {
    streak = s.lastActiveDate === yesterdayKey() ? s.streak + 1 : 1;
  }
  return { xp: s.xp + amount, dailyXp, streak, lastActiveDate: today };
}

const sameRef = (a: MistakeRef, b: MistakeRef) => a.lessonId === b.lessonId && a.step === b.step;

export const useApp = create<State & Actions>()(
  persist(
    (set) => ({
      ...initial,
      completeOnboarding: ({ track, region, dailyGoal }) => set({ onboarded: true, track, region, dailyGoal }),
      setTrack: (track) => set({ track }),
      setRegion: (region) => set({ region }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      updateSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      tickHearts: () =>
        set((s) => {
          if (s.hearts >= MAX_HEARTS) return {};
          const now = Date.now();
          const gained = Math.floor((now - s.heartsUpdatedAt) / HEART_REGEN_MS);
          if (gained <= 0) return {};
          const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
          return { hearts, heartsUpdatedAt: s.heartsUpdatedAt + gained * HEART_REGEN_MS };
        }),
      loseHeart: () =>
        set((s) => ({
          hearts: Math.max(0, s.hearts - 1),
          heartsUpdatedAt: s.hearts >= MAX_HEARTS ? Date.now() : s.heartsUpdatedAt,
        })),
      refillHearts: () => set({ hearts: MAX_HEARTS, heartsUpdatedAt: Date.now() }),
      addMistake: (m) =>
        set((s) => (s.mistakes.some((x) => sameRef(x, m)) ? {} : { mistakes: [...s.mistakes, m].slice(-40) })),
      removeMistake: (m) => set((s) => ({ mistakes: s.mistakes.filter((x) => !sameRef(x, m)) })),
      finishLesson: (lessonId, xp, accuracy) =>
        set((s) => {
          const prev = s.completed[lessonId];
          return {
            ...addXp(s, xp),
            completed: {
              ...s.completed,
              [lessonId]: { best: Math.max(prev?.best ?? 0, accuracy), times: (prev?.times ?? 0) + 1 },
            },
          };
        }),
      finishReview: (xp) =>
        set((s) => ({ ...addXp(s, xp), hearts: MAX_HEARTS, heartsUpdatedAt: Date.now() })),
      // motyw to wygoda, nie postęp – zostaje po wyzerowaniu
      resetProgress: () => set((s) => ({ ...initial, settings: { ...initial.settings, theme: s.settings.theme } })),
    }),
    {
      name: "niemiecki-w-robocie",
      version: 1,
      storage: createJSONStorage(() => progressStorage),
      // zapisy ze starszych wersji nie mają nowych ustawień – uzupełnij je domyślnymi
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<State>;
        return { ...current, ...s, settings: { ...current.settings, ...s.settings } };
      },
    },
  ),
);

/** true dopiero, gdy stan został wczytany z localStorage (unika błędów hydratacji). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => useApp.persist.onFinishHydration(cb),
    () => useApp.persist.hasHydrated(),
    () => false,
  );
}

/** Seria liczy się tylko, jeśli ostatnia aktywność była dziś lub wczoraj. */
export function effectiveStreak(s: Pick<State, "streak" | "lastActiveDate">): number {
  if (!s.lastActiveDate) return 0;
  return s.lastActiveDate === dayKey() || s.lastActiveDate === yesterdayKey() ? s.streak : 0;
}

export function todayXp(s: Pick<State, "dailyXp">): number {
  return s.dailyXp.date === dayKey() ? s.dailyXp.xp : 0;
}
