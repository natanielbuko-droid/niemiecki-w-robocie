"use client";

import { motion } from "framer-motion";
import { BookOpen, Check, HeartCrack, Lock, MapPin, RotateCcw, Star, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { REGIONS, VARIANT_FLAGS } from "@/data/regions";
import type { Lesson, Unit } from "@/data/types";
import { lessonStates, nextLesson, orderedUnits, type NodeState } from "@/lib/path";
import { MAX_HEARTS, useApp } from "@/lib/store";
import { cn, plural } from "@/lib/utils";
import { GrammarCard } from "./cards";
import { Button, LessonIcon, Sheet, UNIT_COLORS } from "./ui";

const OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56];

const TRACK_LABEL = { transport: "Kierowca / Transport", bau: "Budowlanka", mix: "Obie branże" } as const;

export function PathMap() {
  const track = useApp((s) => s.track);
  const region = useApp((s) => s.region);
  const completed = useApp((s) => s.completed);
  const unlockAll = useApp((s) => s.settings.unlockAll);
  const mistakes = useApp((s) => s.mistakes.length);
  const hearts = useApp((s) => s.hearts);

  const units = useMemo(() => orderedUnits(track), [track]);
  const states = useMemo(() => lessonStates(track, completed, unlockAll), [track, completed, unlockAll]);
  const next = useMemo(() => nextLesson(track, completed), [track, completed]);

  const [selected, setSelected] = useState<{ lesson: Lesson; unit: Unit } | null>(null);
  const [cheatUnit, setCheatUnit] = useState<Unit | null>(null);

  const flagRegion = region === "alle" ? "std" : region;

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-stone-200 bg-white px-3 py-1.5 text-sm font-extrabold text-stone-600"
        >
          <MapPin className="size-4" strokeWidth={3} /> {VARIANT_FLAGS[flagRegion]} {REGIONS[region].label}
        </Link>
        <span className="inline-flex items-center rounded-full border-2 border-stone-200 bg-white px-3 py-1.5 text-sm font-extrabold text-stone-600">
          {TRACK_LABEL[track]}
        </span>
      </div>

      {(mistakes > 0 || hearts < MAX_HEARTS) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-3 rounded-3xl border-2 border-bad/30 bg-bad-soft p-4"
        >
          <HeartCrack className="size-10 shrink-0 text-bad" strokeWidth={2.5} />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-black">Napraw błędy</div>
            <div className="text-sm font-semibold text-stone-600">
              {mistakes > 0 ? `${mistakes} ${plural(mistakes, "zadanie", "zadania", "zadań")} do poprawy. ` : ""}Powtórka odnawia wszystkie serca.
            </div>
          </div>
          <Link
            href="/lekcja/powtorka"
            className="btn-3d grid size-14 shrink-0 place-items-center rounded-2xl border-bad-dark bg-bad text-white"
            aria-label="Zacznij powtórkę"
          >
            <RotateCcw className="size-7" strokeWidth={3} />
          </Link>
        </motion.div>
      )}

      {units.map(({ unit, extra }, ui) => {
        const c = UNIT_COLORS[unit.color];
        return (
          <section key={unit.id} className="mt-6">
            <div className={cn("btn-3d relative overflow-hidden rounded-3xl p-5 text-white", c.bg, c.border)}>
              <div className="text-sm font-black uppercase tracking-widest opacity-90">
                Jednostka {ui + 1}
                {extra && <span className="ml-2 rounded-full bg-white/25 px-2 py-0.5">Dodatkowa branża</span>}
              </div>
              <h2 className="mt-1 text-2xl font-black leading-tight">{unit.title}</h2>
              <p className="mt-1 font-semibold opacity-95">{unit.subtitle}</p>
              <button
                onClick={() => setCheatUnit(unit)}
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-white/60 bg-white/15 px-3 font-black hover:bg-white/25"
              >
                <BookOpen className="size-5" strokeWidth={2.5} /> Ściąga z gramatyki
              </button>
            </div>

            <ol className="relative mt-12 flex flex-col items-center gap-12">
              {unit.lessons.map((lesson, li) => (
                <li key={lesson.id} style={{ transform: `translateX(${OFFSETS[li % OFFSETS.length]}px)` }}>
                  <PathNode
                    lesson={lesson}
                    unit={unit}
                    state={states[lesson.id]}
                    isNext={next?.id === lesson.id}
                    best={completed[lesson.id]?.best}
                    onClick={() => setSelected({ lesson, unit })}
                  />
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      <div
        className={cn(
          "mt-10 flex flex-col items-center gap-2 rounded-3xl border-2 p-6 text-center",
          next ? "border-dashed border-stone-300 text-stone-500" : "border-hivis bg-amber-50 text-asphalt",
        )}
      >
        <Trophy className={cn("size-12", next ? "text-stone-300" : "fill-hivis text-hivis-dark")} strokeWidth={2} />
        <div className="text-lg font-black">{next ? "Meta kursu A1–A2" : "Kurs ukończony – Respekt!"}</div>
        <div className="font-semibold">
          {next
            ? "Ukończ wszystkie jednostki, żeby zdobyć puchar."
            : "Powtarzaj lekcje i „Napraw błędy”, żeby słówka zostały w głowie."}
        </div>
      </div>

      <LessonSheet
        selected={selected}
        state={selected ? states[selected.lesson.id] : "locked"}
        best={selected ? completed[selected.lesson.id]?.best : undefined}
        onClose={() => setSelected(null)}
      />

      <Sheet
        open={!!cheatUnit}
        onClose={() => setCheatUnit(null)}
        title={<div className="text-sm font-black uppercase tracking-wider text-violet-700">Ściąga – {cheatUnit?.title}</div>}
      >
        <div className="space-y-8">
          {cheatUnit?.lessons
            .filter((l) => l.grammar)
            .map((l) => (
              <div key={l.id}>
                <div className="mb-1 text-sm font-black uppercase tracking-wide text-stone-400">{l.title}</div>
                <GrammarCard tip={l.grammar!} compact />
              </div>
            ))}
        </div>
      </Sheet>
    </div>
  );
}

function PathNode({
  lesson,
  unit,
  state,
  isNext,
  best,
  onClick,
}: {
  lesson: Lesson;
  unit: Unit;
  state: NodeState;
  isNext: boolean;
  best?: number;
  onClick: () => void;
}) {
  const c = UNIT_COLORS[unit.color];
  return (
    <div className="relative flex flex-col items-center">
      {isNext && (
        <motion.div
          className="absolute -top-11 z-10 whitespace-nowrap rounded-xl border-2 border-stone-200 bg-white px-3 py-1 text-sm font-black uppercase tracking-wide text-asphalt shadow"
          animate={{ y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          Start
          <span className="absolute left-1/2 top-full -translate-x-1/2 border-8 border-transparent border-t-white" />
        </motion.div>
      )}
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={onClick}
        aria-label={`${lesson.title}${state === "locked" ? " (zablokowana)" : state === "done" ? " (ukończona)" : ""}`}
        className={cn(
          "btn-3d relative grid size-20 place-items-center rounded-full border-b-[6px]",
          state === "locked" ? "border-stone-400 bg-stone-300 text-stone-500" : cn(c.bg, c.border, "text-white"),
          isNext && "pulse-ring",
        )}
      >
        {state === "locked" ? (
          <Lock className="size-8" strokeWidth={2.5} />
        ) : state === "done" ? (
          <Check className="size-10" strokeWidth={3.5} />
        ) : (
          <LessonIcon name={lesson.icon} className="size-9" />
        )}
        {state === "done" && best !== undefined && best >= 1 && (
          <Star className="absolute -right-1 -top-1 size-7 fill-hivis text-hivis-dark" strokeWidth={2} />
        )}
      </motion.button>
      <div className="mt-2 max-w-40 text-center text-sm font-extrabold leading-tight text-stone-600">{lesson.title}</div>
    </div>
  );
}

function LessonSheet({
  selected,
  state,
  best,
  onClose,
}: {
  selected: { lesson: Lesson; unit: Unit } | null;
  state: NodeState;
  best?: number;
  onClose: () => void;
}) {
  const router = useRouter();
  const hearts = useApp((s) => s.hearts);
  if (!selected) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const { lesson, unit } = selected;
  const exercises = lesson.steps.filter((s) => s.type !== "regional").length;
  const regional = lesson.steps.length - exercises;

  return (
    <Sheet
      open
      onClose={onClose}
      title={
        <div>
          <div className={cn("text-sm font-black uppercase tracking-wider", UNIT_COLORS[unit.color].text)}>
            Jednostka {unit.number} · {unit.title}
          </div>
          <div className="mt-1 text-2xl font-black leading-tight">{lesson.title}</div>
        </div>
      }
    >
      <p className="text-lg font-semibold text-stone-600">{lesson.subtitle}</p>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold text-stone-600">
        <li className="rounded-full bg-stone-100 px-3 py-1">
          {exercises} {plural(exercises, "zadanie", "zadania", "zadań")}
        </li>
        {regional > 0 && (
          <li className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
            {regional} {plural(regional, "karta regionalna", "karty regionalne", "kart regionalnych")}
          </li>
        )}
        {lesson.grammar && <li className="rounded-full bg-violet-100 px-3 py-1 text-violet-800">ściąga gramatyczna</li>}
        {best !== undefined && (
          <li className="rounded-full bg-ok-soft px-3 py-1 text-ok-dark">najlepszy wynik: {Math.round(best * 100)}%</li>
        )}
      </ul>

      <div className="mt-5">
        {state === "locked" ? (
          <div className="flex items-center gap-3 rounded-2xl bg-stone-100 p-4 font-bold text-stone-600">
            <Lock className="size-6 shrink-0" strokeWidth={2.5} />
            Ukończ poprzednie lekcje, żeby odblokować. (Możesz też odblokować wszystko w Profilu.)
          </div>
        ) : hearts <= 0 ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-bad-soft p-4 font-bold text-bad-dark">
              Nie masz serc. Zrób krótką powtórkę „Napraw błędy”, żeby je odnowić.
            </div>
            <Button variant="danger" className="w-full" onClick={() => router.push("/lekcja/powtorka")}>
              <RotateCcw className="size-6" strokeWidth={3} /> Napraw błędy
            </Button>
          </div>
        ) : (
          <Button className="w-full" onClick={() => router.push(`/lekcja/${lesson.id}`)}>
            {state === "done" ? "Powtórz lekcję" : "Zacznij lekcję"}
          </Button>
        )}
      </div>
    </Sheet>
  );
}
