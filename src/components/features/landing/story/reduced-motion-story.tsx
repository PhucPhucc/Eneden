"use client";

import { Compass } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { SARUS_CRANE_IMAGE, WETLAND_IMAGE } from "./story-helpers";

export function ReducedMotionStory() {
  const t = useTranslations("landingStory");
  const locale = useLocale();

  return (
    <section
      id="story"
      data-story="ecosystem-story"
      className="bg-background px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-4xl">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-accent-ink">
          {t("intro.eyebrow")}
        </p>
        <h2 className="mt-4 font-display text-5xl leading-tight text-foreground">
          {t("intro.title")}
        </h2>
        <p className="mt-6 max-w-2xl font-body text-base leading-relaxed text-muted-foreground">
          {t("intro.body")}
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl">
            <img
              src={WETLAND_IMAGE}
              alt=""
              className="h-64 w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-3xl">
            <img
              src={SARUS_CRANE_IMAGE}
              alt={t("species.speciesName")}
              className="h-64 w-full object-cover"
            />
          </div>
        </div>
        <Link
          href={`/${locale}/map`}
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] text-accent-foreground"
        >
          <Compass size={16} aria-hidden="true" />
          {t("roadmap.milestones.3.body")}
        </Link>
      </div>
    </section>
  );
}
