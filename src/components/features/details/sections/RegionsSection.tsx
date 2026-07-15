"use client";

import { MapPinIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { AnimalRegion } from "@/types/animal";

import { fadeInUp } from "./sectionMotion";

interface RegionsSectionProps {
  regions: AnimalRegion[];
  locale: Locale;
}

export function RegionsSection({ regions, locale }: RegionsSectionProps) {
  const t = useTranslations("details");

  if (!regions.length) return null;

  return (
    <motion.section
      {...fadeInUp}
      className="border-t border-border bg-muted/40 py-16"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-2.5">
            <MapPinIcon className="size-5 text-primary" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("regions")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {regions.map((region) => (
            <div
              key={region.slug}
              className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3"
            >
              <MapPinIcon className="size-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {locale === "vi" ? region.nameVi : region.nameEn}
                </p>
                <p className="text-xs text-muted-foreground">
                  {region.province}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
