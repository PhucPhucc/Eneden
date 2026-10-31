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

import {
  Eyebrow,
  IconBadge,
  JournalHeading,
  paperCard,
  rail,
  RAIL_ITEM,
  RailHint,
  revealUp,
  stickerButton,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { AnimalThreatCard, AnimalThreatKind } from "@/types/animal";

import { ChapterHeading, JournalSection } from "./JournalChrome";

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
        <>
          <ul className={rail("md:grid-cols-2")}>
            {threatCards.map((card, cardIndex) => (
              <ThreatCard
                key={`${card.titleEn}-${cardIndex}`}
                card={card}
                locale={locale}
                tilt={cn(RAIL_ITEM, tiltAt(cardIndex))}
                onHelpOpened={onHelpOpened}
              />
            ))}
          </ul>
          {threatCards.length > 1 ? <RailHint /> : null}
        </>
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
                tiltAt(threatIndex),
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
      {...revealUp()}
      className={cn(
        paperCard({ radius: "2xl", shadow: "md" }),
        "flex flex-col p-5",
        tilt,
      )}
    >
      <Tape className="-top-3 left-8 -rotate-6" />
      <div className="flex items-start gap-4">
        <IconBadge icon={Icon} shape="circle" tone="danger" />
        <div className="min-w-0">
          <Eyebrow tone="danger" className="text-xs">
            {t(`kinds.${card.kind}`)}
          </Eyebrow>
          <JournalHeading level={3} size="card">
            {localized(locale, card.titleVi, card.titleEn)}
          </JournalHeading>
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
            className={stickerButton({
              tone: "accent",
              size: "sm",
              raised: false,
            })}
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
