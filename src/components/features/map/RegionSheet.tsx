"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import Image from "@/components/ui/image";
import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import { useRegionBySlug } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import { useUserStore } from "@/store/userStore";
import type { RegionAnimalSummary } from "@/types/region";

import { MapDetailSheet } from "./MapDetailSheet";

interface RegionSheetProps {
  locale: Locale;
}

function AnimalThumbnail({
  animal,
  locale,
  onNavigate,
}: {
  animal: RegionAnimalSummary;
  locale: Locale;
  onNavigate: (slug: string) => void;
}) {
  const name = localize(animal, "name", locale);

  return (
    <button
      onClick={() => onNavigate(animal.slug)}
      className="flex flex-col gap-2 text-left group cursor-pointer"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border transition-all group-hover:shadow-lg group-hover:ring-2 group-hover:ring-primary">
        <Image
          src={animal.heroImage}
          alt={name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="120px"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-primary transition-colors">
          {name}
        </p>
        <RedListBadge status={animal.redListStatus} />
      </div>
    </button>
  );
}

export function RegionSheet({ locale }: RegionSheetProps) {
  const t = useTranslations("map.panel");
  const router = useRouter();
  const selectedRegionSlug = useMapStore((s) => s.selectedRegionSlug);
  const clearSelection = useMapStore((s) => s.clearSelection);
  const isOpen = useMapStore((s) => s.isRegionSheetOpen);
  const setOpen = useMapStore((s) => s.setRegionSheetOpen);
  const visitRegion = useUserStore((state) => state.visitRegion);

  const {
    data: region,
    isLoading,
    isError,
    error,
    refetch,
  } = useRegionBySlug(isOpen ? selectedRegionSlug : null);

  // Opening a province's sheet stamps its passport visa.
  useEffect(() => {
    if (!isOpen || !region) return;
    visitRegion({
      regionSlug: region.slug,
      name: { vi: region.nameVi, en: region.nameEn },
    });
  }, [isOpen, region, visitRegion]);

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
  };

  const handleAnimalNavigate = (slug: string) => {
    clearSelection();
    router.push(`/${locale}/animal/${slug}`);
  };

  return (
    <MapDetailSheet
      open={isOpen && !!selectedRegionSlug}
      onOpenChange={handleOpenChange}
      loadingLabel={t("loading")}
      errorTitle={t("errorTitle")}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={() => void refetch()}
      skeletonTiles={4}
      detail={
        region
          ? {
              heroImage: region.heroImage,
              name: localize(region, "name", locale),
              description: `"${localize(region, "description", locale)}"`,
              descriptionClassName: "italic",
              eyebrow: (
                <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-accent uppercase">
                  {t("speciesCount", { count: region.totalAnimals })}
                </p>
              ),
              body: (
                <div className="flex flex-col gap-4 px-5 pt-2 pb-6">
                  {region.animals.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {region.animals.slice(0, 5).map((animal) => (
                        <AnimalThumbnail
                          key={animal.slug}
                          animal={animal}
                          locale={locale}
                          onNavigate={handleAnimalNavigate}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("noAnimals")}
                    </p>
                  )}

                  {region.ecoTours?.length ? (
                    <section className="rounded-2xl border border-border bg-card/70 p-4">
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        {t("ecoToursTitle")}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {t("ecoToursDescription")}
                      </p>
                      <ul className="mt-4 space-y-3">
                        {region.ecoTours.map((tour) => (
                          <li key={`${tour.partner}-${tour.name}`}>
                            <a
                              href={tour.affiliateUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group block rounded-xl border border-border bg-background/70 p-3 transition-colors hover:border-primary/50 hover:bg-muted"
                            >
                              <p className="text-sm font-medium text-foreground">
                                {tour.name}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {tour.partner}
                                {tour.discountInfo
                                  ? ` · ${tour.discountInfo}`
                                  : ""}
                              </p>
                              <span className="mt-3 inline-flex text-xs font-semibold text-primary group-hover:underline">
                                {t("ecoToursCta")}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              ),
            }
          : null
      }
    />
  );
}
