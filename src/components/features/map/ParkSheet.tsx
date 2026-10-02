"use client";

import {
  ArrowRightIcon,
  Loader2Icon,
  MapPinIcon,
  UsersIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Locale } from "@/i18n/config";
import { useParkBySlug } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import { useUserStore } from "@/store/userStore";

interface ParkSheetProps {
  locale: Locale;
}

function ParkSheetSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-4 pb-6">
      <div className="aspect-video animate-pulse rounded-lg bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function ParkSheet({ locale }: ParkSheetProps) {
  const t = useTranslations("map.parkPanel");
  const router = useRouter();
  const selectedParkSlug = useMapStore((s) => s.selectedParkSlug);
  const clearSelection = useMapStore((s) => s.clearSelection);
  const trackPartnerParkVisited = useUserStore(
    (state) => state.trackPartnerParkVisited,
  );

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
    trackPartnerParkVisited(park.slug);
    clearSelection();
    router.push(`/${locale}/park/${park.slug}`);
  };

  const parkName = park && (locale === "vi" ? park.nameVi : park.nameEn);
  const parkDescription =
    park && (locale === "vi" ? park.descriptionVi : park.descriptionEn);

  return (
    <Sheet open={!!selectedParkSlug} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        overlayClassName="bg-transparent pointer-events-none"
        className="w-full gap-0 overflow-y-auto border-l-0 p-0 sm:max-w-md"
        closeButtonClassName="z-10 rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 hover:text-white"
      >
        {isLoading ? (
          <>
            <SheetHeader className="p-5">
              <SheetTitle>{t("loading")}</SheetTitle>
            </SheetHeader>
            <ParkSheetSkeleton />
          </>
        ) : isError ? (
          <SheetHeader className="p-5">
            <SheetTitle>{t("errorTitle")}</SheetTitle>
            <CatalogFeedback error={error} onRetry={() => void refetch()} />
          </SheetHeader>
        ) : park ? (
          <>
            <SheetHeader className="gap-0 p-0">
              <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-video">
                <Image
                  src={park.heroImage}
                  alt={parkName ?? park.slug}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 448px"
                  priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-white/85">
                    <MapPinIcon className="size-3.5" aria-hidden />
                    {park.partnerOrgName}
                  </p>
                  <SheetTitle className="mt-1 font-display text-3xl leading-tight font-semibold text-white">
                    {parkName}
                  </SheetTitle>
                </div>
              </div>
              <SheetDescription className="mx-5 mt-5 border-l-2 border-primary pl-4 text-pretty leading-relaxed text-muted-foreground">
                {parkDescription}
              </SheetDescription>
            </SheetHeader>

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
          </>
        ) : (
          <SheetHeader className="p-5">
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
