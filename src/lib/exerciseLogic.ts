/**
 * Czysta logika zadań (bez Reacta) – używana przez odtwarzacz lekcji
 * oraz przez skrypt generujący nagrania lektora (scripts/collect-phrases.ts).
 */
import type { Exercise, Gender, WordBankExercise } from "@/data/types";
import { normalizeSentence, shuffle, tokenize } from "./utils";

export type Status = "answering" | "correct" | "wrong";
/** wartość odpowiedzi: indeks opcji / rodzajnik / lista id kafelków */
export type AnswerValue = number | Gender | number[] | null;

export function checkAnswer(ex: Exercise, value: AnswerValue, tiles?: string[]): boolean {
  switch (ex.type) {
    case "choice":
    case "listen":
    case "fill":
      return value === ex.answer;
    case "gender":
      return value === ex.answer;
    case "wordbank": {
      if (!Array.isArray(value) || !tiles) return false;
      const given = normalizeSentence(value.map((i) => tiles[i]).join(" "));
      return [ex.answer, ...(ex.alternatives ?? [])].some((a) => normalizeSentence(a) === given);
    }
    case "match":
      return true;
  }
}

/** Poprawna odpowiedź pokazywana w arkuszu po błędzie. */
export function correctAnswerText(ex: Exercise): string {
  switch (ex.type) {
    case "choice":
    case "listen":
      return ex.options[ex.answer];
    case "fill":
      return ex.sentence.replace("___", ex.options[ex.answer]);
    case "gender":
      if (!ex.sentence) return `${ex.answer} ${ex.word}`;
      // rodzajnik na początku zdania – wielką literą
      return ex.sentence.startsWith("___")
        ? ex.sentence.replace("___", ex.answer[0].toUpperCase() + ex.answer.slice(1))
        : ex.sentence.replace("___", ex.answer);
    case "wordbank":
      return ex.answer;
    case "match":
      return "";
  }
}

/** Niemiecki tekst do przeczytania po odpowiedzi (jeśli jest). */
export function germanAfterAnswer(ex: Exercise): string | null {
  switch (ex.type) {
    case "fill":
    case "gender":
    case "wordbank":
      return correctAnswerText(ex);
    case "listen":
      return ex.audio;
    case "choice":
      return ex.sentence ?? null;
    default:
      return null;
  }
}

/** Niemiecki tekst odczytywany automatycznie na starcie zadania. */
export function germanOnShow(ex: Exercise): string | null {
  if (ex.type === "listen") return ex.audio;
  if (ex.type === "choice" && ex.sentence) return ex.sentence;
  return null;
}

/** Kafelki do zadania wordbank: słowa odpowiedzi + dystraktory, potasowane. */
export function makeTiles(ex: WordBankExercise): string[] {
  return shuffle([...tokenize(ex.answer), ...ex.distractors]);
}

