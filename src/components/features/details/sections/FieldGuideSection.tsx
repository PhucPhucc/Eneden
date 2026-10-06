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
import { ChapterHeading, JournalSection } from "./JournalChrome";

interface FieldGuideSectionProps {
  identification?: AnimalInfoRow[];
  diet?: AnimalInfoRow[];
  habitat?: AnimalInfoRow[];
  reproduction?: AnimalInfoRow[];
  locale: Locale;
  index: number;
}

export function FieldGuideSection({
  identification = [],
  diet = [],
  habitat = [],
  reproduction = [],
  locale,
  index,
}: FieldGuideSectionProps) {
  const t = useTranslations("details.journal.guide");
  const cards = [
    { key: "identification", icon: ScanEyeIcon, rows: identification },
    { key: "diet", icon: UtensilsIcon, rows: diet },
    { key: "habitat", icon: TreesIcon, rows: habitat },
    { key: "reproduction", icon: EggIcon, rows: reproduction },
  ] as const;
  const visible = cards.filter((card) => card.rows.length);
  if (!visible.length) return null;

  return (
    <JournalSection chapter="guide">
      <ChapterHeading
        id="journal-guide-heading"
        index={index}
        icon={BinocularsIcon}
        title={t("title")}
        hint={t("hint")}
      />
      <div className="grid gap-6 md:grid-cols-2">
        {visible.map((card, cardIndex) => (
          <InfoRowsCard
            key={card.key}
            title={t(card.key)}
            icon={card.icon}
            rows={card.rows}
            locale={locale}
            index={cardIndex}
          />
        ))}
      </div>
    </JournalSection>
  );
}
