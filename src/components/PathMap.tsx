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

/* geometria drogi (px) – lekcje na przemian po lewej i prawej stronie */
const ROAD_W = 320;
const ROW_H = 128;
const LEFT_X = 72;
const RIGHT_X = ROAD_W - LEFT_X;
const nodeX = (i: number) => (i % 2 === 0 ? LEFT_X : RIGHT_X);
const nodeY = (i: number) => ROW_H * i + ROW_H / 2;

/** Odcinek drogi dochodzący do lekcji `i` (i = liczba lekcji → wyjazd do następnej jednostki). */
function roadSegment(i: number, count: number): string {
  const x1 = nodeX(Math.max(0, i - 1));
  const y1 = i === 0 ? 0 : nodeY(i - 1);
  const x2 = nodeX(Math.min(count - 1, i));
  const y2 = i === count ? ROW_H * count : nodeY(i);
  const mid = (y1 + y2) / 2;
  return `M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`;
}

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
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-surface px-3 py-1.5 text-sm font-extrabold text-soft"
        >
          <MapPin className="size-4" strokeWidth={3} /> {VARIANT_FLAGS[flagRegion]} {REGIONS[region].label}
        </Link>
        <span className="inline-flex items-center rounded-full border-2 border-line bg-surface px-3 py-1.5 text-sm font-extrabold text-soft">
          {TRACK_LABEL[track]}
        </span>
      </div>

      {(mistakes > 0 || hearts < MAX_HEARTS) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-3 rounded-2xl bg-bad-soft p-4 lg:hidden"
        >
          <HeartCrack className="size-10 shrink-0 text-bad-ink" strokeWidth={2.5} />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-black">Napraw błędy</div>
            <div className="text-sm font-semibold text-soft">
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
        const count = unit.lessons.length;
        const doneCount = unit.lessons.filter((l) => completed[l.id]).length;
        return (
          <section key={unit.id} className={ui === 0 ? "mt-4" : ""} aria-labelledby={`unit-${unit.id}`}>
            {/* tablica drogowa z wewnętrzną ramką */}
            <div className={cn("rounded-2xl p-1.5", c.bg, c.on)}>
              <div className="rounded-xl border-2 border-current p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 id={`unit-${unit.id}`} className="text-2xl font-black leading-tight">
                    {ui + 1}. {unit.title}
                  </h2>
                  <span className="shrink-0 text-2xl font-black tabular-nums" aria-label={`Ukończone: ${doneCount} z ${count}`}>
                    {doneCount}/{count}
                  </span>
                </div>
                <p className="mt-1 font-bold">{unit.subtitle}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button
                    onClick={() => setCheatUnit(unit)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-current px-3 font-extrabold hover:bg-black/10"
                  >
                    <BookOpen className="size-5" strokeWidth={2.5} /> Ściąga z gramatyki
                  </button>
                  {extra && <span className="font-extrabold">Dodatkowa branża</span>}
                </div>
              </div>
            </div>

            <div className="relative mx-auto" style={{ width: ROAD_W, height: ROW_H * count }}>
              <svg className="absolute inset-0" width={ROAD_W} height={ROW_H * count} fill="none" aria-hidden>
                {Array.from({ length: count + 1 }, (_, i) => (
                  <path key={i} d={roadSegment(i, count)} className="stroke-road" strokeWidth={34} />
                ))}
                {Array.from({ length: count + 1 }, (_, i) => {
                  const driven = i === 0 ? doneCount > 0 || next?.id === unit.lessons[0].id : !!completed[unit.lessons[i - 1].id];
                  return (
                    <path
                      key={i}
                      d={roadSegment(i, count)}
                      className={driven ? "stroke-hivis" : "stroke-road-line"}
                      strokeWidth={4}
                      strokeDasharray="14 12"
                    />
                  );
                })}
              </svg>
              <ol>
                {unit.lessons.map((lesson, li) => (
                  <li key={lesson.id} className="absolute inset-x-0" style={{ top: ROW_H * li, height: ROW_H }}>
                    <PathNode
                      lesson={lesson}
                      unit={unit}
                      state={states[lesson.id]}
                      isNext={next?.id === lesson.id}
                      best={completed[lesson.id]?.best}
                      right={li % 2 === 1}
                      onClick={() => setSelected({ lesson, unit })}
                    />
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}

      <div
        className={cn(
          "mb-6 flex flex-col items-center gap-2 rounded-2xl p-6 text-center",
          next ? "bg-surface text-soft" : "bg-warn-soft text-ink",
        )}
      >
        <Trophy className={cn("size-12", next ? "text-faint" : "fill-hivis text-warn-ink")} strokeWidth={2} />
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
        title={<div className="text-sm font-black text-note-ink">Ściąga – {cheatUnit?.title}</div>}
      >
        <div className="space-y-8">
          {cheatUnit?.lessons
            .filter((l) => l.grammar)
            .map((l) => (
              <div key={l.id}>
                <div className="mb-1 text-sm font-black text-faint">{l.title}</div>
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
  right,
  onClick,
}: {
  lesson: Lesson;
  unit: Unit;
  state: NodeState;
  isNext: boolean;
  best?: number;
  /** węzeł po prawej stronie drogi, podpis po lewej */
  right: boolean;
  onClick: () => void;
}) {
  const c = UNIT_COLORS[unit.color];
  const perfect = state === "done" && best !== undefined && best >= 1;
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn("group absolute inset-0 flex items-center gap-4 text-left", right && "flex-row-reverse text-right")}
      style={right ? { paddingRight: LEFT_X - 40 } : { paddingLeft: LEFT_X - 40 }}
    >
      <span
        className={cn(
          "relative grid size-20 shrink-0 place-items-center rounded-full border-b-[6px] ring-8 ring-paper group-hover:brightness-110",
          state === "locked" ? "border-line-strong bg-track text-muted" : cn(c.bg, c.border, c.on),
        )}
      >
        {isNext && <span className="pulse-ring absolute inset-0 rounded-full" />}
        {state === "locked" ? (
          <Lock className="size-7" strokeWidth={2.5} />
        ) : state === "done" ? (
          <Check className="size-10" strokeWidth={3.5} />
        ) : (
          <LessonIcon name={lesson.icon} className="size-9" />
        )}
        {perfect && (
          <Star className="absolute -right-1 -top-1 size-7 fill-hivis text-asphalt" strokeWidth={2} aria-label="bezbłędnie" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-lg font-black leading-tight", state === "locked" ? "text-muted" : "text-ink")}>
          {lesson.title}
        </span>
        {isNext ? (
          <span className="mt-1.5 inline-block rounded-lg bg-hivis px-3 py-1 font-black text-asphalt">Zacznij</span>
        ) : (
          <span className="block text-sm font-bold text-muted">
            {state === "locked" ? "Zablokowana" : state === "done" ? `Wynik ${Math.round((best ?? 0) * 100)}%` : "Dostępna"}
          </span>
        )}
      </span>
    </motion.button>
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
          <div className={cn("font-extrabold", UNIT_COLORS[unit.color].text)}>
            {unit.title}
          </div>
          <div className="mt-1 text-2xl font-black leading-tight">{lesson.title}</div>
        </div>
      }
    >
      <p className="text-lg font-semibold text-soft">{lesson.subtitle}</p>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold text-soft">
        <li className="rounded-full bg-surface-2 px-3 py-1">
          {exercises} {plural(exercises, "zadanie", "zadania", "zadań")}
        </li>
        {regional > 0 && (
          <li className="rounded-full bg-warn-soft px-3 py-1 text-warn-ink">
            {regional} {plural(regional, "karta regionalna", "karty regionalne", "kart regionalnych")}
          </li>
        )}
        {lesson.grammar && <li className="rounded-full bg-note-soft px-3 py-1 text-note-ink">ściąga gramatyczna</li>}
        {best !== undefined && (
          <li className="rounded-full bg-ok-soft px-3 py-1 text-ok-ink">najlepszy wynik: {Math.round(best * 100)}%</li>
        )}
      </ul>

      <div className="mt-5">
        {state === "locked" ? (
          <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4 font-bold text-soft">
            <Lock className="size-6 shrink-0" strokeWidth={2.5} />
            Ukończ poprzednie lekcje, żeby odblokować. (Możesz też odblokować wszystko w Profilu.)
          </div>
        ) : hearts <= 0 ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-bad-soft p-4 font-bold text-bad-ink">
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
