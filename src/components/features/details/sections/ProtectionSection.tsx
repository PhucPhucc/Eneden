"use client";

import {
  BookMarkedIcon,
  GlobeIcon,
  type LucideIcon,
  ScaleIcon,
  ShieldCheckIcon,
  ShipIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import {
  RED_LIST_STAMP_TONE,
  revealUp,
  statTile,
  STICKY_NOTE,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { AnimalProtection } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

import { ChapterHeading, JournalSection } from "./JournalChrome";

interface ProtectionSectionProps {
  redListStatus: RedListStatus;
  protection: AnimalProtection;
  locale: Locale;
  index: number;
}

interface Tile {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
  code?: string;
  note?: string;
  tone?: string;
}

export function ProtectionSection({
  redListStatus,
  protection,
  locale,
  index,
}: ProtectionSectionProps) {
  const t = useTranslations("details");
  const note = localized(locale, protection.noteVi, protection.noteEn);

  const tiles: Tile[] = [
    {
      key: "iucn",
      icon: GlobeIcon,
      label: t("journal.status.iucn"),
      value: t(`redListStatus.${redListStatus}`),
      code: redListStatus,
      note: protection.iucnYear
        ? t("journal.status.iucnYear", { year: protection.iucnYear })
        : undefined,
      tone: RED_LIST_STAMP_TONE[redListStatus],
    },
  ];
  if (protection.vnRedBook)
    tiles.push({
      key: "vnRedBook",
      icon: BookMarkedIcon,
      label: t("journal.status.vnRedBook"),
      value: t(`redListStatus.${protection.vnRedBook}`),
      code: protection.vnRedBook,
      note: protection.vnRedBookEdition
        ? t("journal.status.vnRedBookEdition", {
            year: protection.vnRedBookEdition,
          })
        : undefined,
      tone: RED_LIST_STAMP_TONE[protection.vnRedBook],
    });
  if (protection.decreeGroup)
    tiles.push({
      key: "decree",
      icon: ScaleIcon,
      label: t("journal.status.decree"),
      value: t(`journal.status.decreeGroups.${protection.decreeGroup}`),
      note: t("journal.status.decreeHint"),
    });
  if (protection.cites)
    tiles.push({
      key: "cites",
      icon: ShipIcon,
      label: t("journal.status.cites"),
      value: t(`journal.status.citesAppendix.${protection.cites}`),
      note: t("journal.status.citesHint"),
    });

  const differs =
    !!protection.vnRedBook && protection.vnRedBook !== redListStatus;

  return (
    <JournalSection chapter="status">
      <ChapterHeading
        id="journal-status-heading"
        index={index}
        icon={ShieldCheckIcon}
        title={t("journal.status.title")}
        hint={t("journal.status.hint")}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <ul
          aria-labelledby="journal-status-heading"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {tiles.map((tile, tileIndex) => (
            <motion.li
              key={tile.key}
              {...revealUp({ index: tileIndex, y: 16, amount: 0.4 })}
              className={cn(statTile(tileIndex), tiltAt(tileIndex))}
            >
              <tile.icon className="size-6 text-primary" aria-hidden />
              <span className="text-xs font-semibold tracking-wide text-ink/60 uppercase">
                {tile.label}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-cute text-xl leading-tight font-bold">
                  {tile.value}
                </span>
                {tile.code ? (
                  <span
                    className={cn(
                      "rounded-md border-2 px-1.5 text-xs font-bold tracking-widest",
                      tile.tone,
                    )}
                  >
                    {tile.code}
                  </span>
                ) : null}
              </span>
              {tile.note ? (
                <span className="text-sm text-ink/70">{tile.note}</span>
              ) : null}
            </motion.li>
          ))}
        </ul>

        {differs || note ? (
          <motion.aside
            initial={{ opacity: 0, rotate: 0, y: 20 }}
            whileInView={{ opacity: 1, rotate: -2, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: "spring", stiffness: 120, damping: 14 }}
            className={cn(STICKY_NOTE, "space-y-3 self-start")}
          >
            <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2 bg-paper-card/70" />
            {differs ? (
              <p className="font-cute text-lg leading-snug font-bold">
                {t("journal.status.differs")}
              </p>
            ) : null}
            {note ? <p className="text-sm leading-relaxed">{note}</p> : null}
          </motion.aside>
        ) : null}
      </div>
    </JournalSection>
  );
}
