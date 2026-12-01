"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronRight, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { REGIONAL_TIPS, REGIONS, VARIANT_FLAGS, VARIANT_LABELS, variantMatchesRegion } from "@/data/regions";
import type { Region, RegionalTip, Sector, VocabEntry } from "@/data/types";
import { VOCABULARY } from "@/data/vocabulary";
import { useApp } from "@/lib/store";
import { vocabSpeakText } from "@/lib/spoken";
import { cn, plural } from "@/lib/utils";
import { RegionalTipCard } from "./cards";
import { SpeakInline } from "./speech";
import { ArticleBadge, GENDER_STYLES, GenderedWord, Sheet } from "./ui";

const SECTORS: { id: Sector | "all"; label: string }[] = [
  { id: "all", label: "Wszystkie" },
  { id: "transport", label: "🚛 Transport" },
  { id: "bau", label: "🏗️ Budowa" },
  { id: "allgemein", label: "💬 Ogólne" },
];

const SECTOR_TITLE: Record<Sector, string> = {
  transport: "Transport, rampa i trasa",
  bau: "Plac budowy",
  allgemein: "Codzienne i ogólne",
};

export function Dictionary() {
  const completed = useApp((s) => s.completed);
  const region = useApp((s) => s.region);
  const track = useApp((s) => s.track);

  const [tab, setTab] = useState<"words" | "regions">("words");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<Sector | "all">("all");
  const [onlyLearned, setOnlyLearned] = useState(true);
  const [openTip, setOpenTip] = useState<RegionalTip | null>(null);

  const learnedCount = useMemo(() => VOCABULARY.filter((v) => completed[v.lesson]).length, [completed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCABULARY.filter((v) => {
      if (onlyLearned && !completed[v.lesson]) return false;
      if (sector !== "all" && v.sector !== sector) return false;
      if (!q) return true;
      const hay = [v.de, v.pl, v.plural ?? "", ...(v.variants?.map((x) => x.word) ?? [])].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [query, sector, onlyLearned, completed]);

  const sectorOrder: Sector[] =
    track === "bau" ? ["bau", "allgemein", "transport"] : ["transport", "allgemein", "bau"];
  const grouped = sectorOrder
    .map((s) => ({ sector: s, items: filtered.filter((v) => v.sector === s) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="pt-4">
      <h1 className="text-3xl font-black">Słowniczek branżowy</h1>
      <p className="mt-1 font-semibold text-stone-600">
        Poznane słówka: <strong className="text-asphalt">{learnedCount}</strong> / {VOCABULARY.length}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-stone-200 p-1" role="tablist">
        {(
          [
            ["words", "Słówka", BookOpen],
            ["regions", "Regionalizmy", MapPin],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-black",
              tab === id ? "bg-white text-asphalt shadow" : "text-stone-500",
            )}
          >
            <Icon className="size-5" strokeWidth={2.5} /> {label}
          </button>
        ))}
      </div>

      {tab === "words" ? (
        <>
          <label className="relative mt-4 block">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-stone-400" strokeWidth={2.5} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj po niemiecku lub po polsku…"
              className="min-h-14 w-full rounded-2xl border-2 border-stone-300 bg-white pl-12 pr-4 text-lg font-bold outline-none placeholder:text-stone-400 focus:border-der"
            />
          </label>

          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
            {SECTORS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSector(s.id)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-black",
                  sector === s.id ? "border-der bg-der-soft text-der" : "border-stone-300 bg-white text-stone-600",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold text-stone-600">
              <input
                type="checkbox"
                checked={onlyLearned}
                onChange={(e) => setOnlyLearned(e.target.checked)}
                className="size-5 accent-der"
              />
              Tylko poznane
            </label>
            <div className="flex gap-1.5 text-xs font-black" aria-label="Legenda kolorów rodzajników">
              {(["der", "die", "das"] as const).map((g) => (
                <span key={g} className={cn("rounded-md px-2 py-1", GENDER_STYLES[g].soft, GENDER_STYLES[g].text)}>
                  {g} = {GENDER_STYLES[g].label}
                </span>
              ))}
            </div>
          </div>

          {grouped.length === 0 ? (
            <div className="mt-8 rounded-3xl border-2 border-dashed border-stone-300 p-8 text-center">
              <BookOpen className="mx-auto size-12 text-stone-300" strokeWidth={2} />
              <p className="mt-3 text-lg font-bold text-stone-500">
                {onlyLearned && learnedCount === 0
                  ? "Ukończ pierwszą lekcję – słówka pojawią się tutaj."
                  : "Nic nie znaleziono."}
              </p>
              {onlyLearned && learnedCount === 0 ? (
                <Link
                  href="/"
                  className="btn-3d mt-4 inline-flex min-h-12 items-center rounded-2xl border-hivis-dark bg-hivis px-5 font-black"
                >
                  Do lekcji
                </Link>
              ) : (
                onlyLearned && (
                  <button onClick={() => setOnlyLearned(false)} className="mt-3 font-black text-der underline">
                    Szukaj we wszystkich słówkach
                  </button>
                )
              )}
            </div>
          ) : (
            grouped.map((g) => (
              <section key={g.sector} className="mt-6">
                <h2 className="mb-2 text-sm font-black uppercase tracking-wider text-stone-500">
                  {SECTOR_TITLE[g.sector]} · {g.items.length}
                </h2>
                <ul className="space-y-2">
                  {g.items.map((v) => (
                    <WordRow key={`${v.lesson}-${v.de}`} v={v} region={region} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="font-semibold text-stone-600">
            To samo słowo, różne landy. Twój region:{" "}
            <strong className="text-asphalt">{REGIONS[region].label}</strong> (zmienisz w Profilu).
          </p>
          {Object.values(REGIONAL_TIPS).map((tip) => {
            const mine = tip.variants.find((v) => variantMatchesRegion(v.region, region));
            return (
              <motion.button
                key={tip.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOpenTip(tip)}
                className="btn-3d flex w-full items-center gap-3 rounded-2xl border-2 border-stone-300 bg-white p-4 text-left"
              >
                <MapPin className="size-6 shrink-0 text-hivis-dark" strokeWidth={2.5} />
                <div className="min-w-0 flex-1">
                  <div className="text-lg font-black leading-tight">{tip.title}</div>
                  {mine && (
                    <div className="mt-0.5 font-bold text-amber-800">
                      U Ciebie: <GenderedWord text={mine.word} />
                    </div>
                  )}
                </div>
                <ChevronRight className="size-6 shrink-0 text-stone-400" strokeWidth={3} />
              </motion.button>
            );
          })}
        </div>
      )}

      <Sheet open={!!openTip} onClose={() => setOpenTip(null)}>
        {openTip && <RegionalTipCard tip={openTip} region={region} />}
      </Sheet>
    </div>
  );
}

function WordRow({ v, region }: { v: VocabEntry; region: Region }) {
  const [open, setOpen] = useState(false);
  const g = v.gender ? GENDER_STYLES[v.gender] : null;
  const spoken = vocabSpeakText(v);
  return (
    <li className={cn("overflow-hidden rounded-2xl border-2 bg-white", g ? g.border : "border-stone-200")}>
      <div className="flex items-center gap-2 p-3">
        <button className="min-w-0 flex-1 text-left" onClick={() => v.variants && setOpen((o) => !o)}>
          <div className="flex flex-wrap items-center gap-2">
            {v.gender && <ArticleBadge gender={v.gender} />}
            <span className={cn("text-xl font-black", g?.text)}>{v.de}</span>
          </div>
          <div className="mt-0.5 font-bold text-stone-600">{v.pl}</div>
          {(v.plural || v.note) && (
            <div className="mt-0.5 text-sm font-semibold text-stone-500">
              {v.plural && <>l.mn.: {v.plural}</>}
              {v.plural && v.note && " · "}
              {v.note}
            </div>
          )}
          {v.variants && (
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-800">
              <MapPin className="size-3.5" strokeWidth={3} /> {v.variants.length}{" "}
              {plural(v.variants.length, "wariant regionalny", "warianty regionalne", "wariantów regionalnych")}
            </div>
          )}
        </button>
        <SpeakInline text={spoken} />
      </div>
      <AnimatePresence initial={false}>
        {open && v.variants && (
          <motion.ul
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden border-t-2 border-stone-100 bg-stone-50"
          >
            {v.variants.map((x) => {
              const mine = variantMatchesRegion(x.region, region);
              return (
                <li key={x.region} className={cn("flex items-center gap-2 px-3 py-2", mine && "bg-amber-50")}>
                  <span aria-hidden>{VARIANT_FLAGS[x.region]}</span>
                  <span className="w-28 shrink-0 text-xs font-black uppercase text-stone-500">
                    {VARIANT_LABELS[x.region]}
                  </span>
                  <GenderedWord text={x.word} className="font-extrabold" />
                  {mine && <span className="ml-auto rounded-full bg-hivis px-2 text-xs font-black">Twój region</span>}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}
