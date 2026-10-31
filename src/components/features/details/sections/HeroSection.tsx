"use client";

import {
  LeafIcon,
  MinusIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import Image from "@/components/ui/image";
import {
  Chip,
  Eyebrow,
  Handwritten,
  inkStamp,
  JournalHeading,
  polaroid,
  POLAROID_WINDOW,
  RED_LIST_STAMP_TONE,
  STAMP_SPRING,
  Tape,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { journalChapterAnchor } from "@/lib/animal-journal";
import { localize, localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";

interface HeroSectionProps {
  animal: Animal;
  locale: Locale;
  actionSlot?: ReactNode;
}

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

export function HeroSection({ animal, locale, actionSlot }: HeroSectionProps) {
  const t = useTranslations("details");
  const name = localize(animal, "name", locale);
  const tagline = localized(locale, animal.taglineVi, animal.taglineEn);
  const heroAuthor = animal.imageCredits?.find(
    (credit) => credit.imageUrl === animal.heroImage,
  )?.author;
  const trend = animal.conservationTrend
    ? asTrend(animal.conservationTrend)
    : null;
  const TrendIcon = trend ? TREND_ICON[trend] : MinusIcon;

  return (
    <section
      id={journalChapterAnchor("cover")}
      data-journal-chapter="cover"
      className="scroll-mt-24 overflow-hidden pt-6 pb-10 md:pt-14 md:pb-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 sm:px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
        <motion.figure
          initial={{ opacity: 0, rotate: -8, y: 30 }}
          animate={{ opacity: 1, rotate: -3, y: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className={cn(
            polaroid(),
            "mx-auto w-full max-w-[17rem] sm:max-w-sm md:max-w-none",
          )}
        >
          <Tape className="-top-3 left-6 -rotate-12" />
          <Tape className="-top-3 right-6 rotate-12" />
          <div className={cn(POLAROID_WINDOW, "aspect-4/5")}>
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
              {heroAuthor
                ? t("journal.cover.photoBy", { author: heroAuthor })
                : t("journal.cover.photoCaption")}
            </span>
          </figcaption>
        </motion.figure>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
          className="relative"
        >
          <Eyebrow tone="primary">{t("journal.cover.eyebrow")}</Eyebrow>
          <JournalHeading level={1} size="hero" className="mt-2">
            {name}
          </JournalHeading>
          <p className="mt-2 text-lg text-ink/70 italic">
            <span className="sr-only">{t("scientificName")}: </span>
            {animal.scientificName}
          </p>
          {tagline ? (
            <Handwritten size="lg" tone="primary" className="mt-4 max-w-xl">
              {tagline}
            </Handwritten>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 1.6, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ ...STAMP_SPRING, delay: 0.55 }}
              className={cn(
                inkStamp({ size: "lg" }),
                RED_LIST_STAMP_TONE[animal.redListStatus],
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
                <Chip>
                  <UsersIcon className="size-4 text-primary" aria-hidden />
                  {t("population")}: {animal.population}
                </Chip>
              ) : null}
              {animal.conservationTrend ? (
                <Chip>
                  <TrendIcon className="size-4 text-primary" aria-hidden />
                  {t("conservationTrend")}:{" "}
                  {trend ? t(`trend.${trend}`) : animal.conservationTrend}
                </Chip>
              ) : null}
              {typeof animal.greenEnergyScore === "number" ? (
                <Chip>
                  <LeafIcon className="size-4 text-primary" aria-hidden />
                  {t("greenEnergy", { score: animal.greenEnergyScore })}
                </Chip>
              ) : null}
            </div>
          </div>

          {actionSlot ? <div className="mt-8">{actionSlot}</div> : null}
        </motion.div>
      </div>
    </section>
  );
}
