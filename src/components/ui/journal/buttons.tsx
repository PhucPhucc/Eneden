import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { INK_SHADOW } from "./tokens";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const stickerButtonRecipe = cva(
  `inline-flex items-center justify-center gap-2 border-2 border-ink text-sm font-semibold transition-transform hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60 ${FOCUS}`,
  {
    variants: {
      tone: {
        primary: "bg-primary text-primary-foreground",
        accent: "bg-accent text-ink",
        paper: "bg-paper-card text-ink",
      },
      size: {
        sm: "px-3 py-1.5",
        md: "px-4 py-2",
        lg: "px-5 py-2",
      },
      shape: {
        pill: "rounded-full",
        /** Full-width list action, e.g. in a share sheet. */
        block: "w-full justify-start gap-3 rounded-2xl px-4 py-2.5 text-left",
      },
      raised: {
        true: "shadow-[3px_3px_0_0_var(--ink)] active:translate-y-0.5 active:shadow-none",
        false: "",
      },
    },
    defaultVariants: { tone: "paper", size: "md", shape: "pill", raised: true },
  },
);

export type StickerButtonVariants = VariantProps<typeof stickerButtonRecipe>;

/** Class string for links and motion elements that look like a StickerButton. */
export function stickerButton(variants: StickerButtonVariants = {}) {
  return cn(stickerButtonRecipe(variants));
}

/**
 * Pill button that looks like a sticker: inked border, offset shadow, lifts
 * on hover and presses flat. Use `asChild` to style a `Link`.
 */
export function StickerButton({
  tone,
  size,
  shape,
  raised,
  asChild = false,
  className,
  ...props
}: ComponentProps<"button"> & StickerButtonVariants & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      className={cn(stickerButton({ tone, size, shape, raised }), className)}
      {...props}
    />
  );
}

const stickerIconButtonRecipe = cva(
  `flex shrink-0 items-center justify-center rounded-full border-2 border-ink transition-transform ${FOCUS}`,
  {
    variants: {
      tone: {
        paper: "bg-paper-card text-ink",
        accent: "bg-accent text-ink",
      },
      size: { sm: "size-9", md: "size-11" },
      raised: {
        true: "shadow-[3px_3px_0_0_var(--ink)] hover:-translate-y-0.5",
        /** Flat close buttons spin instead of lifting. */
        false: "hover:rotate-90",
      },
    },
    defaultVariants: { tone: "paper", size: "md", raised: true },
  },
);

export type StickerIconButtonVariants = VariantProps<
  typeof stickerIconButtonRecipe
>;

export function stickerIconButton(variants: StickerIconButtonVariants = {}) {
  return cn(stickerIconButtonRecipe(variants));
}

/** Round icon-only sticker button. Always give it an `aria-label`. */
export function StickerIconButton({
  tone,
  size,
  raised,
  asChild = false,
  className,
  ...props
}: ComponentProps<"button"> &
  StickerIconButtonVariants & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      className={cn(stickerIconButton({ tone, size, raised }), className)}
      {...props}
    />
  );
}

/**
 * Notebook divider tab: the active one is a tilted green sticker. Use on
 * links (`aria-current`) or Radix `Tabs.Trigger` (pass its active state).
 */
export function journalTab(active: boolean) {
  return cn(
    `font-cute block rounded-t-xl rounded-b-md border-2 px-3 py-1 text-sm font-semibold whitespace-nowrap transition-all ${FOCUS}`,
    active
      ? cn(
          "-rotate-2 border-ink bg-primary text-primary-foreground",
          INK_SHADOW.xs,
        )
      : "border-transparent text-ink/70 hover:border-paper-edge hover:bg-paper-card",
  );
}

/** Multiple-choice answer row; `state` follows the reveal (correct / wrong / the rest dimmed). */
export const answerOption = cva(
  "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors disabled:cursor-default",
  {
    variants: {
      state: {
        idle: "border-ink bg-paper text-ink hover:-translate-y-0.5 hover:bg-accent/40",
        correct: "border-primary bg-primary text-primary-foreground",
        wrong: "border-stamp bg-(--badge-cr-bg) text-(--badge-cr-text)",
        dimmed: "border-paper-edge text-ink/60",
      },
    },
    defaultVariants: { state: "idle" },
  },
);

/** Round A/B/C/D badge at the start of an answer row. */
export const ANSWER_LETTER =
  "font-cute flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-current";

export const answerLetter = (index: number) => String.fromCharCode(65 + index);
