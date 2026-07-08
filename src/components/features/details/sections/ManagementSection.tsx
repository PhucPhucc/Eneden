"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { ParkAnimalManagementCard } from "@/components/features/park/ParkAnimalManagementCard";
import type { Locale } from "@/i18n/config";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

import { fadeInUp } from "./sectionMotion";

interface ManagementSectionProps {
  parkRecords: ParkAnimalRecordWithPark[];
  locale: Locale;
}

export function ManagementSection({
  parkRecords,
  locale,
}: ManagementSectionProps) {
  const t = useTranslations("details");

  if (!parkRecords.length) return null;

  return (
    <motion.section {...fadeInUp} className="border-t border-border py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="font-display mb-2 text-2xl font-bold text-foreground">
          {t("chapterManagement")}
        </h2>
        <p className="mb-6 text-sm text-muted-foreground">
          {t("chapterManagementBody")}
        </p>
        <div className="grid gap-4">
          {parkRecords.map((record) => (
            <ParkAnimalManagementCard
              key={record.id}
              record={record}
              locale={locale}
              title={locale === "vi" ? record.parkNameVi : record.parkNameEn}
              titleHref={`/${locale}/park/${record.parkSlug}`}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
}
