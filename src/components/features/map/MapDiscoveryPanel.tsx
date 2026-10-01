"use client";

import { ArrowLeft, Info, PawPrint } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import type { DiscoveryPin } from "@/lib/map-discovery";
import { useDiscoveryStore } from "@/store/discoveryStore";

interface MapDiscoveryPanelProps {
  locale: Locale;
  pins: DiscoveryPin[];
  status: string;
  feedback?: ReactNode;
  selectedRegionName?: string;
  onOpenRegion: () => void;
}

export function MapDiscoveryPanel({
  locale,
  pins,
  status,
  feedback,
  selectedRegionName,
  onOpenRegion,
}: MapDiscoveryPanelProps) {
  const t = useTranslations("map");
  const hydrated = useDiscoveryStore((state) => state.hydrated);
  const discoveredIds = useDiscoveryStore((state) => state.discoveredIds);
  const total = pins.length;
  const found = hydrated
    ? pins.filter((pin) => discoveredIds.includes(pin.id)).length
    : 0;
  const percent = total ? Math.round((found / total) * 100) : 0;

  return (
    <div className="absolute top-3 left-3 z-20 w-[min(22rem,calc(100%-5.5rem))] space-y-2 sm:top-4 sm:left-4">
      <section className="overflow-hidden rounded-2xl border border-white/60 bg-card/85 shadow-lg shadow-primary/10 backdrop-blur-xl">
        <div className="flex items-start gap-3 p-3 sm:p-4">
          <Link
            href={`/${locale}`}
            aria-label={t("button.backToHome")}
            title={t("button.backToHome")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-primary uppercase">
              {t("eyebrow")}
            </p>
            <h1 className="font-display text-xl leading-tight font-semibold text-foreground sm:text-2xl">
              {t("heading")}
            </h1>
          </div>
        </div>

        <div className="border-t border-border/70 bg-background/50 px-3 py-3 sm:px-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <PawPrint className="size-3.5 text-primary" aria-hidden />
              {t("discovery.heading")}
            </span>
            {total ? (
              <span className="font-medium text-muted-foreground tabular-nums">
                {t("discovery.progress", { found, total })}
              </span>
            ) : null}
          </div>
          {total ? (
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/15"
              role="progressbar"
              aria-label={t("discovery.heading")}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={found}
            >
              <motion.div
                className="h-full rounded-full bg-linear-to-r from-primary to-accent"
                initial={false}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>
          ) : null}
          <p
            className="mt-2 text-xs leading-relaxed text-muted-foreground"
            role="status"
          >
            {status}
          </p>
          {feedback}
        </div>
      </section>

      {selectedRegionName ? (
        <button
          type="button"
          onClick={onOpenRegion}
          className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-accent/60 bg-accent px-4 py-2 text-left text-sm font-semibold text-accent-foreground shadow-md transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Info className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0">
            {t("discovery.provinceInfo", { region: selectedRegionName })}
          </span>
        </button>
      ) : null}
    </div>
  );
}
