// Typy danych kursu. Wszystkie treści (lekcje, słówka, warianty regionalne)
// są statyczne i trzymane w src/data – łatwo je później przenieść do bazy danych.

/** Ścieżka wybrana przy onboardingu. */
export type Track = "transport" | "bau" | "mix";

/** Region pracy wybrany przez użytkownika. */
export type Region = "nord" | "sued" | "west" | "ost" | "alle";

/** Regiony, dla których pokazujemy warianty słówek (z Austrią i Szwajcarią). */
export type VariantRegion = Exclude<Region, "alle"> | "at" | "ch" | "std";

export type Gender = "der" | "die" | "das";

/** Branża, do której należy słówko / jednostka. */
export type Sector = "allgemein" | "transport" | "bau";

export interface RegionalVariant {
  region: VariantRegion;
  word: string;
  note?: string;
}

export interface VocabEntry {
  de: string;
  pl: string;
  gender?: Gender;
  plural?: string;
  sector: Sector;
  /** id lekcji, w której słówko się pojawia – po jej ukończeniu trafia do słowniczka */
  lesson: string;
  variants?: RegionalVariant[];
  note?: string;
}

export interface RegionalTip {
  id: string;
  title: string;
  /** krótkie wprowadzenie po polsku */
  intro: string;
  variants: RegionalVariant[];
  /** praktyczna rada na koniec */
  tip?: string;
}

export interface GrammarExample {
  de: string;
  pl: string;
}

export interface GrammarTip {
  title: string;
  /** akapity po polsku, **pogrubienie** jest obsługiwane */
  body: string[];
  examples?: GrammarExample[];
  /** opcjonalna mini-tabelka, np. odmiana czasownika */
  table?: { head: [string, string]; rows: [string, string][] };
}

interface ExerciseBase {
  /** krótkie wyjaśnienie pokazywane po odpowiedzi */
  explain?: string;
  /** id karty regionalnej, którą można otworzyć przy tym zadaniu */
  regionTip?: string;
}

/** Wybór jednej odpowiedzi; opcjonalnie z niemieckim zdaniem do przetłumaczenia. */
export interface ChoiceExercise extends ExerciseBase {
  type: "choice";
  prompt: string;
  /** zdanie po niemiecku (z podpowiedziami słówek po kliknięciu) */
  sentence?: string;
  options: string[];
  answer: number;
}

/** Odsłuchaj (TTS) i wybierz znaczenie. */
export interface ListenExercise extends ExerciseBase {
  type: "listen";
  audio: string;
  options: string[];
  answer: number;
}

/** Układanie zdania z kafelków. */
export interface WordBankExercise extends ExerciseBase {
  type: "wordbank";
  /** zdanie po polsku do przetłumaczenia */
  pl: string;
  /** poprawne zdanie po niemiecku (interpunkcja jest ignorowana przy sprawdzaniu) */
  answer: string;
  /** inne poprawne warianty szyku */
  alternatives?: string[];
  distractors: string[];
}

/** Dopasowywanie par DE <-> PL. */
export interface MatchExercise extends ExerciseBase {
  type: "match";
  pairs: [string, string][];
}

/** Wstaw rodzajnik der / die / das. */
export interface GenderExercise extends ExerciseBase {
  type: "gender";
  word: string;
  pl: string;
  answer: Gender;
  /** zdanie z luką ___ w miejscu rodzajnika (opcjonalnie) */
  sentence?: string;
}

/** Uzupełnij lukę (forma czasownika, przyimek…). */
export interface FillExercise extends ExerciseBase {
  type: "fill";
  /** zdanie z luką ___ */
  sentence: string;
  pl: string;
  options: string[];
  answer: number;
}

export type Exercise =
  | ChoiceExercise
  | ListenExercise
  | WordBankExercise
  | MatchExercise
  | GenderExercise
  | FillExercise;

/** Karta "Uwaga na region!" wyskakująca w trakcie lekcji (bez punktacji). */
export interface RegionalStep {
  type: "regional";
  tip: string;
}

export type Step = Exercise | RegionalStep;

export type LessonIcon =
  | "hand"
  | "user"
  | "clock"
  | "map"
  | "file"
  | "package"
  | "timer"
  | "alert"
  | "hammer"
  | "drill"
  | "hardhat"
  | "ruler"
  | "book"
  | "shield"
  | "wrench"
  | "coffee";

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  icon: LessonIcon;
  grammar?: GrammarTip;
  steps: Step[];
}

export type UnitColor = "sky" | "amber" | "orange" | "violet";

export interface Unit {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  sector: Sector;
  color: UnitColor;
  lessons: Lesson[];
}

export const isExercise = (s: Step): s is Exercise => s.type !== "regional";
