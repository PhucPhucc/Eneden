"use client";

import { Loader2Icon } from "lucide-react";
import type { ReactNode } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import Image from "@/components/ui/image";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface MapSheetDetail {
  heroImage: string;
  name: string;
  /** Small line above the title on the hero image. */
  eyebrow: ReactNode;
  description: string;
  descriptionClassName?: string;
  body: ReactNode;
}

function SheetSkeleton({ tiles }: { tiles: number }) {
  return (
    <div className="flex flex-col gap-4 px-4 pb-6">
      <div className="aspect-video animate-pulse rounded-lg bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
      </div>
      {tiles > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: tiles }).map((_, i) => (
            <div
              key={i}
              className="aspect-square animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Right-hand sheet for a map selection (province or park) with its loading and error states. */
export function MapDetailSheet({
  open,
  onOpenChange,
  loadingLabel,
  errorTitle,
  isLoading,
  isError,
  error,
  onRetry,
  skeletonTiles = 0,
  detail,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loadingLabel: string;
  errorTitle: string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  skeletonTiles?: number;
  detail: MapSheetDetail | null;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        overlayClassName="bg-transparent pointer-events-none"
        className="w-full gap-0 overflow-y-auto border-l-0 p-0 sm:max-w-md"
        closeButtonClassName="z-10 rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 hover:text-white"
      >
        {isLoading ? (
          <>
            <SheetHeader className="p-5">
              <SheetTitle>{loadingLabel}</SheetTitle>
            </SheetHeader>
            <SheetSkeleton tiles={skeletonTiles} />
          </>
        ) : isError ? (
          <SheetHeader className="p-5">
            <SheetTitle>{errorTitle}</SheetTitle>
            <CatalogFeedback error={error} onRetry={onRetry} />
          </SheetHeader>
        ) : detail ? (
          <>
            <SheetHeader className="gap-0 p-0">
              <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-video">
                <Image
                  src={detail.heroImage}
                  alt={detail.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 448px"
                  priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  {detail.eyebrow}
                  <SheetTitle className="mt-1 font-display text-3xl leading-tight font-semibold text-white">
                    {detail.name}
                  </SheetTitle>
                </div>
              </div>
              <SheetDescription
                className={cn(
                  "mx-5 mt-5 border-l-2 border-primary pl-4 text-pretty leading-relaxed text-muted-foreground",
                  detail.descriptionClassName,
                )}
              >
                {detail.description}
              </SheetDescription>
            </SheetHeader>
            {detail.body}
          </>
        ) : (
          <SheetHeader className="p-5">
            <SheetTitle className="flex items-center gap-2">
              <Loader2Icon className="size-4 animate-spin" />
              {loadingLabel}
            </SheetTitle>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}
