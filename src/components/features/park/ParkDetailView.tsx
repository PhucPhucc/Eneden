"use client";

import {
  ArrowLeftIcon,
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  UsersIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";

import { ParkInteractiveMapLazy } from "@/components/features/park/ParkInteractiveMapLazy";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Chip,
  DASHED_RULE,
  Handwritten,
  JournalHeading,
  journalHeading,
  JournalPage,
  PaperCard,
  Polaroid,
  stickerButton,
  TapeCorners,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import {
  useAllAnimals,
  useParkAnimalRecords,
  useParkBySlug,
} from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/userStore";

interface ParkDetailViewProps {
  slug: string;
  locale: Locale;
}

function LoadingSkeleton() {
  return (
    <JournalPage className="px-4 py-8 sm:px-6">
      <div role="status" className="mx-auto max-w-5xl">
        <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-paper-card motion-reduce:animate-none" />
        <div className="mt-8 h-10 w-1/2 animate-pulse rounded-xl bg-paper-card motion-reduce:animate-none" />
        <div className="mt-6 h-40 w-full animate-pulse rounded-2xl bg-paper-card motion-reduce:animate-none" />
      </div>
    </JournalPage>
  );
}

export function ParkDetailView({ slug, locale }: ParkDetailViewProps) {
  const t = useTranslations("park");
  const {
    data: park,
    isLoading,
    isError,
    error,
    refetch,
  } = useParkBySlug(slug);
  const recordsQuery = useParkAnimalRecords(park);
  const animalsQuery = useAllAnimals();
  const { data: records } = recordsQuery;
  const { data: animals } = animalsQuery;
  const visitPark = useUserStore((state) => state.visitPark);

  // Opening a park page stamps its passport visa, however the visitor got here.
  useEffect(() => {
    if (!park) return;
    visitPark({
      parkSlug: park.slug,
      name: { vi: park.nameVi, en: park.nameEn },
    });
  }, [park, visitPark]);

  const parkAnimals = useMemo(() => {
    if (!park || !animals) return [];
    return animals.filter((a) => park.animalSlugs.includes(a.slug));
  }, [park, animals]);

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !park) {
    return (
      <JournalPage
        textured={false}
        className="flex flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <CatalogFeedback
          variant="journal"
          error={error}
          onRetry={() => void refetch()}
        />
        <Link
          href={`/${locale}/map`}
          className={stickerButton({ tone: "primary", size: "lg" })}
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          {t("backToMap")}
        </Link>
      </JournalPage>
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
    <JournalPage>
      <article className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-6 sm:px-6 sm:py-8 md:gap-16">
        <Link
          href={`/${locale}/map`}
          className={cn(stickerButton({ size: "sm", raised: false }), "w-fit")}
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          {t("backToMap")}
        </Link>

        <header className="grid items-center gap-8 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-12">
          <Polaroid
            aspect="aspect-[4/3]"
            className="-rotate-2"
            pins={<TapeCorners />}
            caption={<span className="text-lg font-semibold">{name}</span>}
          >
            <Image
              src={park.heroImage}
              alt={name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 55vw"
            />
          </Polaroid>
          <div>
            <Chip variant="solid">{t(`type.${park.type}`)}</Chip>
            <JournalHeading
              level={1}
              size="hero"
              className="mt-3 text-4xl md:text-6xl"
            >
              {name}
            </JournalHeading>
            <Handwritten
              tone="primary"
              className="mt-3 flex items-center gap-1.5"
            >
              <MapPinIcon className="size-4 shrink-0 text-stamp" aria-hidden />
              {park.partnerOrgName}
            </Handwritten>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-ink/80">
              {description}
            </p>
          </div>
        </header>

        {recordsQuery.isLoading || animalsQuery.isLoading ? (
          <PaperCard variant="dashed">
            <CatalogFeedback variant="journal" loading />
          </PaperCard>
        ) : recordsQuery.isError ||
          animalsQuery.isError ||
          parkAnimals.length === 0 ||
          !records?.length ? (
          <PaperCard variant="dashed">
            <CatalogFeedback
              variant="journal"
              error={recordsQuery.error ?? animalsQuery.error}
              onRetry={() => {
                void recordsQuery.refetch();
                void animalsQuery.refetch();
              }}
            />
          </PaperCard>
        ) : (
          <ParkInteractiveMapLazy
            park={park}
            animals={parkAnimals}
            records={records}
            locale={locale}
          />
        )}

        <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <PaperCard shadow="md" radius="2xl" className="p-5 sm:p-6">
            <TapeCorners size="sm" />
            <h2
              className={cn(
                journalHeading({ size: "card" }),
                "mb-3 flex items-center gap-2",
              )}
            >
              <ClockIcon className="size-5 text-primary" aria-hidden />
              {t("visitorInfoTitle")}
            </h2>
            <ul className="flex flex-col gap-2 text-base text-ink/80">
              {visitorInfo.openHours ? (
                <li>
                  <span className="font-semibold text-ink">
                    {t("openHours")}:
                  </span>{" "}
                  {visitorInfo.openHours}
                </li>
              ) : null}
              {ticketInfo ? <li>{ticketInfo}</li> : null}
              {howToVisit ? <li>{howToVisit}</li> : null}
              {visitorInfo.estimatedMonthlyVisitors ? (
                <li className="font-cute text-sm text-ink/70">
                  {t("estimatedVisitors", {
                    count: visitorInfo.estimatedMonthlyVisitors,
                  })}
                </li>
              ) : null}
            </ul>
          </PaperCard>

          {park.ecoTours.length > 0 ? (
            <PaperCard shadow="md" radius="2xl" className="p-5 sm:p-6">
              <h2
                className={cn(
                  journalHeading({ size: "card" }),
                  "mb-3 flex items-center gap-2",
                )}
              >
                <UsersIcon className="size-5 text-primary" aria-hidden />
                {t("ecoToursTitle")}
              </h2>
              <ul>
                {park.ecoTours.map((tour) => (
                  <li
                    key={tour.name}
                    className={cn(
                      "flex flex-col gap-1 border-b-2 py-3 first:pt-0 last:border-0 last:pb-0",
                      DASHED_RULE,
                    )}
                  >
                    <p className="font-semibold text-ink">{tour.name}</p>
                    <p className="text-sm text-ink/70">
                      {tour.partner}
                      {tour.discountInfo ? ` · ${tour.discountInfo}` : ""}
                    </p>
                    <a
                      href={tour.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        stickerButton({ tone: "primary", size: "sm" }),
                        "mt-1 w-fit",
                      )}
                    >
                      {t("bookTour")}
                      <ExternalLinkIcon className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </PaperCard>
          ) : null}
        </section>
      </article>
    </JournalPage>
  );
}
