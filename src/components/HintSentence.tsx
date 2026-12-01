import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { lookupHint } from "@/data/glossary";
import { cn } from "@/lib/utils";

/**
 * Niemieckie zdanie, w którym słowa ze słowniczka są podkreślone.
 * Kliknięcie (telefon) lub najechanie (komputer) pokazuje tłumaczenie.
 */
export function HintSentence({
  text,
  className,
  gap,
}: {
  text: string;
  className?: string;
  /** zawartość luki ___ (np. wybrane słowo) */
  gap?: ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const words = text.split(/(\s+)/);

  return (
    <p className={cn("text-2xl font-extrabold leading-relaxed text-asphalt", className)}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        if (w.includes("___")) {
          const [before, after] = w.split("___");
          return (
            <span key={i}>
              {before}
              <span className="mx-1 inline-block min-w-20 border-b-4 border-stone-400 px-1 text-center">
                {gap ?? " "}
              </span>
              {after}
            </span>
          );
        }
        const hint = lookupHint(w);
        if (!hint) return <span key={i}>{w}</span>;
        return (
          <span
            key={i}
            className="relative inline-block"
            onMouseEnter={() => setOpen(i)}
            onMouseLeave={() => setOpen((o) => (o === i ? null : o))}
          >
            <button
              type="button"
              onClick={() => setOpen((o) => (o === i ? null : i))}
              className="cursor-help border-b-2 border-dashed border-stone-400 hover:border-der hover:text-der"
            >
              {w}
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.span
                  role="tooltip"
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-60 -translate-x-1/2 rounded-xl bg-asphalt px-3 py-2 text-center text-base font-bold leading-snug text-white shadow-lg"
                >
                  {hint}
                  <span className="absolute left-1/2 top-full -translate-x-1/2 border-8 border-transparent border-t-asphalt" />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        );
      })}
    </p>
  );
}
