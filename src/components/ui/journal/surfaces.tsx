import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { INK_SHADOW } from "./tokens";
import { Eyebrow } from "./typography";

export const paperCard = cva("relative border-2", {
  variants: {
    variant: {
      /** Inked outline on white paper: the default card. */
      solid: "border-ink bg-paper-card text-ink",
      /** Pencilled outline: secondary panels, wells, empty states. */
      dashed: "border-dashed border-paper-edge bg-paper-card text-ink",
    },
    radius: { xl: "rounded-xl", "2xl": "rounded-2xl", "3xl": "rounded-3xl" },
    shadow: INK_SHADOW,
  },
  defaultVariants: { variant: "solid", radius: "3xl", shadow: "lg" },
});

/** Sheet of paper with an inked border and a hard offset shadow. */
export function PaperCard({
  variant,
  radius,
  shadow,
  className,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof paperCard>) {
  return (
    <div
      className={cn(
        paperCard({
          variant,
          radius,
          // Pencilled cards never cast an ink shadow.
          shadow: variant === "dashed" ? "none" : shadow,
        }),
        className,
      )}
      {...props}
    />
  );
}

/** Line height that sits text on the notebook rules (32px period). */
export const NOTEBOOK_TEXT = "text-lg leading-8";

/** Ruled notebook page with a red margin line, for long reading. */
export function NotebookPage({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border-2 border-paper-edge bg-paper-card bg-(image:--gradient-notebook) bg-local py-6 pr-5 pl-10 shadow-sm sm:pl-14",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-6 border-l-2 border-stamp/40 sm:left-10"
      />
      {children}
    </div>
  );
}

/**
 * Card grid that becomes a horizontal, snapping swipe rail below `md`, so a
 * phone shows one card at a time instead of stacking the whole grid. Pass the
 * grid columns for `md` and up (`md:grid-cols-2 lg:grid-cols-3`). The bleed
 * and vertical padding keep tilted cards and ink shadows out of the clip.
 */
export function rail(columns: string) {
  return cn(
    "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pt-3 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:gap-6 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden",
    columns,
  );
}

/** One card in a `rail()`: most of the phone width, a grid cell from `md`. */
export const RAIL_ITEM =
  "w-[78vw] max-w-xs shrink-0 snap-center md:w-auto md:max-w-none md:shrink";

/** Yellow sticky note for asides; use on a motion element if it animates. */
export const STICKY_NOTE = "relative bg-tape p-5 text-ink shadow-md";

/** Tints that rotate across a row of stat tiles. */
const STAT_TINTS = [
  "bg-secondary",
  "bg-muted",
  "bg-paper-card",
  "bg-accent/30",
] as const;

/**
 * Small inked tile for one number or fact. Pass the item's index so tints
 * rotate; use on a `motion.li` via this recipe when it animates.
 */
export function statTile(index = 0) {
  return cn(
    "flex flex-col gap-2 rounded-2xl border-2 border-ink p-4 text-ink",
    INK_SHADOW.sm,
    STAT_TINTS[index % STAT_TINTS.length],
  );
}

/** Kraft-paper frame for the downloadable share images, branded top-left. */
export function ShareCardFrame({
  brand,
  aspect = "story",
  children,
}: {
  brand: string;
  /** `story` is 9:16 for Stories; `portrait` is 4:5 for feeds. */
  aspect?: "story" | "portrait";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper bg-(image:--gradient-kraft) bg-size-[14px_14px] p-4 text-ink",
        aspect === "story" ? "aspect-[9/16]" : "aspect-4/5",
      )}
    >
      <Eyebrow tone="primary" className="text-xs font-bold">
        {brand}
      </Eyebrow>
      {children}
    </div>
  );
}
