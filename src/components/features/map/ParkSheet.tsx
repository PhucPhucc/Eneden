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
import { Separator } from "@/components/ui/separator";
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
        className="w-full overflow-y-auto sm:max-w-md p-4"
      >
        {isLoading ? (
          <>
            <SheetHeader>
              <SheetTitle>{t("loading")}</SheetTitle>
            </SheetHeader>
            <ParkSheetSkeleton />
          </>
        ) : isError ? (
          <SheetHeader>
            <SheetTitle>{t("errorTitle")}</SheetTitle>
            <CatalogFeedback error={error} onRetry={() => void refetch()} />
          </SheetHeader>
        ) : park ? (
          <>
            <SheetHeader className="px-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <Image
                  src={park.heroImage}
                  alt={parkName ?? park.slug}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 448px"
                  priority
                />
              </div>
              <SheetTitle className="mt-4 text-xl font-bold sm:text-2xl">
                {parkName}
              </SheetTitle>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPinIcon className="size-3.5" />
                {park.partnerOrgName}
              </p>
              <Separator className="mt-1 mb-3" />
              <SheetDescription className="text-pretty text-justify text-muted-foreground leading-relaxed bg-primary/40 px-2 py-3 rounded-md">
                {parkDescription}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-4 px-4 pb-6">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <UsersIcon className="size-3.5" />
                {t("speciesCount", { count: park.animalSlugs.length })}
              </p>

              <button
                type="button"
                onClick={handleViewParkMap}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {t("viewParkMap")}
                <ArrowRightIcon className="size-4" />
              </button>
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
