"use client";

import { Loader2Icon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { RedListBadge } from "@/components/ui/RedListBadge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Locale } from "@/i18n/config";
import { useRegionBySlug } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import type { RegionAnimalSummary } from "@/types/region";

interface RegionSheetProps {
  locale: Locale;
}

function AnimalThumbnail({
  animal,
  locale,
}: {
  animal: RegionAnimalSummary;
  locale: Locale;
}) {
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <Image
          // src={animal.heroImage}
          src="/eneden_logo_for_darkBG_withoutText.avif"
          alt={name}
          fill
          className="object-cover"
          sizes="120px"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-sm font-medium text-foreground">
          {name}
        </p>
        <RedListBadge status={animal.redListStatus} />
      </div>
    </div>
  );
}

function RegionSheetSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-4 pb-6">
      <div className="aspect-video animate-pulse rounded-lg bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    </div>
  );
}

export function RegionSheet({ locale }: RegionSheetProps) {
  const t = useTranslations("map.panel");
  const selectedRegionSlug = useMapStore((s) => s.selectedRegionSlug);
  const clearSelection = useMapStore((s) => s.clearSelection);

  const {
    data: region,
    isLoading,
    isError,
  } = useRegionBySlug(selectedRegionSlug);

  const handleOpenChange = (open: boolean) => {
    if (!open) clearSelection();
  };

  const regionName =
    region && (locale === "vi" ? region.nameVi : region.nameEn);
  const regionDescription =
    region &&
    (locale === "vi"
      ? `"${region.descriptionVi}"`
      : `"${region.descriptionEn}"`);

  return (
    <Sheet open={!!selectedRegionSlug} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-md p-4"
      >
        {isLoading ? (
          <>
            <SheetHeader>
              <SheetTitle>{t("loading")}</SheetTitle>
            </SheetHeader>
            <RegionSheetSkeleton />
          </>
        ) : isError ? (
          <>
            <SheetHeader>
              <SheetTitle>{t("errorTitle")}</SheetTitle>
              <SheetDescription>{t("errorDescription")}</SheetDescription>
            </SheetHeader>
          </>
        ) : region ? (
          <>
            <SheetHeader className="px-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <Image
                  // src={region.heroImage}
                  src="/eneden_logo_for_darkBG_withoutTEXT.avif"
                  alt={regionName ?? region.slug}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 448px"
                  priority
                />
              </div>
              <SheetTitle className="mt-4 text-2xl font-bold">
                {regionName}
              </SheetTitle>
              <Separator className="mt-1 mb-3" />
              <SheetDescription className="text-base leading-relaxed bg-primary/40 px-2 py-3 rounded-md">
                <p className="text-pretty text-justify text-muted-foreground">
                  {regionDescription}
                </p>
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-4 px-4 pb-6">
              <p className="text-sm text-muted-foreground">
                {t("speciesCount", { count: region.totalAnimals })}
              </p>

              {region.animals.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {region.animals.slice(0, 5).map((animal) => (
                    <AnimalThumbnail
                      key={animal.id}
                      animal={animal}
                      locale={locale}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("noAnimals")}
                </p>
              )}
            </div>
          </>
        ) : (
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Loader2Icon className="size-4 animate-spin" />
              {t("loading")}
            </SheetTitle>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}
