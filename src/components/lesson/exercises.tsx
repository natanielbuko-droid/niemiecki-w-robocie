import { motion } from "framer-motion";
import { Ear, Languages, Puzzle, Shuffle } from "lucide-react";
import { useState } from "react";
import type {
  ChoiceExercise,
  Exercise,
  FillExercise,
  Gender,
  GenderExercise,
  ListenExercise,
  MatchExercise,
  WordBankExercise,
} from "@/data/types";
import { speakAuto } from "@/lib/speech";
import { sfx } from "@/lib/sfx";
import { cn, normalizeSentence, shuffle, tokenize } from "@/lib/utils";
import { HintSentence } from "../HintSentence";
import { SpeakButtons } from "../speech";
import { GENDER_STYLES } from "../ui";

export type Status = "answering" | "correct" | "wrong";
/** wartość odpowiedzi: indeks opcji / rodzajnik / lista id kafelków */
export type AnswerValue = number | Gender | number[] | null;

/* ------------------------------------------------------------- logika sprawdzania */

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
      return ex.sentence ? ex.sentence.replace("___", ex.answer) : `${ex.answer} ${ex.word}`;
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

/* ------------------------------------------------------------- wspólne */

function Heading({ icon: Icon, children }: { icon: typeof Ear; children: React.ReactNode }) {
  return (
    <h2 className="flex items-start gap-2 text-2xl font-black leading-tight">
      <Icon className="mt-0.5 size-7 shrink-0 text-der" strokeWidth={2.5} />
      <span>{children}</span>
    </h2>
  );
}

interface ViewProps<E, V> {
  ex: E;
  value: V | null;
  onChange: (v: V) => void;
  status: Status;
}

function OptionList({
  options,
  answer,
  value,
  onChange,
  status,
}: {
  options: string[];
  answer: number;
  value: number | null;
  onChange: (i: number) => void;
  status: Status;
}) {
  const [order] = useState(() => shuffle(options.map((_, i) => i)));
  const locked = status !== "answering";
  return (
    <div className="grid gap-3" data-options>
      {order.map((i, pos) => {
        const selected = value === i;
        const showCorrect = locked && i === answer;
        const showWrong = locked && selected && i !== answer;
        return (
          <motion.button
            key={i}
            type="button"
            disabled={locked}
            whileTap={locked ? undefined : { scale: 0.98 }}
            onClick={() => {
              sfx.tap();
              onChange(i);
            }}
            className={cn(
              "btn-3d flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold",
              showCorrect
                ? "border-ok bg-ok-soft text-ok-dark"
                : showWrong
                  ? "border-bad bg-bad-soft text-bad-dark"
                  : selected
                    ? "border-der bg-der-soft text-der"
                    : "border-stone-300 bg-white hover:bg-stone-50",
            )}
          >
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-lg border-2 text-sm font-black",
                selected ? "border-current" : "border-stone-300 text-stone-400",
              )}
            >
              {pos + 1}
            </span>
            <span>{options[i]}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- typy zadań */

export function ChoiceView({ ex, value, onChange, status }: ViewProps<ChoiceExercise, number>) {
  return (
    <div className="space-y-6">
      <Heading icon={Languages}>{ex.prompt}</Heading>
      {ex.sentence && (
        <div className="flex items-start gap-3 rounded-3xl border-2 border-stone-200 bg-white p-4">
          <SpeakButtons text={ex.sentence} size="sm" />
          <HintSentence text={ex.sentence} className="flex-1 text-xl" />
        </div>
      )}
      <OptionList options={ex.options} answer={ex.answer} value={value} onChange={onChange} status={status} />
    </div>
  );
}

export function ListenView({ ex, value, onChange, status }: ViewProps<ListenExercise, number>) {
  return (
    <div className="space-y-6">
      <Heading icon={Ear}>Posłuchaj i wybierz znaczenie</Heading>
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-stone-200 bg-white p-5">
        <SpeakButtons text={ex.audio} />
        <p className={cn("text-center text-lg font-extrabold", status === "answering" ? "text-stone-300" : "text-asphalt")}>
          {status === "answering" ? "🔊 Słuchaj uważnie (żółw = wolniej)" : ex.audio}
        </p>
      </div>
      <OptionList options={ex.options} answer={ex.answer} value={value} onChange={onChange} status={status} />
    </div>
  );
}

export function FillView({ ex, value, onChange, status }: ViewProps<FillExercise, number>) {
  const [order] = useState(() => shuffle(ex.options.map((_, i) => i)));
  const locked = status !== "answering";
  const chosen = value !== null ? ex.options[value] : null;
  return (
    <div className="space-y-6">
      <Heading icon={Puzzle}>Uzupełnij lukę</Heading>
      <div className="space-y-2 rounded-3xl border-2 border-stone-200 bg-white p-5">
        <HintSentence
          text={ex.sentence}
          gap={
            chosen ? (
              <motion.span
                key={chosen}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={cn(
                  status === "correct" ? "text-ok-dark" : status === "wrong" ? "text-bad-dark line-through" : "text-der",
                )}
              >
                {chosen}
              </motion.span>
            ) : undefined
          }
        />
        <p className="text-lg font-semibold text-stone-500">{ex.pl}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3" data-options>
        {order.map((i) => (
          <motion.button
            key={i}
            type="button"
            disabled={locked}
            whileTap={locked ? undefined : { scale: 0.95 }}
            onClick={() => {
              sfx.tap();
              onChange(i);
            }}
            className={cn(
              "btn-3d min-h-14 min-w-24 rounded-2xl border-2 px-5 text-xl font-extrabold",
              locked && i === ex.answer
                ? "border-ok bg-ok-soft text-ok-dark"
                : value === i
                  ? "border-der bg-der-soft text-der"
                  : "border-stone-300 bg-white hover:bg-stone-50",
            )}
          >
            {ex.options[i]}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export function GenderView({ ex, value, onChange, status }: ViewProps<GenderExercise, Gender>) {
  const locked = status !== "answering";
  const genders: Gender[] = ["der", "die", "das"];
  return (
    <div className="space-y-6">
      <Heading icon={Puzzle}>Wybierz rodzajnik</Heading>
      <div className="flex flex-col items-center gap-2 rounded-3xl border-2 border-stone-200 bg-white p-6 text-center">
        {ex.sentence ? (
          <HintSentence
            text={ex.sentence}
            gap={value ? <span className={cn("font-black", GENDER_STYLES[value].text)}>{value}</span> : undefined}
          />
        ) : (
          <div className="text-4xl font-black">
            {value && <span className={cn("mr-2", GENDER_STYLES[value].text)}>{value}</span>}
            {ex.word}
          </div>
        )}
        <div className="text-lg font-semibold text-stone-500">
          {ex.sentence ? `${ex.word} – ${ex.pl}` : ex.pl}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3" data-options>
        {genders.map((g) => {
          const st = GENDER_STYLES[g];
          const selected = value === g;
          const dim = locked && g !== ex.answer;
          return (
            <motion.button
              key={g}
              type="button"
              disabled={locked}
              whileTap={locked ? undefined : { scale: 0.94 }}
              onClick={() => {
                sfx.tap();
                onChange(g);
              }}
              className={cn(
                "btn-3d flex min-h-24 flex-col items-center justify-center rounded-3xl border-2 text-3xl font-black",
                selected ? cn(st.bg, st.border, "text-white") : cn("bg-white", st.border, st.text),
                dim && !selected && "opacity-40",
                locked && g === ex.answer && "ring-4 ring-ok",
              )}
            >
              {g}
              <span className={cn("text-xs font-extrabold uppercase", selected ? "text-white/80" : "text-stone-400")}>
                {st.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function WordBankView({
  ex,
  value,
  onChange,
  status,
  tiles,
}: ViewProps<WordBankExercise, number[]> & { tiles: string[] }) {
  const chosen = value ?? [];
  const locked = status !== "answering";

  const toggle = (id: number) => {
    if (locked) return;
    sfx.tap();
    if (chosen.includes(id)) onChange(chosen.filter((x) => x !== id));
    else {
      onChange([...chosen, id]);
      speakAuto(tiles[id]);
    }
  };

  return (
    <div className="space-y-6">
      <Heading icon={Shuffle}>Ułóż zdanie po niemiecku</Heading>
      <div className="relative rounded-3xl border-2 border-stone-200 bg-white p-4 text-xl font-extrabold">
        „{ex.pl}”
      </div>

      <div
        className={cn(
          "flex min-h-32 flex-wrap content-start gap-2 rounded-2xl border-b-2 border-t-2 border-dashed py-3",
          status === "correct" ? "border-ok" : status === "wrong" ? "border-bad" : "border-stone-300",
        )}
        aria-label="Twoja odpowiedź"
      >
        {chosen.map((id) => (
          <motion.button
            layout
            layoutId={`tile-${id}`}
            key={id}
            type="button"
            onClick={() => toggle(id)}
            className="btn-3d min-h-12 rounded-xl border-2 border-stone-300 bg-white px-3 text-xl font-bold"
          >
            {tiles[id]}
          </motion.button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2" aria-label="Kafelki">
        {tiles.map((t, id) =>
          chosen.includes(id) ? (
            <span
              key={id}
              className="min-h-12 rounded-xl bg-stone-200 px-3 text-xl font-bold text-transparent"
              aria-hidden
            >
              {t}
            </span>
          ) : (
            <motion.button
              layout
              layoutId={`tile-${id}`}
              key={id}
              type="button"
              disabled={locked}
              onClick={() => toggle(id)}
              className="btn-3d min-h-12 rounded-xl border-2 border-stone-300 bg-white px-3 text-xl font-bold hover:bg-stone-50"
            >
              {t}
            </motion.button>
          ),
        )}
      </div>
    </div>
  );
}

/** Kafelki do zadania wordbank: słowa odpowiedzi + dystraktory, potasowane. */
export function makeTiles(ex: WordBankExercise): string[] {
  return shuffle([...tokenize(ex.answer), ...ex.distractors]);
}

export function MatchView({ ex, onDone }: { ex: MatchExercise; onDone: (mistakes: number) => void }) {
  const [left] = useState(() => shuffle(ex.pairs.map((_, i) => i)));
  const [right] = useState(() => shuffle(ex.pairs.map((_, i) => i)));
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const attempt = (l: number, r: number) => {
    if (l === r) {
      sfx.correct();
      const next = [...matched, l];
      setMatched(next);
      setSelL(null);
      setSelR(null);
      if (next.length === ex.pairs.length) setTimeout(() => onDone(mistakes), 350);
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setWrong([l, r]);
      setTimeout(() => {
        setWrong(null);
        setSelL(null);
        setSelR(null);
      }, 550);
    }
  };

  const pickL = (i: number) => {
    if (matched.includes(i) || wrong) return;
    speakAuto(ex.pairs[i][0]);
    setSelL(i);
    if (selR !== null) attempt(i, selR);
  };
  const pickR = (i: number) => {
    if (matched.includes(i) || wrong) return;
    sfx.tap();
    setSelR(i);
    if (selL !== null) attempt(selL, i);
  };

  const cls = (side: "l" | "r", i: number) => {
    const isMatched = matched.includes(i);
    const isSel = side === "l" ? selL === i : selR === i;
    const isWrong = wrong && (side === "l" ? wrong[0] === i : wrong[1] === i);
    return cn(
      "btn-3d flex min-h-16 w-full items-center justify-center rounded-2xl border-2 px-2 py-2 text-center text-base font-extrabold leading-tight sm:text-lg",
      isMatched
        ? "border-stone-200 bg-stone-100 text-stone-300"
        : isWrong
          ? "border-bad bg-bad-soft text-bad-dark"
          : isSel
            ? "border-der bg-der-soft text-der"
            : "border-stone-300 bg-white hover:bg-stone-50",
    );
  };

  return (
    <div className="space-y-6">
      <Heading icon={Puzzle}>Dopasuj pary</Heading>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {left.map((i) => (
            <motion.button
              key={i}
              type="button"
              disabled={matched.includes(i)}
              animate={wrong?.[0] === i ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              onClick={() => pickL(i)}
              className={cls("l", i)}
            >
              {ex.pairs[i][0]}
            </motion.button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((i) => (
            <motion.button
              key={i}
              type="button"
              disabled={matched.includes(i)}
              animate={wrong?.[1] === i ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              onClick={() => pickR(i)}
              className={cls("r", i)}
            >
              {ex.pairs[i][1]}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
