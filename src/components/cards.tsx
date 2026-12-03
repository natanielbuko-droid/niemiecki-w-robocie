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
        <div className="flex items-center gap-2 text-sm font-black text-note-ink">
          <Lightbulb className="size-5" strokeWidth={2.5} /> Ściąga gramatyczna
        </div>
      )}
      <h3 className="text-2xl font-black leading-tight">{tip.title}</h3>
      <div className="space-y-3 text-lg font-semibold leading-snug text-soft">
        {tip.body.map((p, i) => (
          <p key={i}>
            <RichText text={p} />
          </p>
        ))}
      </div>
      {tip.table && (
        <div className="overflow-hidden rounded-2xl border-2 border-line">
          <table className="w-full text-left text-lg">
            <thead className="bg-surface-2 text-sm text-muted">
              <tr>
                <th className="px-4 py-2 font-black">{tip.table.head[0]}</th>
                <th className="px-4 py-2 font-black">{tip.table.head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {tip.table.rows.map(([a, b]) => (
                <tr key={a} className="border-t border-line">
                  <td className="px-4 py-2 font-extrabold">{a}</td>
                  <td className="px-4 py-2 font-semibold text-soft">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tip.examples && tip.examples.length > 0 && (
        <ul className="space-y-2">
          {tip.examples.map((ex) => (
            <li key={ex.de} className="flex items-center gap-2 rounded-2xl bg-note-soft p-3">
              <div className="min-w-0 flex-1">
                <div className="text-lg font-extrabold">{ex.de}</div>
                <div className="font-semibold text-muted">{ex.pl}</div>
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
      <div className="flex items-center gap-2 text-sm font-black text-warn-ink">
        <MapPin className="size-5" strokeWidth={2.5} /> Uwaga na region!
      </div>
      <h3 className="text-2xl font-black leading-tight">{tip.title}</h3>
      <p className="text-lg font-semibold leading-snug text-soft">{tip.intro}</p>

      {mine && (
        <div className="rounded-2xl border-2 border-hivis bg-warn-soft p-4">
          <div className="text-sm font-black text-warn-ink">
            U Ciebie ({REGIONS[region].short}) usłyszysz:
          </div>
          <div className="mt-1 flex items-center gap-2">
            <GenderedWord text={mine.word} className="flex-1 text-2xl font-black" />
            <SpeakInline text={tipSpeakText(mine.word)} />
          </div>
          {mine.note && <div className="mt-1 font-semibold text-soft">{mine.note}</div>}
        </div>
      )}

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border-2 border-line">
        {tip.variants.map((v) => {
          const isMine = variantMatchesRegion(v.region, region);
          return (
            <li key={v.region} className={cn("flex items-start gap-3 px-3 py-2.5", isMine && "bg-warn-soft")}>
              <span className="w-7 text-center text-xl leading-7" aria-hidden>
                {VARIANT_FLAGS[v.region]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-muted">
                  {VARIANT_LABELS[v.region]}
                </div>
                <GenderedWord text={v.word} className="text-lg font-extrabold" />
                {v.note && <div className="text-sm font-semibold text-muted">{v.note}</div>}
              </div>
            </li>
          );
        })}
      </ul>

      {tip.tip && (
        <p className="flex gap-2 rounded-2xl bg-der-soft p-3 font-bold text-der-ink">
          <Lightbulb className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} />
          <span>{tip.tip}</span>
        </p>
      )}
    </div>
  );
}
