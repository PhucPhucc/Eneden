import "@/app/globals.css";

import type { Metadata } from "next";
import {
  Baloo_2,
  Be_Vietnam_Pro,
  EB_Garamond,
  Geist,
  Geist_Mono,
} from "next/font/google";

import { siteUrl } from "@/lib/social-share";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ebGaramond = EB_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-eb-garamond",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
});

/** Rounded face for playful UI (map, animal journal); set on <html> so it
 * also reaches portalled dialogs. Only downloaded where `font-cute` is used. */
const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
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
      className={`${geistSans.variable} ${geistMono.variable} ${ebGaramond.variable} ${beVietnamPro.variable} ${baloo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
