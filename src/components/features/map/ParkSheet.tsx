"use client";

import { ArrowRightIcon, MapPinIcon, UsersIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import { useParkBySlug } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";

import { MapDetailSheet } from "./MapDetailSheet";

interface ParkSheetProps {
  locale: Locale;
}

export function ParkSheet({ locale }: ParkSheetProps) {
  const t = useTranslations("map.parkPanel");
  const router = useRouter();
  const selectedParkSlug = useMapStore((s) => s.selectedParkSlug);
  const clearSelection = useMapStore((s) => s.clearSelection);

  const {
    data: park,
    isLoading,
    isError,
    error,
    refetch,
  } = useParkBySlug(selectedParkSlug);

  const handleOpenChange = (open: boolean) => {
    if (!open) clearSelection();
  };

  const handleViewParkMap = () => {
    if (!park) return;
    clearSelection();
    router.push(`/${locale}/park/${park.slug}`);
  };

  return (
    <MapDetailSheet
      open={!!selectedParkSlug}
      onOpenChange={handleOpenChange}
      loadingLabel={t("loading")}
      errorTitle={t("errorTitle")}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={() => void refetch()}
      detail={
        park
          ? {
              heroImage: park.heroImage,
              name: localize(park, "name", locale),
              description: localize(park, "description", locale),
              eyebrow: (
                <p className="flex items-center gap-1.5 text-xs font-medium text-white/85">
                  <MapPinIcon className="size-3.5" aria-hidden />
                  {park.partnerOrgName}
                </p>
              ),
              body: (
                <div className="flex flex-col gap-4 px-5 pt-5 pb-6">
                  <p className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-sm font-medium text-foreground">
                    <UsersIcon className="size-4 text-primary" aria-hidden />
                    {t("speciesCount", { count: park.animalSlugs.length })}
                  </p>

                  <button
                    type="button"
                    onClick={handleViewParkMap}
                    className="group flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    {t("viewParkMap")}
                    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              ),
            }
          : null
      }
    />
  );
}
