"use client";

import {
  BadgeCheckIcon,
  CircleHelpIcon,
  LightbulbIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { AnimalFact } from "@/types/animal";

import {
  ChapterHeading,
  JournalMarkdown,
  JournalSection,
  localized,
  Tape,
} from "./JournalChrome";

interface FactsSectionProps {
  facts: AnimalFact[];
  locale: Locale;
  index: number;
  onAllFlipped: () => void;
}

const FRONT_TINTS = [
  "bg-accent",
  "bg-primary text-primary-foreground",
  "bg-secondary",
  "bg-(--badge-en-bg)",
];
const TILTS = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-2", "rotate-2"];

export function FactsSection({
  facts,
  locale,
  index,
  onAllFlipped,
}: FactsSectionProps) {
  const t = useTranslations("details");
  const [flipped, setFlipped] = useState<ReadonlySet<number>>(new Set());
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set());
  const allSeen = facts.length > 0 && seen.size === facts.length;

  useEffect(() => {
    if (allSeen) onAllFlipped();
  }, [allSeen, onAllFlipped]);

  if (!facts.length) return null;

  const toggle = (factIndex: number) => {
    setFlipped((current) => {
      const next = new Set(current);
      if (next.has(factIndex)) next.delete(factIndex);
      else next.add(factIndex);
      return next;
    });
    setSeen((current) => new Set(current).add(factIndex));
  };

  return (
    <JournalSection chapter="facts">
      <ChapterHeading
        id="journal-facts-heading"
        index={index}
        icon={LightbulbIcon}
        title={t("facts")}
        hint={t("journal.facts.hint")}
        aside={
          <div className="flex items-center gap-3 self-start md:self-end">
            <div className="flex gap-1" aria-hidden>
              {facts.map((_, dotIndex) => (
                <span
                  key={dotIndex}
                  className={cn(
                    "size-2.5 rounded-full border border-ink transition-colors",
                    seen.has(dotIndex) ? "bg-primary" : "bg-paper-card",
                  )}
                />
              ))}
            </div>
            <span className="font-cute text-sm font-semibold text-ink">
              {t("journal.facts.progress", {
                count: seen.size,
                total: facts.length,
              })}
            </span>
          </div>
        }
      />

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map((fact, factIndex) => (
          <li key={factIndex} className={TILTS[factIndex % TILTS.length]}>
            <FlipCard
              number={factIndex + 1}
              title={localized(locale, fact.titleVi, fact.titleEn)}
              content={localized(locale, fact.contentVi, fact.contentEn)}
              tint={FRONT_TINTS[factIndex % FRONT_TINTS.length]}
              flipped={flipped.has(factIndex)}
              onToggle={() => toggle(factIndex)}
            />
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {allSeen ? (
          <motion.p
            role="status"
            initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="font-cute mx-auto mt-10 flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-accent px-5 py-2 text-lg font-bold text-ink shadow-[3px_3px_0_0_var(--ink)]"
          >
            <BadgeCheckIcon className="size-5" aria-hidden />
            {t("journal.facts.complete")}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </JournalSection>
  );
}

interface FlipCardProps {
  number: number;
  title: string;
  content: string;
  tint: string;
  flipped: boolean;
  onToggle: () => void;
}

function FlipCard({
  number,
  title,
  content,
  tint,
  flipped,
  onToggle,
}: FlipCardProps) {
  const t = useTranslations("details");
  const reduceMotion = useReducedMotion();
  const face =
    "col-start-1 row-start-1 flex h-72 flex-col rounded-2xl border-2 border-ink p-5 shadow-[4px_4px_0_0_var(--ink)] backface-hidden";

  return (
    <div className="relative perspective-distant">
      <motion.div
        className="relative grid transform-3d"
        initial={false}
        animate={reduceMotion ? undefined : { rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <div
          aria-hidden={flipped}
          className={cn(
            face,
            tint,
            "justify-between",
            reduceMotion && flipped && "invisible",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="font-cute rounded-full border-2 border-current px-2.5 text-sm font-bold">
              {t("factLabel", { index: number })}
            </span>
            <CircleHelpIcon
              className="size-8 animate-wiggle motion-reduce:animate-none"
              aria-hidden
            />
          </div>
          <p className="font-display text-2xl leading-snug font-bold">
            {title}
          </p>
          <span className="flex items-center gap-1.5 text-sm font-semibold opacity-80">
            <SparklesIcon className="size-4" aria-hidden />
            {t("journal.facts.tapToFlip")}
          </span>
        </div>

        <div
          aria-hidden={!flipped}
          className={cn(
            face,
            "relative bg-paper-card text-ink",
            reduceMotion ? !flipped && "invisible" : "rotate-y-180",
          )}
        >
          <Tape className="-top-3 right-8 rotate-6" />
          <p className="font-cute text-base font-bold text-primary">{title}</p>
          <JournalMarkdown
            text={content}
            className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1"
            paragraphClassName="text-base leading-relaxed"
          />
          <span className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-ink/60">
            <RotateCcwIcon className="size-3.5" aria-hidden />
            {t("journal.facts.flipBack")}
          </span>
        </div>
      </motion.div>
      {/* Sibling overlay keeps the card's block content out of the button. */}
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={flipped}
        aria-label={`${t("factLabel", { index: number })}: ${title}`}
        className={cn(
          "absolute z-20 cursor-pointer rounded-2xl focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
          // Once flipped, shrink to the "flip back" strip so the text can scroll.
          flipped ? "inset-x-0 bottom-0 h-12" : "inset-0",
        )}
      />
    </div>
  );
}
