"use client";

import {
  BinocularsIcon,
  EggIcon,
  ScanEyeIcon,
  TreesIcon,
  UtensilsIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { AnimalInfoRow } from "@/types/animal";

import { InfoRowsCard } from "./InfoRowsCard";

export interface FieldGuideRows {
  identification?: AnimalInfoRow[];
  diet?: AnimalInfoRow[];
  habitat?: AnimalInfoRow[];
  reproduction?: AnimalInfoRow[];
}

/** Rows a phone shows before folding the rest of a field-guide card. */
const COLLAPSED_ROWS = 2;

/**
 * The field-guide cards (identification, diet, habitat, reproduction) that
 * close the profile chapter. Returns null when no card has rows.
 */
export function FieldGuideCards({
  guide,
  locale,
}: {
  guide: FieldGuideRows;
  locale: Locale;
}) {
  const t = useTranslations("details.journal.guide");
  const cards = [
    { key: "identification", icon: ScanEyeIcon, rows: guide.identification },
    { key: "diet", icon: UtensilsIcon, rows: guide.diet },
    { key: "habitat", icon: TreesIcon, rows: guide.habitat },
    { key: "reproduction", icon: EggIcon, rows: guide.reproduction },
  ] as const;
  const visible = cards.filter((card) => card.rows?.length);
  if (!visible.length) return null;

  return (
    <div>
      <h3 className="font-cute flex items-center gap-2 text-xl leading-8 font-bold text-primary">
        <BinocularsIcon className="size-5" aria-hidden />
        {t("title")}
      </h3>
      <p className="mt-1 mb-5 text-sm text-ink/70">{t("hint")}</p>
      <div className="grid gap-6 md:grid-cols-2">
        {visible.map((card, cardIndex) => (
          <InfoRowsCard
            key={card.key}
            title={t(card.key)}
            icon={card.icon}
            rows={card.rows ?? []}
            locale={locale}
            index={cardIndex}
            collapsedRows={COLLAPSED_ROWS}
          />
        ))}
      </div>
    </div>
  );
}
