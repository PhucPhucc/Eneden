"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import type { LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { cn } from "@/lib/utils";

import { MascotFace, type MascotMood } from "./mascot";

export type WheelPhase =
  "loading" | "idle" | "spinning" | "won" | "error" | "unavailable";

const PHASE_MOOD: Record<WheelPhase, MascotMood> = {
  loading: "happy",
  idle: "smile",
  spinning: "surprised",
  won: "starry",
  error: "dizzy",
  unavailable: "sleepy",
};

interface GameStatusProps {
  phase: WheelPhase;
  /** The last prize, shown in the `won` phase. */
  prize: LuckyWheelPrizeId | null;
}

/** Edi's speech card: what the wheel is doing now, read out when it changes. */
export function GameStatus({ phase, prize }: GameStatusProps) {
  const t = useTranslations("luckyWheel");
  const title =
    phase === "won" && prize
      ? t("status.won.title", { prize: t(`prizes.${prize}`) })
      : t(`status.${phase}.title`);

  return (
    <section
      aria-live="polite"
      className="relative flex min-h-32 items-center gap-4 rounded-4xl border-2 border-wheel-brown/10 bg-wheel-cream p-4 shadow-wheel-card sm:gap-6 sm:p-6 lg:short:min-h-0 lg:short:p-4"
    >
      <span className="flex size-20 shrink-0 items-center justify-center rounded-full border-4 border-wheel-gold bg-white shadow-[inset_0_-4px_0_rgb(68_40_20/0.1)] sm:size-24 lg:short:size-16">
        <MascotFace
          mood={PHASE_MOOD[phase]}
          className={cn(
            "size-[86%]",
            phase === "spinning" && "animate-bounce motion-reduce:animate-none",
          )}
        />
      </span>
      <motion.div
        key={phase + (prize ?? "")}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="min-w-0"
      >
        <h2 className="font-cute text-2xl leading-tight font-extrabold text-wheel-brown">
          {title}
        </h2>
        <p className="mt-1 text-base leading-relaxed text-wheel-brown/80">
          {t(`status.${phase}.body`)}
        </p>
      </motion.div>
    </section>
  );
}
