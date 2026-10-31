"use client";

import { BookOpenIcon, MapPinIcon, NotebookPenIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import {
  Fold,
  NOTEBOOK_TEXT,
  NotebookPage,
  revealUp,
  STICKY_NOTE,
  Tape,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import type { AnimalSubspecies, AnimalTaxonomy } from "@/types/animal";

import {
  ChapterHeading,
  JournalMarkdown,
  JournalSection,
} from "./JournalChrome";

interface StorySectionProps {
  description: string;
  story: string;
  scientificName: string;
  taxonomy?: AnimalTaxonomy;
  subspecies?: AnimalSubspecies;
  locale: Locale;
  regionCount: number;
  index: number;
  onVisit: () => void;
}

export function StorySection({
  description,
  story,
  scientificName,
  taxonomy,
  subspecies,
  locale,
  regionCount,
  index,
  onVisit,
}: StorySectionProps) {
  const t = useTranslations("details");
  const endRef = useRef<HTMLDivElement>(null);
  const reachedEnd = useInView(endRef, { once: true, amount: 1 });
  const ranks = (
    [
      ["taxonClass", taxonomy?.class],
      ["taxonOrder", taxonomy?.order],
      ["taxonFamily", taxonomy?.family],
    ] as const
  ).filter(([, taxon]) => taxon);
  const subspeciesName = subspecies
    ? localized(locale, subspecies.nameVi, subspecies.nameEn)
    : "";

  useEffect(() => {
    if (reachedEnd) onVisit();
  }, [reachedEnd, onVisit]);

  return (
    <JournalSection chapter="story">
      <ChapterHeading
        id="journal-story-heading"
        index={index}
        icon={BookOpenIcon}
        title={t("journal.story.title")}
        hint={t("journal.story.hint")}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        {/* Phones see the first screen of the page and a "read on" button;
            the end marker sits under the full text, so the story task only
            ticks once it has been opened and read through. */}
        <Fold peek label={t("journal.readMore")}>
          <NotebookPage>
            <JournalMarkdown
              text={description}
              className="space-y-0"
              paragraphClassName={`mb-8 ${NOTEBOOK_TEXT} text-ink last:mb-0 first-of-type:first-letter:float-left first-of-type:first-letter:mr-2 first-of-type:first-letter:font-display first-of-type:first-letter:text-6xl first-of-type:first-letter:leading-[0.9] first-of-type:first-letter:font-bold first-of-type:first-letter:text-primary`}
            />
            {story.trim() ? (
              <motion.div
                {...revealUp({ y: 16, amount: 0.2, duration: 0.5 })}
                className="mt-8"
              >
                <h3 className="font-cute flex items-center gap-2 text-xl leading-8 font-bold text-primary">
                  <NotebookPenIcon className="size-5" aria-hidden />
                  {t("story")}
                </h3>
                <JournalMarkdown
                  text={story}
                  className="space-y-0"
                  paragraphClassName={`mb-8 ${NOTEBOOK_TEXT} text-ink/90 last:mb-0`}
                />
              </motion.div>
            ) : null}
            <div ref={endRef} aria-hidden className="h-1" />
          </NotebookPage>
        </Fold>

        <motion.aside
          initial={{ opacity: 0, rotate: 0, y: 20 }}
          whileInView={{ opacity: 1, rotate: 2, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          className={`${STICKY_NOTE} self-start`}
        >
          <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
          <p className="font-cute text-lg font-bold">
            {t("journal.story.marginNote")}
          </p>
          <Fold label={t("journal.story.openNote")} className="items-start">
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-ink/60">
                  {t("journal.story.scientific")}
                </dt>
                <dd className="italic">{scientificName}</dd>
              </div>
              {subspecies ? (
                <div>
                  <dt className="font-semibold text-ink/60">
                    {t("journal.story.subspecies")}
                  </dt>
                  <dd>
                    <span className="italic">{subspecies.scientific}</span>
                    {subspeciesName ? (
                      <span className="block">{subspeciesName}</span>
                    ) : null}
                  </dd>
                </div>
              ) : null}
              {ranks.length ? (
                <div>
                  <dt className="font-semibold text-ink/60">
                    {t("journal.story.taxonomy")}
                  </dt>
                  {ranks.map(([rank, taxon]) => {
                    const common = localized(locale, taxon?.vi, taxon?.en);
                    return (
                      <dd key={rank}>
                        {t(`journal.story.${rank}`)}
                        {": "}
                        <span className="italic">{taxon?.scientific}</span>
                        {common ? (
                          <span className="text-ink/70">
                            {" · "}
                            {common}
                          </span>
                        ) : null}
                      </dd>
                    );
                  })}
                </div>
              ) : null}
            </dl>
            {regionCount > 0 ? (
              <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
                <MapPinIcon className="size-4 text-stamp" aria-hidden />
                {t("journal.story.livesIn", { count: regionCount })}
              </p>
            ) : null}
          </Fold>
        </motion.aside>
      </div>
    </JournalSection>
  );
}
