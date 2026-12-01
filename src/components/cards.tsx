import { Lightbulb, MapPin } from "lucide-react";
import { REGIONS, VARIANT_FLAGS, VARIANT_LABELS, variantMatchesRegion } from "@/data/regions";
import type { GrammarTip, Region, RegionalTip } from "@/data/types";
import { tipSpeakText } from "@/lib/spoken";
import { cn } from "@/lib/utils";
import { SpeakInline } from "./speech";
import { GenderedWord, RichText } from "./ui";

/** Mini-ściąga gramatyczna. */
export function GrammarCard({ tip, compact = false }: { tip: GrammarTip; compact?: boolean }) {
  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-violet-700">
          <Lightbulb className="size-5" strokeWidth={2.5} /> Ściąga gramatyczna
        </div>
      )}
      <h3 className="text-2xl font-black leading-tight">{tip.title}</h3>
      <div className="space-y-3 text-lg font-semibold leading-snug text-stone-700">
        {tip.body.map((p, i) => (
          <p key={i}>
            <RichText text={p} />
          </p>
        ))}
      </div>
      {tip.table && (
        <div className="overflow-hidden rounded-2xl border-2 border-stone-200">
          <table className="w-full text-left text-lg">
            <thead className="bg-stone-100 text-sm uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-2 font-black">{tip.table.head[0]}</th>
                <th className="px-4 py-2 font-black">{tip.table.head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {tip.table.rows.map(([a, b]) => (
                <tr key={a} className="border-t border-stone-200">
                  <td className="px-4 py-2 font-extrabold">{a}</td>
                  <td className="px-4 py-2 font-semibold text-stone-600">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tip.examples && tip.examples.length > 0 && (
        <ul className="space-y-2">
          {tip.examples.map((ex) => (
            <li key={ex.de} className="flex items-center gap-2 rounded-2xl bg-violet-50 p-3">
              <div className="min-w-0 flex-1">
                <div className="text-lg font-extrabold">{ex.de}</div>
                <div className="font-semibold text-stone-500">{ex.pl}</div>
              </div>
              <SpeakInline text={ex.de} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Karta „Uwaga na region!”. Wariant regionu użytkownika jest wyróżniony. */
export function RegionalTipCard({ tip, region }: { tip: RegionalTip; region: Region }) {
  const mine = tip.variants.find((v) => variantMatchesRegion(v.region, region));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-700">
        <MapPin className="size-5" strokeWidth={2.5} /> Uwaga na region!
      </div>
      <h3 className="text-2xl font-black leading-tight">{tip.title}</h3>
      <p className="text-lg font-semibold leading-snug text-stone-700">{tip.intro}</p>

      {mine && (
        <div className="rounded-2xl border-2 border-hivis bg-amber-50 p-4">
          <div className="text-sm font-black uppercase tracking-wide text-amber-800">
            U Ciebie ({REGIONS[region].short}) usłyszysz:
          </div>
          <div className="mt-1 flex items-center gap-2">
            <GenderedWord text={mine.word} className="flex-1 text-2xl font-black" />
            <SpeakInline text={tipSpeakText(mine.word)} />
          </div>
          {mine.note && <div className="mt-1 font-semibold text-stone-600">{mine.note}</div>}
        </div>
      )}

      <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border-2 border-stone-200">
        {tip.variants.map((v) => {
          const isMine = variantMatchesRegion(v.region, region);
          return (
            <li key={v.region} className={cn("flex items-start gap-3 px-3 py-2.5", isMine && "bg-amber-50")}>
              <span className="w-7 text-center text-xl leading-7" aria-hidden>
                {VARIANT_FLAGS[v.region]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black uppercase tracking-wide text-stone-500">
                  {VARIANT_LABELS[v.region]}
                </div>
                <GenderedWord text={v.word} className="text-lg font-extrabold" />
                {v.note && <div className="text-sm font-semibold text-stone-500">{v.note}</div>}
              </div>
            </li>
          );
        })}
      </ul>

      {tip.tip && (
        <p className="flex gap-2 rounded-2xl bg-sky-50 p-3 font-bold text-sky-900">
          <Lightbulb className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} />
          <span>{tip.tip}</span>
        </p>
      )}
    </div>
  );
}
