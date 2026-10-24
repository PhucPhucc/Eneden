import { Patrick_Hand } from "next/font/google";
import type { CSSProperties } from "react";

import type { RedListStatus } from "@/types/region";

/**
 * The look of ông's notebook, taken from the "Gặp Là Giữ" field-notebook
 * page: sedge-green paper, ink, a river teal and a silt accent, Baloo 2
 * headings and a handwriting face for notes. The notebook is a paper
 * object, so it keeps these colours in dark mode too.
 */

/** Handwriting for ông's notes and captions; loaded only with the game. */
export const notebookHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-notebook-hand",
});

export const NOTEBOOK_THEME = {
  "--nb-paper": "#eef1e2",
  "--nb-paper-2": "#e2e7d0",
  "--nb-sheet": "#f8f9f0",
  "--nb-plate": "#fbfaf1",
  "--nb-ink": "#232a20",
  "--nb-ink-soft": "#586250",
  "--nb-rule": "#c9cfb6",
  "--nb-river": "#2c6b66",
  "--nb-river-soft": "#d6e6e1",
  "--nb-silt": "#b26f22",
  "--nb-crest": "#c4433a",
  "--nb-good": "#3f7d3a",
} as CSSProperties;

/** IUCN category colours, as on the reference page's scale. */
export const RED_LIST_COLOR: Record<RedListStatus, string> = {
  LC: "bg-[#4f8a3c]",
  NT: "bg-[#8a9a2c]",
  VU: "bg-[#c99016]",
  EN: "bg-[#d9661f]",
  CR: "bg-[#c4362e]",
  EW: "bg-[#6b4a7a]",
  EX: "bg-[#2a2620]",
};

export const RED_LIST_SCALE: readonly RedListStatus[] = [
  "LC",
  "NT",
  "VU",
  "EN",
  "CR",
  "EW",
  "EX",
];

/** Handwriting class (the font's CSS variable is set on the book's root). */
export const HAND = "font-(family-name:--font-notebook-hand)";
