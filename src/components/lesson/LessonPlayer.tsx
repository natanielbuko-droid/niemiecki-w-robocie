"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CircleCheck,
  CircleX,
  Clock,
  Heart,
  HeartCrack,
  Lightbulb,
  MapPin,
  RotateCcw,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ALL_LESSONS, getLesson, getUnitOfLesson } from "@/data/curriculum";
import { REGIONAL_TIPS, resolveDeep } from "@/data/regions";
import { isExercise, type Exercise, type Lesson, type Region, type Step } from "@/data/types";
import { VOCABULARY } from "@/data/vocabulary";
import { REVIEW_ID } from "@/lib/path";
import { sfx, setSfxEnabled } from "@/lib/sfx";
import { configureAutoSpeak, speakAuto, stopSpeaking } from "@/lib/speech";
import { MAX_HEARTS, useApp, useHydrated, type MistakeRef } from "@/lib/store";
import { cn, plural, shuffle } from "@/lib/utils";
import { LoadingScreen } from "../AppShell";
import { GrammarCard, RegionalTipCard } from "../cards";
import { SpeakInline } from "../speech";
import { Button, ProgressBar, Sheet, UNIT_COLORS } from "../ui";
import { ChoiceView, FillView, GenderView, ListenView, MatchView, WordBankView } from "./exercises";
import {
  checkAnswer,
  correctAnswerText,
  germanAfterAnswer,
  germanOnShow,
  makeTiles,
  type AnswerValue,
  type Status,
} from "@/lib/exerciseLogic";

const REVIEW_SIZE = 8;

interface QueueItem {
  key: string;
  step: Step;
  ref?: MistakeRef;
  /** kafelki dla zadań wordbank (losowane raz na podejście) */
  tiles?: string[];
}

type Phase = "intro" | "play" | "complete" | "noHearts";

function makeItem(step: Step, key: string, ref?: MistakeRef): QueueItem {
  return { key, step, ref, tiles: step.type === "wordbank" ? makeTiles(step) : undefined };
}

function buildLesson(lesson: Lesson, region: Region): QueueItem[] {
  const resolved = resolveDeep(lesson, region);
  return resolved.steps.map((s, i) => makeItem(s, `${lesson.id}-${i}`, { lessonId: lesson.id, step: i }));
}

/** Powtórka „Napraw błędy”: najpierw zadania z błędami, potem losowe z ukończonych lekcji. */
function buildReview(mistakes: MistakeRef[], completed: Record<string, unknown>, region: Region): QueueItem[] {
  const refs: MistakeRef[] = shuffle(mistakes).slice(0, REVIEW_SIZE);
  if (refs.length < REVIEW_SIZE) {
    const pool = ALL_LESSONS.filter((l) => completed[l.id]);
    const source = pool.length ? pool : [ALL_LESSONS[0]];
    const candidates = shuffle(
      source.flatMap((l) =>
        l.steps.map((s, i) => ({ s, ref: { lessonId: l.id, step: i } })).filter(({ s }) => isExercise(s) && s.type !== "match"),
      ),
    );
    for (const c of candidates) {
      if (refs.length >= REVIEW_SIZE) break;
      if (!refs.some((r) => r.lessonId === c.ref.lessonId && r.step === c.ref.step)) refs.push(c.ref);
    }
  }
  return refs.flatMap((ref, i) => {
    const lesson = getLesson(ref.lessonId);
    const step = lesson?.steps[ref.step];
    if (!step || !isExercise(step)) return [];
    return [makeItem(resolveDeep(step, region), `rev-${i}`, ref)];
  });
}

export function LessonPlayer({ lessonId }: { lessonId: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return <LoadingScreen />;
  return <LessonPlayerInner lessonId={lessonId} />;
}

function LessonPlayerInner({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const isReview = lessonId === REVIEW_ID;
  const lesson = isReview ? undefined : getLesson(lessonId);
  const unit = isReview ? undefined : getUnitOfLesson(lessonId);

  const region = useApp((s) => s.region);
  const hearts = useApp((s) => s.hearts);
  const settings = useApp((s) => s.settings);
  const onboarded = useApp((s) => s.onboarded);
  const { loseHeart, addMistake, removeMistake, finishLesson, finishReview, tickHearts } = useApp.getState();

  // kolejka budowana raz na start lekcji
  const [queue, setQueue] = useState<QueueItem[]>(() => {
    const st = useApp.getState();
    if (isReview) return buildReview(st.mistakes, st.completed, st.region);
    return lesson ? buildLesson(lesson, st.region) : [];
  });
  const [total] = useState(() => queue.filter((q) => isExercise(q.step)).length);
  const resolvedGrammar = useMemo(() => (lesson?.grammar ? resolveDeep(lesson.grammar, region) : undefined), [lesson, region]);

  const [phase, setPhase] = useState<Phase>(() => {
    if (!isReview && useApp.getState().hearts <= 0) return "noHearts";
    return lesson?.grammar ? "intro" : "play";
  });
  const [pos, setPos] = useState(0);
  const [value, setValue] = useState<AnswerValue>(null);
  const [status, setStatus] = useState<Status>("answering");
  const [done, setDone] = useState(0);
  const [missed, setMissed] = useState<Set<string>>(() => new Set());
  const [showGrammar, setShowGrammar] = useState(false);
  const [regionTip, setRegionTip] = useState<string | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [result, setResult] = useState<{ xp: number; accuracy: number; seconds: number } | null>(null);

  const current = queue[pos];
  const step = current?.step;

  useEffect(() => {
    setSfxEnabled(settings.sounds);
    configureAutoSpeak({ enabled: settings.autoplay, slow: settings.slowAudio });
  }, [settings]);

  useEffect(() => {
    if (!onboarded) router.replace("/start");
  }, [onboarded, router]);

  useEffect(() => {
    tickHearts();
    return () => stopSpeaking();
  }, [tickHearts]);

  // automatyczne czytanie na start zadania
  useEffect(() => {
    if (phase !== "play" || !step || !isExercise(step)) return;
    const text = germanOnShow(step);
    if (text) {
      const t = setTimeout(() => speakAuto(text), 350);
      return () => clearTimeout(t);
    }
  }, [phase, current?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete = useCallback(() => {
    const firstTry = total - missed.size;
    const accuracy = total ? Math.max(0, firstTry) / total : 1;
    const xp = isReview ? 10 : 10 + Math.max(0, firstTry) + (missed.size === 0 ? 5 : 0);
    if (isReview) finishReview(xp);
    else finishLesson(lessonId, xp, accuracy);
    sfx.finish();
    setResult({ xp, accuracy, seconds: Math.round((Date.now() - startedAt) / 1000) });
    setPhase("complete");
  }, [total, missed, isReview, finishReview, finishLesson, lessonId, startedAt]);

  const advance = useCallback(() => {
    setValue(null);
    setStatus("answering");
    if (pos + 1 >= queue.length) complete();
    else setPos((p) => p + 1);
  }, [pos, queue.length, complete]);

  const markResult = useCallback(
    (ok: boolean) => {
      if (!current || !step || !isExercise(step)) return;
      if (ok) {
        sfx.correct();
        setStatus("correct");
        setDone((d) => d + 1);
        if (isReview && current.ref) removeMistake(current.ref);
      } else {
        sfx.wrong();
        setStatus("wrong");
        setMissed((m) => new Set(m).add(current.key.split("#")[0]));
        if (current.ref) addMistake(current.ref);
        if (!isReview) loseHeart();
        // zadanie wraca na koniec kolejki
        setQueue((q) => [...q, makeItem(step, `${current.key.split("#")[0]}#${q.length}`, current.ref)]);
      }
      const de = germanAfterAnswer(step);
      if (de && step.type !== "choice" && step.type !== "listen") setTimeout(() => speakAuto(de), 250);
    },
    [current, step, isReview, removeMistake, addMistake, loseHeart],
  );

  /** dopasowywanie par zawsze kończy się sukcesem; pomyłki obniżają tylko trafność */
  const onMatchDone = useCallback(
    (mistakes: number) => {
      if (mistakes > 0 && current) setMissed((m) => new Set(m).add(current.key.split("#")[0]));
      markResult(true);
    },
    [current, markResult],
  );

  const check = useCallback(() => {
    if (!step || !isExercise(step) || value === null) return;
    if (Array.isArray(value) && value.length === 0) return;
    markResult(checkAnswer(step, value, current?.tiles));
  }, [step, value, current, markResult]);

  const onContinue = useCallback(() => {
    if (status === "wrong" && !isReview && useApp.getState().hearts <= 0) {
      setPhase("noHearts");
      return;
    }
    advance();
  }, [status, isReview, advance]);

  // klawiatura: Enter = sprawdź / dalej, 1–3 = wybór opcji
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (showGrammar || regionTip || confirmQuit) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (step?.type === "regional") advance();
        else if (status === "answering") check();
        else onContinue();
      } else if (status === "answering" && /^[1-4]$/.test(e.key) && step && "options" in step) {
        // kolejność opcji jest losowa – skrót wybiera n-ty widoczny przycisk
        const btns = document.querySelectorAll<HTMLButtonElement>("[data-options] button");
        btns[Number(e.key) - 1]?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, status, step, check, onContinue, advance, showGrammar, regionTip, confirmQuit]);

  /* ----------------------------------------------------------------- brak lekcji */
  if (!isReview && !lesson) {
    return (
      <div className="mx-auto grid min-h-dvh max-w-xl place-items-center p-6 text-center">
        <div>
          <p className="text-2xl font-black">Nie ma takiej lekcji.</p>
          <Button className="mt-6" onClick={() => router.replace("/")}>
            Wróć na ścieżkę
          </Button>
        </div>
      </div>
    );
  }

  const unitColor = unit ? UNIT_COLORS[unit.color] : UNIT_COLORS.violet;
  const title = isReview ? "Napraw błędy" : lesson!.title;

  /* ----------------------------------------------------------------- ekran: brak serc */
  if (phase === "noHearts") {
    return (
      <FullScreen>
        <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 12 }}>
          <HeartCrack className="mx-auto size-28 text-bad" strokeWidth={2} />
        </motion.div>
        <h1 className="mt-4 text-3xl font-black">Skończyły się serca</h1>
        <p className="mt-2 text-lg font-semibold text-stone-600">
          Zrób krótką powtórkę „Napraw błędy” – odnowi wszystkie {MAX_HEARTS} serc. Serca odnawiają się też same: 1 co 30
          minut.
        </p>
        <div className="mt-8 w-full space-y-3">
          <Button variant="danger" className="w-full" onClick={() => router.replace(`/lekcja/${REVIEW_ID}`)}>
            <RotateCcw className="size-6" strokeWidth={3} /> Napraw błędy
          </Button>
          <Button variant="secondary" className="w-full" onClick={() => router.replace("/")}>
            Wróć na ścieżkę
          </Button>
        </div>
      </FullScreen>
    );
  }

  /* ----------------------------------------------------------------- ekran: koniec */
  if (phase === "complete" && result) {
    const newWords = isReview ? 0 : VOCABULARY.filter((v) => v.lesson === lessonId).length;
    const perfect = result.accuracy >= 1;
    return (
      <FullScreen>
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          className="btn-3d grid size-32 place-items-center rounded-full border-hivis-dark bg-hivis"
        >
          {isReview ? (
            <Heart className="size-16 fill-bad text-bad" strokeWidth={2} />
          ) : (
            <Trophy className="size-16 text-asphalt" strokeWidth={2.2} />
          )}
        </motion.div>
        <h1 className="mt-6 text-3xl font-black">
          {isReview ? "Serca odnowione!" : perfect ? "Bezbłędnie! Respekt!" : "Lekcja ukończona!"}
        </h1>
        <p className="mt-1 text-lg font-semibold text-stone-600">
          {isReview ? "Błędy poprawione. Wracaj do roboty!" : `${title} – zaliczone.`}
        </p>
        <div className="mt-8 grid w-full grid-cols-3 gap-3">
          <Stat icon={Zap} label="XP" value={`+${result.xp}`} color="text-hivis-dark" border="border-hivis" />
          <Stat
            icon={Target}
            label="Trafność"
            value={`${Math.round(result.accuracy * 100)}%`}
            color="text-ok-dark"
            border="border-ok"
          />
          <Stat
            icon={Clock}
            label="Czas"
            value={`${Math.floor(result.seconds / 60)}:${String(result.seconds % 60).padStart(2, "0")}`}
            color="text-der"
            border="border-der"
          />
        </div>
        {newWords > 0 && (
          <div className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-sky-50 p-4 text-left font-bold text-sky-900">
            <BookOpen className="size-6 shrink-0" strokeWidth={2.5} />
            {newWords} {plural(newWords, "nowe słówko trafiło", "nowe słówka trafiły", "nowych słówek trafiło")} do
            słowniczka.
          </div>
        )}
        <div className="mt-8 w-full">
          <Button className="w-full" onClick={() => router.replace("/")}>
            Dalej
          </Button>
        </div>
      </FullScreen>
    );
  }

  /* ----------------------------------------------------------------- ekran: ściąga przed lekcją */
  if (phase === "intro" && resolvedGrammar) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4">
        <div className="flex h-16 items-center">
          <button
            onClick={() => router.replace("/")}
            aria-label="Zamknij"
            className="grid size-11 place-items-center rounded-xl text-stone-500 hover:bg-stone-200"
          >
            <X className="size-7" strokeWidth={3} />
          </button>
          <div className={cn("ml-2 text-sm font-black uppercase tracking-wider", unitColor.text)}>
            {unit ? `Jednostka ${unit.number} · ` : ""}
            {title}
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 rounded-3xl border-2 border-violet-200 bg-white p-5"
        >
          <GrammarCard tip={resolvedGrammar} />
        </motion.div>
        <div className="sticky bottom-0 mt-4 bg-paper py-4 safe-bottom">
          <Button className="w-full" onClick={() => setPhase("play")}>
            Jasne, zaczynamy!
          </Button>
        </div>
      </div>
    );
  }

  /* ----------------------------------------------------------------- ekran: zadania */
  if (!step) return <LoadingScreen />;

  const isRegional = step.type === "regional";
  const ex: Exercise | null = isExercise(step) ? step : null;
  const canCheck = ex && ex.type !== "match" && value !== null && !(Array.isArray(value) && value.length === 0);
  const tipId = isRegional ? step.tip : null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {/* nagłówek */}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 bg-paper px-4">
        <button
          onClick={() => setConfirmQuit(true)}
          aria-label="Przerwij lekcję"
          className="grid size-11 shrink-0 place-items-center rounded-xl text-stone-500 hover:bg-stone-200"
        >
          <X className="size-7" strokeWidth={3} />
        </button>
        <ProgressBar value={total ? done / total : 0} />
        {resolvedGrammar && (
          <button
            onClick={() => setShowGrammar(true)}
            aria-label="Ściąga gramatyczna"
            className="grid size-11 shrink-0 place-items-center rounded-xl text-violet-600 hover:bg-violet-100"
          >
            <Lightbulb className="size-7" strokeWidth={2.5} />
          </button>
        )}
        <div className="flex shrink-0 items-center gap-1 text-xl font-black text-bad" aria-label={`Serca: ${hearts}`}>
          {isReview ? (
            <RotateCcw className="size-7 text-bad" strokeWidth={3} />
          ) : (
            <>
              <motion.span key={hearts} initial={{ scale: 1.6 }} animate={{ scale: 1 }}>
                <Heart className={cn("size-7", hearts > 0 ? "fill-bad" : "text-stone-400")} strokeWidth={2.5} />
              </motion.span>
              {hearts}
            </>
          )}
        </div>
      </header>

      {/* treść zadania */}
      <main className="flex-1 px-4 pb-56 pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -40, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {current.key.includes("#") && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-bad-soft px-3 py-1 text-sm font-black uppercase tracking-wide text-bad-dark">
                <RotateCcw className="size-4" strokeWidth={3} /> Poprzedni błąd
              </div>
            )}
            {ex?.regionTip && (
              <button
                onClick={() => setRegionTip(ex.regionTip!)}
                className="mb-3 ml-2 inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-hivis bg-amber-50 px-3 text-sm font-black uppercase tracking-wide text-amber-800"
              >
                <MapPin className="size-4" strokeWidth={3} /> Uwaga na region!
              </button>
            )}
            {ex && (
              <ExerciseView
                key={current.key}
                item={current}
                ex={ex}
                value={value}
                setValue={setValue}
                status={status}
                onMatchDone={onMatchDone}
              />
            )}
            {isRegional && (
              <div className="grid min-h-[50dvh] place-items-center text-center font-bold text-stone-400">
                <MapPin className="size-16 text-hivis" strokeWidth={2} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* stopka: sprawdź / informacja zwrotna */}
      {ex && ex.type !== "match" && status === "answering" && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-stone-200 bg-paper safe-bottom">
          <div className="mx-auto max-w-xl px-4 pt-4">
            <Button className="w-full" disabled={!canCheck} onClick={check} variant={canCheck ? "success" : "primary"}>
              Sprawdź
            </Button>
          </div>
        </footer>
      )}

      <AnimatePresence>
        {ex && status !== "answering" && (
          <FeedbackPanel key={current.key + status} ex={ex} status={status} onContinue={onContinue} onRegionTip={setRegionTip} />
        )}
      </AnimatePresence>

      {/* karta regionalna jako krok lekcji */}
      <Sheet
        open={isRegional && !confirmQuit}
        onClose={advance}
        title={<span className="sr-only">Uwaga na region</span>}
      >
        {tipId && REGIONAL_TIPS[tipId] && <RegionalTipCard tip={REGIONAL_TIPS[tipId]} region={region} />}
        <Button className="mt-5 w-full" onClick={advance}>
          Jasne, dalej!
        </Button>
      </Sheet>

      {/* karta regionalna otwierana z zadania */}
      <Sheet open={!!regionTip} onClose={() => setRegionTip(null)}>
        {regionTip && REGIONAL_TIPS[regionTip] && <RegionalTipCard tip={REGIONAL_TIPS[regionTip]} region={region} />}
        <Button variant="secondary" className="mt-5 w-full" onClick={() => setRegionTip(null)}>
          Zamknij
        </Button>
      </Sheet>

      <Sheet open={showGrammar} onClose={() => setShowGrammar(false)}>
        {resolvedGrammar && <GrammarCard tip={resolvedGrammar} />}
        <Button variant="secondary" className="mt-5 w-full" onClick={() => setShowGrammar(false)}>
          Wracam do zadań
        </Button>
      </Sheet>

      <Sheet open={confirmQuit} onClose={() => setConfirmQuit(false)}>
        <div className="text-center">
          <h2 className="text-2xl font-black">Przerwać lekcję?</h2>
          <p className="mt-2 text-lg font-semibold text-stone-600">Postęp tej lekcji przepadnie. Serca stracone w niej nie wrócą.</p>
        </div>
        <div className="mt-6 space-y-3">
          <Button className="w-full" onClick={() => setConfirmQuit(false)}>
            Uczę się dalej
          </Button>
          <Button variant="ghost" className="w-full text-bad" onClick={() => router.replace("/")}>
            Przerwij
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

function ExerciseView({
  item,
  ex,
  value,
  setValue,
  status,
  onMatchDone,
}: {
  item: QueueItem;
  ex: Exercise;
  value: AnswerValue;
  setValue: (v: AnswerValue) => void;
  status: Status;
  onMatchDone: (mistakes: number) => void;
}) {
  switch (ex.type) {
    case "choice":
      return <ChoiceView ex={ex} value={value as number | null} onChange={setValue} status={status} />;
    case "listen":
      return <ListenView ex={ex} value={value as number | null} onChange={setValue} status={status} />;
    case "fill":
      return <FillView ex={ex} value={value as number | null} onChange={setValue} status={status} />;
    case "gender":
      return <GenderView ex={ex} value={value as never} onChange={setValue} status={status} />;
    case "wordbank":
      return (
        <WordBankView ex={ex} value={value as number[] | null} onChange={setValue} status={status} tiles={item.tiles ?? []} />
      );
    case "match":
      return <MatchView ex={ex} onDone={onMatchDone} />;
  }
}

const PRAISE = ["Świetnie!", "Dobra robota!", "Super!", "Tak jest!", "Sehr gut!", "Genau!"];

function FeedbackPanel({
  ex,
  status,
  onContinue,
  onRegionTip,
}: {
  ex: Exercise;
  status: Status;
  onContinue: () => void;
  onRegionTip: (id: string) => void;
}) {
  const ok = status === "correct";
  const [praise] = useState(() => PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  const answer = correctAnswerText(ex);
  const de = germanAfterAnswer(ex);

  return (
    <motion.footer
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={cn("fixed inset-x-0 bottom-0 z-20 safe-bottom", ok ? "bg-ok-soft" : "bg-bad-soft")}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto max-w-xl px-4 pt-4">
        <div className="flex items-start gap-3">
          {ok ? (
            <CircleCheck className="size-9 shrink-0 fill-white text-ok" strokeWidth={2.5} />
          ) : (
            <CircleX className="size-9 shrink-0 fill-white text-bad" strokeWidth={2.5} />
          )}
          <div className="min-w-0 flex-1">
            <div className={cn("text-2xl font-black", ok ? "text-ok-dark" : "text-bad-dark")}>
              {ok ? praise : "Poprawna odpowiedź:"}
            </div>
            {!ok && answer && <div className="mt-0.5 text-lg font-extrabold text-bad-dark">{answer}</div>}
            {ok && de && ex.type !== "choice" && ex.type !== "listen" && (
              <div className="mt-0.5 text-lg font-bold text-ok-dark">{de}</div>
            )}
            {ex.explain && (
              <div className={cn("mt-1 font-semibold", ok ? "text-ok-dark/90" : "text-bad-dark/90")}>{ex.explain}</div>
            )}
            {ex.regionTip && (
              <button
                onClick={() => onRegionTip(ex.regionTip!)}
                className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-hivis bg-white px-3 text-sm font-black uppercase tracking-wide text-amber-800"
              >
                <MapPin className="size-4" strokeWidth={3} /> Jak mówią w regionach?
              </button>
            )}
          </div>
          {de && <SpeakInline text={de} className="bg-white/70" />}
        </div>
        <Button
          variant={ok ? "success" : "danger"}
          className="mt-4 w-full"
          onClick={onContinue}
        >
          Dalej
        </Button>
      </div>
    </motion.footer>
  );
}

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-10 text-center">
      {children}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  color,
  border,
}: {
  icon: typeof Zap;
  label: string;
  value: string;
  color: string;
  border: string;
}) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.25 }}
      className={cn("overflow-hidden rounded-2xl border-2 bg-white", border)}
    >
      <div className={cn("py-1 text-xs font-black uppercase tracking-wide text-white", border.replace("border-", "bg-"))}>
        {label}
      </div>
      <div className={cn("flex items-center justify-center gap-1 py-3 text-2xl font-black", color)}>
        <Icon className="size-6" strokeWidth={2.5} />
        {value}
      </div>
    </motion.div>
  );
}
