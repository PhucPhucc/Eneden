"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { fadeInUp } from "./sectionMotion";

interface HeroSectionProps {
  animal: Animal;
  locale: Locale;
  actionSlot?: ReactNode;
}

export function HeroSection({ animal, locale, actionSlot }: HeroSectionProps) {
  const t = useTranslations("details");
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  return (
    <motion.section
      {...fadeInUp}
      className="relative h-[70vh] min-h-120 w-full overflow-hidden"
    >
      <Image
        src={animal.heroImage}
        alt={name}
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="flex w-full flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
        >
          <div className="max-w-4xl">
            <p className="mb-2 text-sm font-medium italic text-white/75">
              {t("scientificName")}: {animal.scientificName}
            </p>
            <h1 className="font-display text-4xl leading-tight font-bold text-white md:text-6xl">
              {name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <RedListBadge
                status={animal.redListStatus}
                className="border border-white/20 bg-black/20 px-3 py-1 text-white backdrop-blur-sm"
              />
              {animal.population && (
                <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs text-white/90 backdrop-blur-sm">
                  {t("population")}: {animal.population}
                </span>
              )}
              {animal.conservationTrend && (
                <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs text-white/90 backdrop-blur-sm">
                  {t("conservationTrend")}: {animal.conservationTrend}
                </span>
              )}
            </div>
          </div>

          {actionSlot ? (
            <div className="w-fit self-start shrink-0">{actionSlot}</div>
          ) : null}
        </motion.div>
      </div>
    </motion.section>
  );
}
