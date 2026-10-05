import "@/app/globals.css";

import type { Metadata } from "next";
import {
  Baloo_2,
  Be_Vietnam_Pro,
  EB_Garamond,
  Geist_Mono,
} from "next/font/google";

import { siteUrl } from "@/lib/social-share";

/** Only the landing intro's loading counter uses it, so it is not preloaded. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// EB Garamond and Baloo 2 are variable fonts: one file per subset covers
// every weight, instead of one preloaded file per weight.
const ebGaramond = EB_Garamond({
  subsets: ["latin", "vietnamese"],
  variable: "--font-eb-garamond",
});

/** Static font: only the weights body text uses (400–700). */
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

/** Rounded face for playful UI (map, animal journal); set on <html> so it
 * also reaches portalled dialogs. */
const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  variable: "--font-baloo",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Eneden",
  description: "Wildlife education for the Mekong Delta",
  openGraph: { siteName: "ENEDEN", type: "website" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${geistMono.variable} ${ebGaramond.variable} ${beVietnamPro.variable} ${baloo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
