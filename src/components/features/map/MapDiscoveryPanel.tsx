"use client";

import { ArrowLeft, Info, PawPrint } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import { hasProgressEvent, progressKeys } from "@/lib/gamification";
import type { DiscoveryPin } from "@/lib/map-discovery";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";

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
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const total = pins.length;
  const found = hydrated
    ? pins.filter((pin) =>
        hasProgressEvent(events, () =>
          progressKeys.discover(pin.animal.slug, pin.regionSlug),
        ),
      ).length
    : 0;
  const percent = total ? Math.round((found / total) * 100) : 0;

  return (
    <div className="absolute top-3 left-3 z-20 w-[min(22rem,calc(100%-5.5rem))] space-y-2 sm:top-4 sm:left-4">
      <section className="overflow-hidden rounded-3xl border-2 border-white bg-white/85 shadow-[0_5px_0_oklch(0.72_0.08_205/0.45),0_18px_32px_-16px_oklch(0.35_0.08_205/0.45)] backdrop-blur-xl">
        <div className="flex items-start gap-3 p-3 sm:p-4">
          <Link
            href={`/${locale}`}
            aria-label={t("button.backToHome")}
            title={t("button.backToHome")}
            className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_3px_0_oklch(0.38_0.09_150)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ArrowLeft className="size-5" strokeWidth={2.5} aria-hidden />
          </Link>
          <div className="min-w-0">
            <p className="inline-flex rounded-full bg-accent/35 px-2 py-0.5 text-[0.65rem] font-bold tracking-[0.14em] text-accent-foreground uppercase">
              {t("eyebrow")}
            </p>
            <h1 className="mt-1 font-cute text-xl leading-tight font-extrabold text-balance text-[oklch(0.4_0.1_158)] sm:text-[1.4rem]">
              {t("heading")}
            </h1>
          </div>
        </div>

        <div className="mx-2 mb-2 rounded-2xl bg-[oklch(0.96_0.035_150)] px-3 py-3">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 font-cute text-sm font-bold text-foreground">
              <PawPrint className="size-4 text-primary" aria-hidden />
              {t("discovery.heading")}
            </span>
            {total ? (
              <span className="rounded-full bg-white px-2 py-0.5 font-cute font-bold text-primary tabular-nums shadow-sm">
                {t("discovery.progress", { found, total })}
              </span>
            ) : null}
          </div>
          {total ? (
            <div
              className="mt-2 h-3 overflow-hidden rounded-full border-2 border-white bg-primary/15"
              role="progressbar"
              aria-label={t("discovery.heading")}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={found}
            >
              <motion.div
                className="h-full rounded-full bg-[repeating-linear-gradient(-45deg,oklch(0.74_0.15_148)_0_6px,oklch(0.8_0.15_135)_6px_12px)]"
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
          className="flex min-h-11 w-full items-center gap-2 rounded-2xl border-2 border-white bg-[oklch(0.87_0.15_88)] px-4 py-2 text-left font-cute text-base font-bold text-[oklch(0.35_0.08_60)] shadow-[0_4px_0_oklch(0.62_0.13_65)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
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
