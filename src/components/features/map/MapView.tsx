"use client";

import { RegionSheet } from "@/components/features/map/RegionSheet";
import { VietnamMap } from "@/components/features/map/VietnamMap";
import type { Locale } from "@/i18n/config";

interface MapViewProps {
  locale: Locale;
}

export function MapView({ locale }: MapViewProps) {
  return (
    <>
      <VietnamMap locale={locale} />
      <RegionSheet locale={locale} />
    </>
  );
}
