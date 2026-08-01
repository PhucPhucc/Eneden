"use client";

import {
  ArrowLeftIcon,
  ClockIcon,
  CompassIcon,
  ExternalLinkIcon,
  MapPinIcon,
  UsersIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { ParkAnimalManagementCard } from "@/components/features/park/ParkAnimalManagementCard";
import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import {
  useAllAnimals,
  useParkAnimalRecords,
  useParkBySlug,
} from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { ParkZone } from "@/types/park";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

interface ParkDetailViewProps {
  slug: string;
  locale: Locale;
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="h-[45vh] w-full animate-pulse bg-muted" />
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-4 h-6 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-40 w-full animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

function ZoneHotspot({
  zone,
  isActive,
  onSelect,
}: {
  zone: ParkZone;
  isActive: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(zone.id)}
      style={{ left: `${zone.hotspot.xPct}%`, top: `${zone.hotspot.yPct}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
    >
      <span
        className={cn(
          "relative flex items-center justify-center rounded-full border-2 border-background shadow-md transition-transform",
          isActive ? "scale-125 bg-accent" : "bg-primary hover:scale-110",
          "size-4 sm:size-5 md:size-6",
        )}
      >
        <span
          className={cn(
            "absolute inline-flex size-full rounded-full opacity-60",
            isActive ? "animate-ping bg-accent" : "bg-primary",
          )}
        />
      </span>
    </button>
  );
}

export function ParkDetailView({ slug, locale }: ParkDetailViewProps) {
  const t = useTranslations("park");
  const { data: park, isLoading, isError } = useParkBySlug(slug);
  const { data: records } = useParkAnimalRecords(park);
  const { data: animals } = useAllAnimals();
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const selectedZone = useMemo(
    () => park?.zones.find((z) => z.id === selectedZoneId) ?? null,
    [park, selectedZoneId],
  );

  const zoneAnimals = useMemo(() => {
    if (!selectedZone || !animals) return [];
    return animals.filter((a) => selectedZone.animalSlugs.includes(a.slug));
  }, [selectedZone, animals]);

  const recordByAnimalSlug = useMemo(() => {
    const map = new Map<string, ParkAnimalRecordWithPark>();
    records?.forEach((r) => map.set(r.animalSlug, r));
    return map;
  }, [records]);

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !park) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-muted-foreground">{t("notFound")}</p>
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>
    );
  }

  const name = locale === "vi" ? park.nameVi : park.nameEn;
  const description = locale === "vi" ? park.descriptionVi : park.descriptionEn;
  const visitorInfo = park.visitorInfo;
  const howToVisit =
    locale === "vi" ? visitorInfo.howToVisitVi : visitorInfo.howToVisitEn;
  const ticketInfo =
    locale === "vi" ? visitorInfo.ticketInfoVi : visitorInfo.ticketInfoEn;

  return (
    <article className="min-h-screen bg-background">
      <div className="fixed top-3 left-3 z-50 sm:top-4 sm:left-4">
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-muted sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
        >
          <ArrowLeftIcon className="size-3.5 sm:size-4" />
          {t("backToMap")}
        </Link>
      </div>

      <div className="relative h-[32vh] w-full overflow-hidden sm:h-[40vh] md:h-[55vh]">
        <Image
          src={park.heroImage}
          alt={name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full px-4 pb-4 sm:px-6 sm:pb-6 md:px-10">
          <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-accent/90 px-2.5 py-0.5 text-[10px] font-medium text-accent-foreground sm:mb-2 sm:px-3 sm:py-1 sm:text-xs">
            {t(`type.${park.type}`)}
          </span>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl md:text-5xl">
            {name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <MapPinIcon className="size-4" />
            {park.partnerOrgName}
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 md:gap-10 md:px-10 md:py-10">
        <p className="max-w-3xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>

        {park.slug === "tram-chim" ? (
          <Link
            href={`/${locale}/park/${park.slug}/explore`}
            className="group relative overflow-hidden rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-emerald-950 via-teal-900 to-cyan-950 p-5 text-white shadow-xl shadow-teal-950/20 transition-transform hover:-translate-y-1 sm:p-7"
          >
            <div className="absolute -right-8 -top-12 size-40 rounded-full bg-emerald-200/10 blur-2xl transition-transform duration-700 group-hover:scale-150" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-emerald-200/80">
                  <CompassIcon className="size-4" />
                  {t("playground.title")}
                </p>
                <p className="text-sm leading-relaxed text-white/65 sm:text-base">
                  {t("playground.description")}
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-950 transition-colors group-hover:bg-emerald-100">
                {t("playground.cta")}
                <ArrowLeftIcon className="size-3.5 rotate-180 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ) : null}

        <section>
          <h2 className="font-display mb-1.5 text-lg font-bold text-foreground sm:mb-2 sm:text-xl md:text-2xl">
            {t("zonesTitle")}
          </h2>
          <p className="mb-3 text-xs text-muted-foreground sm:mb-4 sm:text-sm">
            {t("selectZoneHint")}
          </p>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/50 bg-muted">
            <Image
              src={park.illustratedMapImage}
              alt={t("zonesTitle")}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 960px"
            />
            {park.zones.map((zone) => (
              <ZoneHotspot
                key={zone.id}
                zone={zone}
                isActive={selectedZoneId === zone.id}
                onSelect={setSelectedZoneId}
              />
            ))}
          </div>

          {selectedZone ? (
            <div className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-foreground sm:text-lg">
                  {locale === "vi" ? selectedZone.nameVi : selectedZone.nameEn}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === "vi"
                    ? selectedZone.habitatDescriptionVi
                    : selectedZone.habitatDescriptionEn}
                </p>
              </div>

              {zoneAnimals.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {zoneAnimals.map((animal) => {
                    const record = recordByAnimalSlug.get(animal.slug);
                    const animalName =
                      locale === "vi" ? animal.nameVi : animal.nameEn;

                    if (!record) {
                      return (
                        <Link
                          key={animal.slug}
                          href={`/${locale}/animal/${animal.slug}`}
                          className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card/90 p-4 transition-colors hover:border-primary/40"
                        >
                          <span className="font-medium text-foreground">
                            {animalName}
                          </span>
                          <RedListBadge status={animal.redListStatus} />
                        </Link>
                      );
                    }

                    return (
                      <ParkAnimalManagementCard
                        key={animal.slug}
                        record={record}
                        locale={locale}
                        title={animalName}
                        titleHref={`/${locale}/animal/${animal.slug}`}
                        subtitle={
                          locale === "vi"
                            ? selectedZone.nameVi
                            : selectedZone.nameEn
                        }
                      />
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border/50 bg-card/60 p-4 sm:p-5">
            <h3 className="font-display mb-2 flex items-center gap-2 text-base font-semibold text-foreground sm:mb-3 sm:text-lg">
              <ClockIcon className="size-4" />
              {t("visitorInfoTitle")}
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {visitorInfo.openHours ? (
                <li>
                  <span className="font-medium text-foreground">
                    {t("openHours")}:
                  </span>{" "}
                  {visitorInfo.openHours}
                </li>
              ) : null}
              {ticketInfo ? <li>{ticketInfo}</li> : null}
              {howToVisit ? <li>{howToVisit}</li> : null}
              {visitorInfo.estimatedMonthlyVisitors ? (
                <li className="text-xs text-muted-foreground/80">
                  {t("estimatedVisitors", {
                    count: visitorInfo.estimatedMonthlyVisitors,
                  })}
                </li>
              ) : null}
            </ul>
          </div>

          {park.ecoTours.length > 0 ? (
            <div className="rounded-2xl border border-border/50 bg-card/60 p-4 sm:p-5">
              <h3 className="font-display mb-2 flex items-center gap-2 text-base font-semibold text-foreground sm:mb-3 sm:text-lg">
                <UsersIcon className="size-4" />
                {t("ecoToursTitle")}
              </h3>
              <ul className="flex flex-col gap-3">
                {park.ecoTours.map((tour) => (
                  <li
                    key={tour.name}
                    className="flex flex-col gap-1 rounded-xl bg-muted/60 p-3"
                  >
                    <p className="text-sm font-medium text-foreground">
                      {tour.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tour.partner}
                      {tour.discountInfo ? ` · ${tour.discountInfo}` : ""}
                    </p>
                    <a
                      href={tour.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      {t("bookTour")}
                      <ExternalLinkIcon className="size-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </article>
  );
}
