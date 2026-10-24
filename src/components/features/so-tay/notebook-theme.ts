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

/** Aged paper: the reference palette, yellowed, with sepia-brown ink. */
export const NOTEBOOK_THEME = {
  "--nb-paper": "#e9dfc1",
  "--nb-paper-2": "#ddd0ac",
  "--nb-sheet": "#f1e7cc",
  "--nb-plate": "#f6eed8",
  "--nb-ink": "#2f2618",
  "--nb-ink-soft": "#6b5d45",
  "--nb-rule": "#cbbb93",
  "--nb-river": "#2f6660",
  "--nb-river-soft": "#d3dfcf",
  "--nb-silt": "#a8641f",
  "--nb-crest": "#b8432f",
  "--nb-good": "#4a7a35",
} as CSSProperties;

/** Fine paper grain, as an SVG noise tile tinted brown. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .38 0 0 0 0 .27 0 0 0 0 .12 0 0 0 .11 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

/** The book's pages: grain, a few foxing spots and darker, handled edges. */
export const AGED_PAPER: CSSProperties = {
  backgroundColor: "var(--nb-paper)",
  backgroundImage: [
    "radial-gradient(circle at 12% 18%, rgba(150,105,45,.14) 0 2%, transparent 7%)",
    "radial-gradient(circle at 86% 64%, rgba(150,105,45,.12) 0 1.5%, transparent 6%)",
    "radial-gradient(circle at 40% 92%, rgba(150,105,45,.1) 0 2.5%, transparent 9%)",
    GRAIN,
  ].join(","),
  boxShadow:
    "inset 0 0 70px rgba(120,80,30,.32), 2px 2px 0 #d9cba5, 4px 4px 0 #cbb98f, 6px 6px 0 #bca77b",
};

/** One page sheet: lighter paper, a coffee ring in a corner, worn edges. */
export const AGED_SHEET: CSSProperties = {
  backgroundColor: "var(--nb-sheet)",
  backgroundImage: [
    "radial-gradient(circle at calc(100% - 64px) 58px, transparent 0 34px, rgba(140,92,38,.16) 35px 38px, rgba(140,92,38,.06) 39px 42px, transparent 43px)",
    "radial-gradient(ellipse at 0% 100%, rgba(140,95,40,.12), transparent 40%)",
    GRAIN,
  ].join(","),
  boxShadow:
    "inset 0 0 40px rgba(130,90,35,.2), 0 1px 0 var(--nb-rule), 0 14px 40px rgba(60,40,15,.12)",
};

/** Oxblood leather with a sheen, darker scuffed corners and a heavy shadow. */
export const LEATHER: CSSProperties = {
  backgroundColor: "#6a2f1f",
  backgroundImage: [
    "radial-gradient(ellipse at 28% 12%, rgba(255,205,160,.2), transparent 55%)",
    "radial-gradient(ellipse at 90% 96%, rgba(0,0,0,.42), transparent 55%)",
    "radial-gradient(ellipse at 4% 90%, rgba(0,0,0,.3), transparent 40%)",
    GRAIN,
  ].join(","),
  boxShadow:
    "inset 0 0 0 1px rgba(255,220,180,.12), inset 0 0 50px rgba(0,0,0,.5), 0 22px 60px rgba(20,8,4,.55)",
};

/** Sticky bookmark colours, a little faded, one per page in turn. */
export const TAB_COLORS = [
  "bg-[#d9953a]",
  "bg-[#c8604a]",
  "bg-[#4f8f83]",
  "bg-[#8e74b4]",
  "bg-[#76a147]",
  "bg-[#d27393]",
  "bg-[#b8a44c]",
] as const;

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
