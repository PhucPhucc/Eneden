"use client";

import { ClockIcon, StarIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import { cn } from "@/lib/utils";

import { TripLeaf } from "./trip-art";

/** Under this many seconds the clock turns warm. */
const HURRY_SECONDS = 5;

/** Ferns and leaves behind the animal, bottom right of the panel. */
function Foliage({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 180 120" className={className}>
      <g className="fill-trip-leaf/25">
        <path d="M180 120C150 92 128 58 132 10c26 22 44 58 48 110Z" />
        <path d="M180 120C140 108 104 84 92 46c34 6 66 30 88 74Z" />
      </g>
      <g className="fill-trip-green/20">
        <path d="M180 120c-46 2-86-12-112-40 38-8 80 6 112 40Z" />
        <path d="M168 120c-8-34 0-70 26-96 6 34 0 68-26 96Z" />
      </g>
      <path
        d="M178 118C150 90 136 60 134 16"
        fill="none"
        className="stroke-trip-leaf/35"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Stage 3 status: where the bus is going, who rides it, the clock and the
 * score. Every number comes from the running road state.
 */
export function RoadStatusPanel({
  name,
  image,
  cutout,
  seconds,
  score,
  progress,
}: {
  name: string;
  image?: string;
  /** The image is a cut-out sprite (contain) rather than a photo (cover). */
  cutout: boolean;
  seconds: number;
  score: number;
  /** Share of the drive done, 0–1. */
  progress: number;
}) {
  const t = useTranslations("busTrip.road");
  const reduced = useReducedMotion();
  const hurry = seconds > 0 && seconds <= HURRY_SECONDS;
  return (
    <section className="relative isolate overflow-hidden rounded-[22px] border border-trip-leaf/30 bg-linear-to-br from-trip-mint via-[#eef6e6] to-trip-card px-4 pt-3 pb-3.5 shadow-trip-soft">
      <Foliage className="absolute -right-4 -bottom-6 -z-10 h-28 w-44" />
      <TripLeaf className="absolute top-2 left-[42%] -z-10 size-4 rotate-45 opacity-60" />
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-trip-green">{t("title")}</p>
          <h1 className="truncate font-trip-display text-[1.6rem] leading-tight font-extrabold text-trip-earth sm:text-[1.85rem]">
            {name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full bg-trip-card px-3 text-[0.95rem] font-bold tabular-nums shadow-trip-soft ring-1 transition-colors duration-300",
                hurry
                  ? "text-trip-bad ring-trip-bad/30"
                  : "text-trip-green ring-trip-leaf/25",
              )}
            >
              <ClockIcon
                aria-hidden
                className={cn(
                  "size-4.5",
                  hurry && "motion-safe:animate-trip-breathe",
                )}
                strokeWidth={2.4}
              />
              {t("timeLeft", { seconds })}
            </span>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-trip-card/90 px-2.5 text-sm font-bold text-trip-earth tabular-nums ring-1 ring-trip-earth/12">
              <StarIcon
                aria-hidden
                className="size-4 fill-trip-sun text-trip-amber"
                strokeWidth={2}
              />
              <motion.span
                // Re-keyed on every change so the number gives a small bump.
                key={score}
                initial={reduced ? false : { scale: 1.25 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block"
              >
                {t("score", { score })}
              </motion.span>
            </span>
          </div>
        </div>
        <div className="relative shrink-0 motion-safe:animate-trip-float">
          <div className="relative size-[5.25rem] overflow-hidden rounded-full bg-trip-card shadow-trip ring-4 ring-trip-card sm:size-24">
            {image && (
              <Image
                src={image}
                alt=""
                fill
                sizes="96px"
                className={cutout ? "object-contain p-1.5" : "object-cover"}
              />
            )}
          </div>
          <TripLeaf
            tone="forest"
            className="absolute -bottom-1 -left-2 size-6 -rotate-12"
          />
          <TripLeaf className="absolute -top-1 -right-1.5 size-5 rotate-[100deg]" />
        </div>
      </div>
      <progress
        max={1}
        value={progress}
        aria-label={t("progress")}
        className="mt-3 block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-trip-green [&::-webkit-progress-bar]:bg-trip-earth/10 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-trip-green"
      />
    </section>
  );
}
