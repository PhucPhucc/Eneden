import type { RedListStatus } from "@/types/region";

/**
 * Hard offset "ink" shadows: the sticker look of the field journal. Bigger
 * objects cast bigger shadows (pills `sm`, cards `md`, panels `lg`).
 */
export const INK_SHADOW = {
  none: "",
  xs: "shadow-[2px_2px_0_0_var(--ink)]",
  sm: "shadow-[3px_3px_0_0_var(--ink)]",
  md: "shadow-[4px_4px_0_0_var(--ink)]",
  lg: "shadow-[6px_6px_0_0_var(--ink)]",
} as const;

export type InkShadow = keyof typeof INK_SHADOW;

/** Hand-placed tilts for repeated items, so a grid looks pinned by hand. */
export const TILTS = {
  /** Cards and tiles: never more than 2deg. */
  gentle: ["-rotate-1", "rotate-1", "rotate-0", "-rotate-2", "rotate-2"],
  /** Photos scattered on a page. */
  scattered: ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "rotate-1"],
} as const;

export function tiltAt(
  index: number,
  set: readonly string[] = TILTS.gentle,
): string {
  return set[index % set.length];
}

/** Scrim behind journal dialogs and lightboxes. */
export const JOURNAL_OVERLAY = "bg-ink/60 backdrop-blur-sm";

/** Dashed paper-edge rule between header/body/footer of a journal surface. */
export const DASHED_RULE = "border-dashed border-paper-edge";

/** Ink colour for rubber-stamp Red List marks. */
export const RED_LIST_STAMP_TONE: Record<RedListStatus, string> = {
  EX: "border-muted-foreground text-muted-foreground",
  EW: "border-muted-foreground text-muted-foreground",
  CR: "border-(--badge-cr-text) text-(--badge-cr-text)",
  EN: "border-(--badge-en-text) text-(--badge-en-text)",
  VU: "border-(--badge-vu-text) text-(--badge-vu-text)",
  NT: "border-(--badge-nt-text) text-(--badge-nt-text)",
  LC: "border-(--badge-lc-text) text-(--badge-lc-text)",
};
