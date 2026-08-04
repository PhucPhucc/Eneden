"use client";

import {
  ArrowRightIcon,
  CompassIcon,
  MapPinIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

interface AnimalMarkerPopupProps {
  animal: Animal;
  record: ParkAnimalRecordWithPark;
  zoneName: string;
  locale: Locale;
}

export function AnimalMarkerPopup({
  animal,
  record,
  zoneName,
  locale,
}: AnimalMarkerPopupProps) {
  const t = useTranslations("park");
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const habitatNotes =
    locale === "vi" ? record.habitatNotesVi : record.habitatNotesEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;

  const topFact =
    animal.facts && animal.facts.length > 0 ? animal.facts[0] : null;
  const factTitle = topFact
    ? locale === "vi"
      ? topFact.titleVi
      : topFact.titleEn
    : null;
  const factContent = topFact
    ? locale === "vi"
      ? topFact.contentVi
      : topFact.contentEn
    : null;

  return (
    <div className="flex w-[285px] flex-col gap-2.5 font-body sm:w-[320px]">
      {/* Header with hero image */}
      <div className="relative h-32 w-full overflow-hidden rounded-xl sm:h-36">
        <Image
          src={animal.heroImage}
          alt={name}
          fill
          className="object-cover"
          sizes="320px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-white sm:text-lg">
              {name}
            </h3>
            <p className="font-mono text-[11px] italic text-emerald-200/90">
              {animal.scientificName}
            </p>
          </div>
          <RedListBadge status={animal.redListStatus} />
        </div>
      </div>

      {/* Info Row: Zone & Estimated Population */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2">
          <UsersIcon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-[10px] font-medium text-muted-foreground">
              {t("interactiveMap.estimatedPopulation")}
            </p>
            <p className="text-xs font-bold text-foreground">
              {"~"}
              {record.populationCount} {t("interactiveMap.individuals")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-2">
          <MapPinIcon className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-muted-foreground">
              {t("interactiveMap.zoneLabel")}
            </p>
            <p className="truncate text-xs font-bold text-foreground">
              {zoneName}
            </p>
          </div>
        </div>
      </div>

      {/* Fun Fact / Highlight */}
      {topFact ? (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            <SparklesIcon className="size-3.5 text-amber-500" />
            {factTitle}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {factContent}
          </p>
        </div>
      ) : description ? (
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}

      {/* Habitat & Observation Hint */}
      {habitatNotes ? (
        <div className="flex items-start gap-1.5 rounded-lg bg-muted/50 p-2 text-xs text-muted-foreground">
          <CompassIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <p className="line-clamp-2 text-[11px] leading-relaxed">
            {habitatNotes}
          </p>
        </div>
      ) : null}

      {/* CTA Button */}
      <Link
        href={`/${locale}/animal/${animal.slug}`}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition-all hover:bg-emerald-700 hover:shadow-lg active:scale-[0.98]"
      >
        {t("interactiveMap.viewAnimalDetail")}
        <ArrowRightIcon className="size-3.5" />
      </Link>
    </div>
  );
}
