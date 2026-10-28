import { Inter } from "next/font/google";

// Inter for the wheel's UI labels and body (see `--font-wheel` in
// globals.css); headings use Baloo 2 (`font-cute`) from the root layout.
const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-wheel-inter",
});

/** Put on the page wrapper to make `font-wheel` resolve. */
export const WHEEL_FONTS = inter.variable;
