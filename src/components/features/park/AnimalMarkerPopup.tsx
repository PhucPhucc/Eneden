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

import { stickerButton } from "@/components/ui/journal";
import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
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
    <div className="flex w-[285px] flex-col gap-2.5 text-ink sm:w-[320px]">
      {/* Header with hero image */}
      <div className="relative h-32 w-full overflow-hidden rounded-xl border-2 border-ink sm:h-36">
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
            <p className="text-[11px] text-white/85 italic">
              {animal.scientificName}
            </p>
          </div>
          <RedListBadge status={animal.redListStatus} />
        </div>
      </div>

      {/* Info Row: Zone & Estimated Population */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-paper-edge bg-paper px-2.5 py-2">
          <UsersIcon className="size-4 shrink-0 text-primary" />
          <div>
            <p className="text-[10px] font-semibold text-ink/70">
              {t("interactiveMap.estimatedPopulation")}
            </p>
            <p className="text-xs font-bold text-ink">
              {"~"}
              {record.populationCount} {t("interactiveMap.individuals")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-paper-edge bg-paper px-2.5 py-2">
          <MapPinIcon className="size-4 shrink-0 text-stamp" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-ink/70">
              {t("interactiveMap.zoneLabel")}
            </p>
            <p className="truncate text-xs font-bold text-ink">{zoneName}</p>
          </div>
        </div>
      </div>

      {/* Fun Fact / Highlight */}
      {topFact ? (
        <div className="rounded-xl bg-secondary/70 p-2.5 text-secondary-foreground">
          <p className="font-cute flex items-center gap-1.5 text-xs font-bold">
            <SparklesIcon className="size-3.5" />
            {factTitle}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink/70">
            {factContent}
          </p>
        </div>
      ) : description ? (
        <p className="line-clamp-2 text-xs leading-relaxed text-ink/70">
          {description}
        </p>
      ) : null}

      {/* Habitat & Observation Hint */}
      {habitatNotes ? (
        <div className="flex items-start gap-1.5 rounded-lg bg-paper p-2 text-xs text-ink/70">
          <CompassIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <p className="line-clamp-2 text-[11px] leading-relaxed">
            {habitatNotes}
          </p>
        </div>
      ) : null}

      {/* CTA Button */}
      <Link
        href={`/${locale}/animal/${animal.slug}`}
        className={cn(stickerButton({ tone: "primary" }), "w-full text-xs")}
      >
        {t("interactiveMap.viewAnimalDetail")}
        <ArrowRightIcon className="size-3.5" />
      </Link>
    </div>
  );
}
