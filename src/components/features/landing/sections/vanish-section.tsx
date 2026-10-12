"use client";

import { motion, type MotionValue, useTransform } from "motion/react";
import { useTranslations } from "next-intl";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { InkStamp, RED_LIST_STAMP_TONE } from "@/components/ui/journal";
import { useAllAnimals } from "@/lib/queries";

import { PinnedSection } from "./pinned-section";
import { CountUp, Eyebrow, ScrollRevealText } from "./shared";

const STAT_KEYS = ["CR", "EN", "VU"] as const;

function Stats({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.vanish");
  const { data: animals, error, isLoading, refetch } = useAllAnimals();
  const opacity = useTransform(progress, [0.5, 0.65], [0, 1]);
  const y = useTransform(progress, [0.5, 0.65], [30, 0]);

  if (isLoading || error || !animals?.length) {
    return (
      <motion.div style={{ opacity }} className="mt-10 max-w-md">
        <CatalogFeedback
          loading={isLoading}
          error={error}
          onRetry={() => void refetch()}
        />
      </motion.div>
    );
  }

  const stats = [
    ...STAT_KEYS.map((status) => ({
      key: status,
      label: t(`stats.${status}`),
      value: animals.filter((animal) => animal.redListStatus === status).length,
      tone: RED_LIST_STAMP_TONE[status],
    })),
    {
      key: "total",
      label: t("stats.total"),
      value: animals.length,
      tone: "border-white/40 text-white/70",
    },
  ];

  return (
    <motion.div style={{ opacity, y }} className="mt-7 sm:mt-12">
      <p className="mb-3 text-[10px] tracking-[0.2em] sm:mb-4 sm:text-xs text-white/50 uppercase">
        {t("statsTitle")}
      </p>
      <dl className="grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-6">
        {stats.map((stat) => (
          <div key={stat.key} className="border-l border-white/15 pl-3 sm:pl-4">
            <dd className="font-heading text-3xl text-white tabular-nums sm:text-5xl">
              <CountUp value={stat.value} />
            </dd>
            {/* Stamped like the Red List mark on each species page. */}
            <dt className="mt-1 sm:mt-2">
              <InkStamp
                size="sm"
                tone={stat.tone}
                className="inline-flex -rotate-2 text-[10px] leading-snug font-bold tracking-wide"
              >
                {stat.label}
              </InkStamp>
            </dt>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}

function VanishContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.vanish");
  const eyebrowOpacity = useTransform(progress, [0, 0.08], [0, 1]);
  const bodyOpacity = useTransform(progress, [0.4, 0.52], [0, 1]);
  const exit = useTransform(progress, [0.9, 1], [1, 0]);
  // A static overlay would slide in with the sticky panel as a hard band.
  const dimOpacity = useTransform(progress, [0, 0.1], [0, 1]);

  return (
    <motion.div style={{ opacity: exit }} className="relative h-full">
      <motion.div
        style={{ opacity: dimOpacity }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent md:bg-gradient-to-r md:from-black/60 md:via-black/20"
      />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-8 sm:pb-16 md:justify-center md:pb-0">
        <div className="max-w-2xl">
          <motion.div style={{ opacity: eyebrowOpacity }}>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </motion.div>
          <blockquote className="font-heading text-[1.7rem] leading-tight text-balance text-white sm:text-5xl">
            <ScrollRevealText
              text={t("quote")}
              progress={progress}
              from={0.04}
              to={0.4}
            />
          </blockquote>
          <motion.p
            style={{ opacity: bodyOpacity }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-pretty text-white/70 sm:mt-6 sm:text-base"
          >
            {t("body")}
          </motion.p>
          <Stats progress={progress} />
        </div>
      </div>
    </motion.div>
  );
}

export function VanishSection() {
  return (
    <PinnedSection
      id="story"
      section="vanish"
      className="h-[200vh] md:h-[280vh]"
    >
      {(progress) => <VanishContent progress={progress} />}
    </PinnedSection>
  );
}
