import { Alegreya, Inter } from "next/font/google";

// The trip's own faces (see `--font-trip*` in globals.css): Inter for UI,
// Alegreya for storybook headings. Both are variable fonts with Vietnamese.
const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

const alegreya = Alegreya({
  subsets: ["latin", "vietnamese"],
  variable: "--font-alegreya",
});

/** Put on a wrapper to make `font-trip` and `font-trip-display` resolve. */
export const TRIP_FONTS = `${inter.variable} ${alegreya.variable}`;
