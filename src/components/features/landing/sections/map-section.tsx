"use client";

import { ArrowUpRight, MousePointerClick } from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { INK_SHADOW, Tape } from "@/components/ui/journal";
import { useMapRegions } from "@/lib/queries";
import { cn } from "@/lib/utils";

import { useImmersive } from "../landing-progress";
import { PinnedSection } from "./pinned-section";
import { Eyebrow, Magnetic } from "./shared";

function MapContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.map");
  const locale = useLocale();
  const immersive = useImmersive();
  const { data: regions, error, isLoading, refetch } = useMapRegions();
  const opacity = useTransform(
    progress,
    [0.08, 0.22, 0.82, 0.95],
    [0, 1, 1, 0],
  );
  const x = useTransform(progress, [0.08, 0.22], [-40, 0]);

  return (
    <div className="pointer-events-none mx-auto flex h-full max-w-7xl items-end px-4 pb-6 sm:px-8 sm:pb-10 md:items-center md:pb-0">
      <motion.div
        style={{ opacity, x }}
        className="pointer-events-auto w-full max-w-md rounded-3xl border border-white/10 bg-black/45 p-5 backdrop-blur-xl sm:p-8 pointer-coarse:bg-black/70 pointer-coarse:backdrop-blur-none"
      >
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h2 className="font-heading text-2xl leading-tight text-balance text-white sm:text-4xl">
          {t("title")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed sm:mt-4 text-pretty text-white/70 sm:text-base">
          {t("body")}
        </p>

        {isLoading || error || !regions?.length ? (
          <CatalogFeedback
            loading={isLoading}
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <p className="mt-4 flex items-center gap-3 text-sm text-teal-200 sm:mt-6">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-amber-300" />
            </span>
            {t("regionCount", { count: regions.length })}
          </p>
        )}

        {immersive ? (
          <p className="mt-2 hidden items-center gap-2 text-xs text-white/45 md:flex">
            <MousePointerClick className="size-3.5" aria-hidden />
            {t("hint")}
          </p>
        ) : null}

        <Magnetic className="mt-5 sm:mt-7">
          {/* A note taped into the field journal: the way into the map. */}
          <Link
            href={`/${locale}/map`}
            className={cn(
              "light relative inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-ink bg-paper-card px-4 py-2.5 font-cute text-base font-bold sm:px-5 sm:py-3 text-ink transition-transform hover:rotate-0",
              INK_SHADOW.sm,
            )}
          >
            <Tape
              size="sm"
              className="-top-3 left-1/2 -translate-x-1/2 rotate-3"
            />
            {t("cta")}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </Magnetic>
      </motion.div>
    </div>
  );
}

export function MapSection() {
  return (
    <PinnedSection
      id="habitat"
      section="map"
      className="h-[190vh] md:h-[260vh]"
      passThrough
    >
      {(progress) => <MapContent progress={progress} />}
    </PinnedSection>
  );
}
