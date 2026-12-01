import { UNITS } from "@/data/curriculum";
import type { Lesson, Track, Unit } from "@/data/types";

/** id specjalnej lekcji powtórkowej „Napraw błędy” */
export const REVIEW_ID = "powtorka";

/** Kolejność jednostek zależy od wybranej ścieżki. */
const ORDER: Record<Track, string[]> = {
  transport: ["u1", "u2", "u4", "u3"],
  bau: ["u1", "u3", "u4", "u2"],
  mix: ["u1", "u2", "u3", "u4"],
};

export interface PathUnit {
  unit: Unit;
  /** jednostka spoza wybranej branży – pokazujemy jako „dodatkową” */
  extra: boolean;
}

export function orderedUnits(track: Track): PathUnit[] {
  return ORDER[track].map((id) => {
    const unit = UNITS.find((u) => u.id === id)!;
    const extra =
      (track === "transport" && unit.sector === "bau") || (track === "bau" && unit.sector === "transport");
    return { unit, extra };
  });
}

export function orderedLessons(track: Track): Lesson[] {
  return orderedUnits(track).flatMap((u) => u.unit.lessons);
}

export type NodeState = "done" | "current" | "locked";

/**
 * Lekcja jest dostępna, gdy wszystkie wcześniejsze na ścieżce są ukończone.
 * „current” = pierwsza nieukończona (lub każda nieukończona przy odblokowaniu wszystkiego).
 */
export function lessonStates(
  track: Track,
  completed: Record<string, unknown>,
  unlockAll: boolean,
): Record<string, NodeState> {
  const out: Record<string, NodeState> = {};
  let blocked = false;
  for (const l of orderedLessons(track)) {
    if (completed[l.id]) out[l.id] = "done";
    else if (unlockAll || !blocked) {
      out[l.id] = "current";
      blocked = true;
    } else out[l.id] = "locked";
  }
  return out;
}

/** Następna lekcja do zrobienia (do przycisku „Kontynuuj”). */
export function nextLesson(track: Track, completed: Record<string, unknown>): Lesson | undefined {
  return orderedLessons(track).find((l) => !completed[l.id]);
}
