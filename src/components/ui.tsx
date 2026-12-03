import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Fragment, useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Gender, LessonIcon as LessonIconName, UnitColor } from "@/data/types";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Clock,
  Coffee,
  Drill,
  FileText,
  Hammer,
  Hand,
  HardHat,
  Map,
  Package,
  Ruler,
  Shield,
  Timer,
  TriangleExclamationPoint,
  User,
  Wrench,
} from "lucide-react";

/* ---------------------------------------------------------------- Button */

type Variant = "primary" | "success" | "danger" | "secondary" | "ghost" | "dark";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-hivis border-hivis-dark text-asphalt hover:brightness-105",
  success: "bg-ok border-ok-dark text-white hover:brightness-105",
  danger: "bg-bad border-bad-dark text-white hover:brightness-105",
  secondary: "bg-surface border-line-strong text-ink border-2 hover:bg-surface-2",
  dark: "bg-asphalt border-black text-white hover:brightness-110",
  ghost: "bg-transparent border-transparent text-soft hover:bg-track",
};

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...rest}
      className={cn(
        "btn-3d inline-flex min-h-14 select-none items-center justify-center gap-2 rounded-2xl px-5 text-lg font-extrabold",
        "disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-track disabled:text-faint",
        "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-der",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- Rodzajniki */

export const GENDER_STYLES: Record<Gender, { text: string; bg: string; soft: string; border: string; label: string }> = {
  der: { text: "text-der-ink", bg: "bg-der", soft: "bg-der-soft", border: "border-der", label: "męski" },
  die: { text: "text-die-ink", bg: "bg-die", soft: "bg-die-soft", border: "border-die", label: "żeński" },
  das: { text: "text-das-ink", bg: "bg-das", soft: "bg-das-soft", border: "border-das", label: "nijaki" },
};

export function ArticleBadge({ gender, className }: { gender: Gender; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-11 items-center justify-center rounded-lg px-2 py-0.5 text-sm font-black text-white",
        GENDER_STYLES[gender].bg,
        className,
      )}
    >
      {gender}
    </span>
  );
}

/** Koloruje każdy rodzajnik we frazie, np. „die Semmel / das Weckle”. */
export function GenderedWord({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(/((?:^|(?<=\/ ))(?:der|die|das)(?= ))/).map((part, i) =>
        part in GENDER_STYLES ? (
          <span key={i} className={cn("font-black", GENDER_STYLES[part as Gender].text)}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- Tekst z **pogrubieniem** */

export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="font-black text-ink">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- Ikony lekcji i kolory jednostek */

const ICONS: Record<LessonIconName, typeof Hand> = {
  hand: Hand,
  user: User,
  clock: Clock,
  map: Map,
  file: FileText,
  package: Package,
  timer: Timer,
  alert: TriangleExclamationPoint,
  hammer: Hammer,
  drill: Drill,
  hardhat: HardHat,
  ruler: Ruler,
  book: BookOpen,
  shield: Shield,
  wrench: Wrench,
  coffee: Coffee,
};

export function LessonIcon({ name, className }: { name: LessonIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={2.5} aria-hidden />;
}

/** Kolory jednostek – jak tablice drogowe: niebieska, żółta, pomarańczowa, fioletowa. */
export const UNIT_COLORS: Record<UnitColor, { bg: string; border: string; on: string; text: string }> = {
  sky: { bg: "bg-der", border: "border-der-dark", on: "text-white", text: "text-der-ink" },
  amber: { bg: "bg-hivis", border: "border-hivis-dark", on: "text-asphalt", text: "text-warn-ink" },
  orange: { bg: "bg-orange-700", border: "border-orange-900", on: "text-white", text: "text-flame" },
  violet: { bg: "bg-violet-700", border: "border-violet-900", on: "text-white", text: "text-note-ink" },
};

/* ---------------------------------------------------------------- Pasek postępu */

export function ProgressBar({ value, className, color = "bg-ok" }: { value: number; className?: string; color?: string }) {
  return (
    <div className={cn("h-4 w-full overflow-hidden rounded-full bg-track", className)}>
      <motion.div
        className={cn("relative h-full rounded-full", color)}
        initial={false}
        animate={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      >
        <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- Arkusz (modal od dołu) */

export function Sheet({
  open,
  onClose,
  children,
  title,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: ReactNode;
  labelledBy?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className="relative max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl safe-bottom sm:rounded-3xl"
            initial={{ y: 80, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">{title}</div>
              <button
                onClick={onClose}
                aria-label="Zamknij"
                className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2"
              >
                <X className="size-6" strokeWidth={3} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
