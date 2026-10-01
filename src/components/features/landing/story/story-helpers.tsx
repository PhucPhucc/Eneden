"use client";

import { useEffect, useState } from "react";

export const SARUS_CRANE_IMAGES = [
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785766344/s%E1%BA%BFu_208-1_1699454886_kefrcn.jpg",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785765776/seu-dau-do-2349_xx9tak.webp",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785765775/Sarus_Crane__Grus_antigone_estt0x.jpg",
] as const;

export const SARUS_CRANE_IMAGE = SARUS_CRANE_IMAGES[0];
export const WETLAND_IMAGE =
  "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1800&q=85";
export const SPECIES_BACKGROUND_IMAGE =
  "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=1920&q=85";

export const ACTION_STEP_ILLUSTRATIONS = [
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785589539/1_dshoak.png",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785911959/ENEDEN_Biodiversity_Interactive_Presentation_uepaba.png",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785588933/ChatGPT_Image_19_49_39_1_thg_8_2026_ymzktm.png",
] as const;

export const ROADMAP_MASCOT_ILLUSTRATIONS = [
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785589370/2_z5ofh6.png",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785589384/4_po9lom.png",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785589363/1_bsyze9.png",
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785589379/3_aouljv.png",
] as const;

export type Step = { number: string; title: string; body: string };
export type Milestone = { year: string; title: string; body: string };

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const listener = () => setIsMobile(media.matches);
    listener();
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);
  return isMobile;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${fieldName} must be a non-empty string`);
  }
  return value;
}

export function readItems<T>(
  value: unknown,
  path: string,
  mapItem: (item: Record<string, unknown>, index: number) => T,
): T[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${path} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`${path}[${index}] must be an object`);
    }
    return mapItem(item, index);
  });
}

export function StoryCopy({
  eyebrow,
  title,
  body,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  body: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`max-w-md ${align === "right" ? "md:ml-auto md:text-right" : ""}`}
    >
      <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent-ink">
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl leading-[0.98] tracking-tight text-foreground sm:text-5xl md:text-6xl">
        {title}
      </h2>
      <p className="mt-6 font-body text-base font-light leading-relaxed text-muted-foreground md:text-lg">
        {body}
      </p>
    </div>
  );
}
