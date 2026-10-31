"use client";

import {
  ArrowRightIcon,
  EarthIcon,
  MapIcon,
  MapPinIcon,
  NavigationIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  Chip,
  Fold,
  JournalHeading,
  paperCard,
  rail,
  RAIL_ITEM,
  RailHint,
  revealUp,
  RubberStamp,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { splitMekongSites } from "@/lib/animal-journal";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type {
  AnimalInfoRow,
  AnimalMekongSite,
  AnimalRegion,
} from "@/types/animal";

import { InfoRowsCard } from "./InfoRowsCard";
import { ChapterHeading, JournalSection } from "./JournalChrome";

interface RegionsSectionProps {
  regions: AnimalRegion[];
  world?: AnimalInfoRow[];
  mekong?: AnimalMekongSite[];
  locale: Locale;
  index: number;
}

export function RegionsSection({
  regions,
  world = [],
  mekong = [],
  locale,
  index,
}: RegionsSectionProps) {
  const t = useTranslations("details");

  if (!regions.length && !world.length && !mekong.length) return null;

  // A province with its own card is named once, by the card; only sites
  // without a card are listed as chips.
  const sites = splitMekongSites(mekong, regions);

  return (
    <JournalSection chapter="regions">
      <ChapterHeading
        id="journal-regions-heading"
        index={index}
        icon={MapIcon}
        title={t("regions")}
        hint={t("journal.regions.hint")}
      />
      {regions.length ? (
        <>
          <ul className={rail("md:grid-cols-2")}>
            {regions.map((region, regionIndex) => {
              return (
                <motion.li
                  key={region.slug}
                  {...revealUp({ index: regionIndex })}
                  className={cn(RAIL_ITEM, tiltAt(regionIndex))}
                >
                  <Link
                    href={`/${locale}/map`}
                    className={cn(
                      paperCard({ radius: "xl", shadow: "md" }),
                      "group flex h-full gap-4 p-3 transition-transform hover:-translate-y-1",
                    )}
                  >
                    <div className="relative aspect-square w-28 shrink-0 self-start overflow-hidden rounded-lg border-4 border-dotted border-paper-edge bg-muted sm:w-32">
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
                      <JournalHeading level={3} size="small">
                        {localized(locale, region.nameVi, region.nameEn)}
                      </JournalHeading>
                      <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/70">
                        <MapPinIcon
                          className="size-3.5 text-stamp"
                          aria-hidden
                        />
                        {region.province}
                      </p>
                      <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                        {t("journal.regions.openMap")}
                        <ArrowRightIcon
                          className="size-4 transition-transform group-hover:translate-x-1"
                          aria-hidden
                        />
                      </span>
                    </div>
                    <RubberStamp
                      aria-hidden
                      size="postmark"
                      tone="faded"
                      className="absolute top-3 right-3 rotate-12"
                    >
                      <MapPinIcon className="size-4" />
                      <span className="text-[0.55rem] font-bold tracking-wider uppercase">
                        {t("journal.regions.postmark")}
                      </span>
                    </RubberStamp>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
          {regions.length > 1 ? <RailHint /> : null}
        </>
      ) : null}
      {sites.other.length ? (
        <motion.div
          {...revealUp({ y: 16 })}
          className={regions.length ? "mt-8" : undefined}
        >
          <h3 className="font-cute mb-3 flex items-center gap-2 text-xl font-bold text-primary">
            <NavigationIcon className="size-5" aria-hidden />
            {regions.length
              ? t("journal.regions.otherSites")
              : t("journal.regions.mekong")}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {sites.other.map((site, siteIndex) => (
              <li key={`${site.provinceVi}-${siteIndex}`}>
                <Chip>
                  <MapPinIcon className="size-4 text-stamp" aria-hidden />
                  <span className="font-semibold">
                    {localized(locale, site.provinceVi, site.provinceEn)}
                  </span>
                  <span className="text-ink/70">
                    {localized(locale, site.siteVi, site.siteEn)}
                  </span>
                </Chip>
              </li>
            ))}
          </ul>
        </motion.div>
      ) : null}
      {world.length ? (
        <Fold
          label={t("journal.regions.openWorld")}
          className={regions.length || sites.other.length ? "mt-8" : undefined}
        >
          <InfoRowsCard
            title={t("journal.regions.world")}
            icon={EarthIcon}
            rows={world}
            locale={locale}
          />
        </Fold>
      ) : null}
    </JournalSection>
  );
}
