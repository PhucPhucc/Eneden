"use client";

import { ArrowRightIcon, MapIcon, MapPinIcon } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { AnimalRegion } from "@/types/animal";

import { ChapterHeading, JournalSection, localized } from "./JournalChrome";

interface RegionsSectionProps {
  regions: AnimalRegion[];
  locale: Locale;
  index: number;
}

const TILTS = ["-rotate-1", "rotate-1", "rotate-2", "-rotate-2"];

export function RegionsSection({
  regions,
  locale,
  index,
}: RegionsSectionProps) {
  const t = useTranslations("details");

  if (!regions.length) return null;

  return (
    <JournalSection chapter="regions">
      <ChapterHeading
        id="journal-regions-heading"
        index={index}
        icon={MapIcon}
        title={t("regions")}
        hint={t("journal.regions.hint")}
      />
      <ul className="grid gap-6 sm:grid-cols-2">
        {regions.map((region, regionIndex) => {
          const description = localized(
            locale,
            region.descriptionVi,
            region.descriptionEn,
          );
          return (
            <motion.li
              key={region.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: regionIndex * 0.06 }}
              className={TILTS[regionIndex % TILTS.length]}
            >
              <Link
                href={`/${locale}/map`}
                className="group relative flex h-full gap-4 rounded-xl border-2 border-ink bg-paper-card p-3 text-ink shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-y-1"
              >
                <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-lg border-4 border-dotted border-paper-edge bg-muted sm:w-32">
                  {region.heroImage ? (
                    <Image
                      src={region.heroImage}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="128px"
                    />
                  ) : (
                    <MapPinIcon
                      className="absolute inset-0 m-auto size-8 text-primary"
                      aria-hidden
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col py-1 pr-12">
                  <p className="font-display text-xl leading-tight font-bold">
                    {localized(locale, region.nameVi, region.nameEn)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/70">
                    <MapPinIcon className="size-3.5 text-stamp" aria-hidden />
                    {region.province}
                  </p>
                  {description ? (
                    <p className="mt-2 line-clamp-2 text-sm text-ink/70">
                      {description}
                    </p>
                  ) : null}
                  <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                    {t("journal.regions.openMap")}
                    <ArrowRightIcon
                      className="size-4 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </div>
                <span
                  aria-hidden
                  className="absolute top-3 right-3 flex size-14 rotate-12 flex-col items-center justify-center rounded-full border-2 border-double border-stamp/70 text-stamp/80"
                >
                  <MapPinIcon className="size-4" />
                  <span className="text-[0.55rem] font-bold tracking-wider uppercase">
                    {t("journal.regions.postmark")}
                  </span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </JournalSection>
  );
}
