"use client";

import { useTranslations } from "next-intl";

import { INK_SHADOW } from "@/components/ui/journal";
import {
  BADGE_TONE,
  EDI_DEFAULT,
  EDI_FACES,
  EDI_SHEETS,
  PORTRAITS,
} from "@/data/so-tay/portraits";
import { cn } from "@/lib/utils";
import type { Expression, Speaker } from "@/types/so-tay";

// Static class names so Tailwind sees every 3×3 sheet cell (as ChatMascot).
const CELL_POSITION = [
  "bg-position-[0%_0%]",
  "bg-position-[50%_0%]",
  "bg-position-[100%_0%]",
  "bg-position-[0%_50%]",
  "bg-position-[50%_50%]",
  "bg-position-[100%_50%]",
  "bg-position-[0%_100%]",
  "bg-position-[50%_100%]",
  "bg-position-[100%_100%]",
] as const;

const SHEET_CLASS = {
  directions: "bg-[url(/mascots/eneden-deer-directions.webp)]",
  reactions: "bg-[url(/mascots/eneden-deer-reactions.webp)]",
} satisfies Record<keyof typeof EDI_SHEETS, string>;

const FRAME = cn(
  "relative size-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-paper-card sm:size-28",
  INK_SHADOW.sm,
);

/**
 * The speaker's face for a line. People without art yet get a paper badge
 * with their initial, so the dialogue reads the same before the art lands.
 */
export function Portrait({
  speaker,
  face,
}: {
  speaker: Speaker;
  face?: Expression;
}) {
  const t = useTranslations("soTay.speakers");
  const name = t(speaker);

  if (speaker === "edi") {
    const cell = (face && EDI_FACES[face]) || EDI_DEFAULT;
    return (
      <span className={cn(FRAME, "-rotate-2 bg-secondary")}>
        <span
          role="img"
          aria-label={name}
          className={cn(
            "absolute inset-1 bg-size-[300%_300%] bg-no-repeat",
            SHEET_CLASS[cell.sheet],
            CELL_POSITION[cell.cell],
          )}
        />
      </span>
    );
  }

  const set = PORTRAITS[speaker];
  const src = set && ((face && set.faces[face]) || set.faces[set.fallback]);
  if (src) {
    return (
      <span className={cn(FRAME, "rotate-1")}>
        <img
          src={src}
          alt={name}
          className="size-full object-contain object-bottom"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        FRAME,
        "grid place-items-center font-display text-4xl font-bold text-ink",
        BADGE_TONE[speaker],
      )}
    >
      {name.trim().charAt(0)}
    </span>
  );
}
