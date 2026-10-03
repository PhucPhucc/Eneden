"use client";

import {
  LeafIcon,
  MinusIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import { journalChapterAnchor } from "@/lib/animal-journal";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

import { localized, Tape } from "./JournalChrome";

interface HeroSectionProps {
  animal: Animal;
  locale: Locale;
  actionSlot?: ReactNode;
}

const STAMP_TONE: Record<RedListStatus, string> = {
  EX: "border-muted-foreground text-muted-foreground",
  EW: "border-muted-foreground text-muted-foreground",
  CR: "border-(--badge-cr-text) text-(--badge-cr-text)",
  EN: "border-(--badge-en-text) text-(--badge-en-text)",
  VU: "border-(--badge-vu-text) text-(--badge-vu-text)",
  NT: "border-(--badge-nt-text) text-(--badge-nt-text)",
  LC: "border-(--badge-lc-text) text-(--badge-lc-text)",
};

const TRENDS = ["increasing", "decreasing", "stable", "unknown"] as const;
type Trend = (typeof TRENDS)[number];

const TREND_ICON = {
  increasing: TrendingUpIcon,
  decreasing: TrendingDownIcon,
  stable: MinusIcon,
  unknown: MinusIcon,
} satisfies Record<Trend, unknown>;

function asTrend(value: string): Trend | null {
  const normalized = value.trim().toLowerCase();
  return TRENDS.includes(normalized as Trend) ? (normalized as Trend) : null;
}

const chipClass =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-paper-edge bg-paper-card px-3 py-1 text-sm text-ink";

export function HeroSection({ animal, locale, actionSlot }: HeroSectionProps) {
  const t = useTranslations("details");
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const tagline = localized(locale, animal.taglineVi, animal.taglineEn);
  const trend = animal.conservationTrend
    ? asTrend(animal.conservationTrend)
    : null;
  const TrendIcon = trend ? TREND_ICON[trend] : MinusIcon;

  return (
    <section
      id={journalChapterAnchor("cover")}
      data-journal-chapter="cover"
      className="scroll-mt-24 overflow-hidden pt-8 pb-14 md:pt-14 md:pb-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
        <motion.figure
          initial={{ opacity: 0, rotate: -8, y: 30 }}
          animate={{ opacity: 1, rotate: -3, y: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className="relative mx-auto w-full max-w-sm bg-paper-card p-3 pb-4 shadow-[0_18px_40px_-18px_oklch(0.3_0.05_60/0.55)] md:max-w-none"
        >
          <Tape className="-top-3 left-6 -rotate-12" />
          <Tape className="-top-3 right-6 rotate-12" />
          <div className="relative aspect-4/5 overflow-hidden bg-muted">
            <Image
              src={animal.heroImage}
              alt={name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 90vw, 40vw"
            />
          </div>
          <figcaption className="font-cute mt-3 flex items-center justify-between gap-2 px-1 text-ink">
            <span className="text-lg font-semibold">{name}</span>
            <span className="text-xs text-ink/60">
              {t("journal.cover.photoCaption")}
            </span>
          </figcaption>
        </motion.figure>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
          className="relative"
        >
          <p className="font-cute text-sm font-semibold tracking-wide text-primary uppercase">
            {t("journal.cover.eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-[1.05] font-bold text-ink md:text-7xl">
            {name}
          </h1>
          <p className="mt-2 text-lg text-ink/70 italic">
            <span className="sr-only">{t("scientificName")}: </span>
            {animal.scientificName}
          </p>
          {tagline ? (
            <p className="font-cute mt-4 max-w-xl text-xl leading-snug text-primary md:text-2xl">
              {tagline}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 1.6, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{
                delay: 0.55,
                type: "spring",
                stiffness: 260,
                damping: 14,
              }}
              className={cn(
                "flex flex-col items-center rounded-lg border-4 border-double px-4 py-1.5 text-center uppercase",
                STAMP_TONE[animal.redListStatus],
              )}
            >
              <span className="text-[0.65rem] font-semibold tracking-[0.2em]">
                {t("journal.cover.stamp")}
              </span>
              <span className="font-display text-xl leading-tight font-bold">
                {t(`redListStatus.${animal.redListStatus}`)}
              </span>
              <span className="text-xs font-bold tracking-[0.3em]">
                {animal.redListStatus}
              </span>
            </motion.div>

            <div className="flex flex-wrap gap-2">
              {animal.population ? (
                <span className={chipClass}>
                  <UsersIcon className="size-4 text-primary" aria-hidden />
                  {t("population")}: {animal.population}
                </span>
              ) : null}
              {animal.conservationTrend ? (
                <span className={chipClass}>
                  <TrendIcon className="size-4 text-primary" aria-hidden />
                  {t("conservationTrend")}:{" "}
                  {trend ? t(`trend.${trend}`) : animal.conservationTrend}
                </span>
              ) : null}
              {typeof animal.greenEnergyScore === "number" ? (
                <span className={chipClass}>
                  <LeafIcon className="size-4 text-primary" aria-hidden />
                  {t("greenEnergy", { score: animal.greenEnergyScore })}
                </span>
              ) : null}
            </div>
          </div>

          {actionSlot ? <div className="mt-8">{actionSlot}</div> : null}
        </motion.div>
      </div>
    </section>
  );
}
