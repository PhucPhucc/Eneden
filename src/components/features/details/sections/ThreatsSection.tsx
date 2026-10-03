"use client";

import {
  AxeIcon,
  ChevronDownIcon,
  CrosshairIcon,
  FactoryIcon,
  HandHeartIcon,
  type LucideIcon,
  PackageOpenIcon,
  ShieldAlertIcon,
  ThermometerSunIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { AnimalThreatCard, AnimalThreatKind } from "@/types/animal";

import {
  ChapterHeading,
  JournalSection,
  localized,
  Tape,
} from "./JournalChrome";

interface ThreatsSectionProps {
  threats: string[];
  threatCards: AnimalThreatCard[];
  locale: Locale;
  index: number;
  onHelpOpened: () => void;
}

const KIND_ICON: Record<AnimalThreatKind, LucideIcon> = {
  "habitat-loss": AxeIcon,
  hunting: CrosshairIcon,
  pollution: FactoryIcon,
  climate: ThermometerSunIcon,
  trade: PackageOpenIcon,
  other: TriangleAlertIcon,
};

const TILTS = ["rotate-1", "-rotate-1", "rotate-0", "-rotate-2"];

export function ThreatsSection({
  threats,
  threatCards,
  locale,
  index,
  onHelpOpened,
}: ThreatsSectionProps) {
  const t = useTranslations("details");

  if (!threatCards.length && !threats.length) return null;

  return (
    <JournalSection chapter="threats" className="bg-(--badge-cr-bg)/35">
      <ChapterHeading
        id="journal-threats-heading"
        index={index}
        icon={ShieldAlertIcon}
        title={t("journal.threats.title")}
        hint={threatCards.length ? t("journal.threats.hint") : undefined}
      />

      {threatCards.length ? (
        <ul className="grid gap-6 md:grid-cols-2">
          {threatCards.map((card, cardIndex) => (
            <ThreatCard
              key={`${card.titleEn}-${cardIndex}`}
              card={card}
              locale={locale}
              tilt={TILTS[cardIndex % TILTS.length]}
              onHelpOpened={onHelpOpened}
            />
          ))}
        </ul>
      ) : (
        <ul className="flex flex-wrap gap-4">
          {threats.map((threat, threatIndex) => (
            <motion.li
              key={threat}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", delay: threatIndex * 0.06 }}
              className={cn(
                "flex items-center gap-2 rounded-xl border-2 border-dashed border-(--badge-cr-text) bg-paper-card px-4 py-3 text-base font-semibold text-ink",
                TILTS[threatIndex % TILTS.length],
              )}
            >
              <TriangleAlertIcon
                className="size-5 shrink-0 text-(--badge-cr-text)"
                aria-hidden
              />
              {threat}
            </motion.li>
          ))}
        </ul>
      )}
    </JournalSection>
  );
}

interface ThreatCardProps {
  card: AnimalThreatCard;
  locale: Locale;
  tilt: string;
  onHelpOpened: () => void;
}

function ThreatCard({ card, locale, tilt, onHelpOpened }: ThreatCardProps) {
  const t = useTranslations("details.journal.threats");
  const [open, setOpen] = useState(false);
  const Icon = KIND_ICON[card.kind];
  const description = localized(locale, card.descriptionVi, card.descriptionEn);
  const action = localized(locale, card.actionVi, card.actionEn);
  const panelId = useId();

  const toggle = () => {
    setOpen((value) => !value);
    if (!open) onHelpOpened();
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative flex flex-col rounded-2xl border-2 border-ink bg-paper-card p-5 text-ink shadow-[4px_4px_0_0_var(--ink)]",
        tilt,
      )}
    >
      <Tape className="-top-3 left-8 -rotate-6" />
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-(--badge-cr-text) bg-(--badge-cr-bg) text-(--badge-cr-text)">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-(--badge-cr-text) uppercase">
            {t(`kinds.${card.kind}`)}
          </p>
          <h3 className="font-display text-2xl leading-tight font-bold">
            {localized(locale, card.titleVi, card.titleEn)}
          </h3>
        </div>
      </div>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-ink/80">
          {description}
        </p>
      ) : null}

      {action ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={panelId}
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-accent px-4 py-1.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5"
          >
            <HandHeartIcon className="size-4" aria-hidden />
            {open ? t("hideHelp") : t("help")}
            <ChevronDownIcon
              className={cn(
                "size-4 transition-transform",
                open && "rotate-180",
              )}
              aria-hidden
            />
          </button>
          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                id={panelId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border-2 border-dashed border-primary bg-primary/10 p-4">
                  <p className="font-cute text-sm font-bold text-primary">
                    {t("helpLabel")}
                  </p>
                  <p className="mt-1 text-base leading-relaxed text-ink">
                    {action}
                  </p>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </motion.li>
  );
}
