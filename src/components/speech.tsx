import { motion } from "framer-motion";
import { Snail, Volume2 } from "lucide-react";
import { useState } from "react";
import { speak, speechSupported, voiceInstallHint } from "@/lib/speech";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Duży przycisk głośnika + opcjonalny „żółw” (0.8x). */
export function SpeakButtons({
  text,
  size = "lg",
  showSlow = true,
  className,
}: {
  text: string;
  size?: "lg" | "sm";
  showSlow?: boolean;
  className?: string;
}) {
  const slowDefault = useApp((s) => s.settings.slowAudio);
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const [missing, setMissing] = useState(false);

  if (!speechSupported()) return null;

  const play = (slow: boolean) => {
    setPlaying(slow ? "slow" : "normal");
    const ok = speak(text, { slow, onEnd: () => setPlaying(null) });
    setMissing(!ok);
  };

  const big = size === "lg";
  return (
    <div className={cn("relative flex items-center gap-2", className)}>
      {missing && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMissing(false);
          }}
          className="absolute left-0 top-full z-30 mt-2 w-72 rounded-xl bg-ink p-3 text-left text-sm font-bold leading-snug text-paper shadow-lg"
        >
          Brak niemieckiego głosu w systemie. {voiceInstallHint()}
        </button>
      )}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={(e) => {
          e.stopPropagation();
          play(slowDefault);
        }}
        aria-label="Odsłuchaj po niemiecku"
        className={cn(
          "btn-3d grid place-items-center rounded-2xl border-der bg-der text-white",
          big ? "size-16" : "size-11",
          playing === "normal" && "brightness-110",
        )}
      >
        <Volume2 className={big ? "size-8" : "size-5"} strokeWidth={2.5} />
      </motion.button>
      {showSlow && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={(e) => {
            e.stopPropagation();
            play(true);
          }}
          aria-label="Odsłuchaj wolniej (żółw)"
          title="Wolniej (0.8x)"
          className={cn(
            "btn-3d grid place-items-center rounded-2xl border-der bg-der-soft text-der-ink",
            big ? "size-12" : "size-11",
            playing === "slow" && "brightness-95",
          )}
        >
          <Snail className={big ? "size-6" : "size-5"} strokeWidth={2.5} />
        </motion.button>
      )}
    </div>
  );
}

/** Mały głośnik w linii tekstu (np. w słowniczku). */
export function SpeakInline({ text, className }: { text: string; className?: string }) {
  const slow = useApp((s) => s.settings.slowAudio);
  if (!speechSupported()) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, { slow });
      }}
      aria-label={`Odsłuchaj: ${text}`}
      className={cn("grid size-11 shrink-0 place-items-center rounded-xl text-der-ink hover:bg-der-soft", className)}
    >
      <Volume2 className="size-5" strokeWidth={2.5} />
    </button>
  );
}
