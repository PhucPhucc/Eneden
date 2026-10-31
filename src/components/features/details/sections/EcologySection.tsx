"use client";

import { SproutIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import {
  JournalHeading,
  PaperCard,
  rail,
  RAIL_ITEM,
  RailHint,
  revealUp,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { AnimalInfoRow } from "@/types/animal";

import { ChapterHeading, JournalSection } from "./JournalChrome";

interface EcologySectionProps {
  roles: AnimalInfoRow[];
  locale: Locale;
  index: number;
}

export function EcologySection({ roles, locale, index }: EcologySectionProps) {
  const t = useTranslations("details.journal.ecology");
  if (!roles.length) return null;

  return (
    <JournalSection chapter="ecology">
      <ChapterHeading
        id="journal-ecology-heading"
        index={index}
        icon={SproutIcon}
        title={t("title")}
        hint={t("hint")}
      />
      <ul className={rail("md:grid-cols-2 lg:grid-cols-3")}>
        {roles.map((role, roleIndex) => (
          <motion.li
            key={`${role.labelVi}-${roleIndex}`}
            {...revealUp({ index: roleIndex })}
            className={cn(RAIL_ITEM, tiltAt(roleIndex))}
          >
            <PaperCard shadow="md" radius="2xl" className="h-full p-5">
              {roleIndex % 2 === 0 ? (
                <Tape
                  size="sm"
                  className="-top-2.5 left-1/2 -translate-x-1/2 rotate-2"
                />
              ) : null}
              <JournalHeading
                level={3}
                size="small"
                className="flex items-start gap-2"
              >
                <SproutIcon
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden
                />
                {localized(locale, role.labelVi, role.labelEn)}
              </JournalHeading>
              <p className="mt-3 leading-relaxed text-ink/80">
                {localized(locale, role.valueVi, role.valueEn)}
              </p>
            </PaperCard>
          </motion.li>
        ))}
      </ul>
      {roles.length > 1 ? <RailHint /> : null}
    </JournalSection>
  );
}
