"use client";

import { BookOpenIcon, MapPinIcon, NotebookPenIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import {
  ChapterHeading,
  JournalMarkdown,
  JournalSection,
  Tape,
} from "./JournalChrome";

interface StorySectionProps {
  description: string;
  story: string;
  scientificName: string;
  habitat?: string;
  regionCount: number;
  index: number;
  onVisit: () => void;
}

export function StorySection({
  description,
  story,
  scientificName,
  habitat,
  regionCount,
  index,
  onVisit,
}: StorySectionProps) {
  const t = useTranslations("details");
  const endRef = useRef<HTMLDivElement>(null);
  const reachedEnd = useInView(endRef, { once: true, amount: 1 });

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
        <div className="relative rounded-2xl border-2 border-paper-edge bg-paper-card bg-(image:--gradient-notebook) bg-local py-6 pr-5 pl-10 shadow-sm sm:pl-14">
          <span
            aria-hidden
            className="absolute inset-y-0 left-6 border-l-2 border-stamp/40 sm:left-10"
          />
          <JournalMarkdown
            text={description}
            className="space-y-0"
            paragraphClassName="mb-8 text-lg leading-8 text-ink last:mb-0 first-of-type:first-letter:float-left first-of-type:first-letter:mr-2 first-of-type:first-letter:font-display first-of-type:first-letter:text-6xl first-of-type:first-letter:leading-[0.9] first-of-type:first-letter:font-bold first-of-type:first-letter:text-primary"
          />
          {story.trim() ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="mt-8"
            >
              <h3 className="font-cute flex items-center gap-2 text-xl leading-8 font-bold text-primary">
                <NotebookPenIcon className="size-5" aria-hidden />
                {t("story")}
              </h3>
              <JournalMarkdown
                text={story}
                className="space-y-0"
                paragraphClassName="mb-8 text-lg leading-8 text-ink/90 last:mb-0"
              />
            </motion.div>
          ) : null}
          <div ref={endRef} aria-hidden className="h-1" />
        </div>

        <motion.aside
          initial={{ opacity: 0, rotate: 0, y: 20 }}
          whileInView={{ opacity: 1, rotate: 2, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          className="relative self-start bg-tape p-5 text-ink shadow-md"
        >
          <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
          <p className="font-cute text-lg font-bold">
            {t("journal.story.marginNote")}
          </p>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-ink/60">
                {t("journal.story.scientific")}
              </dt>
              <dd className="italic">{scientificName}</dd>
            </div>
            {habitat ? (
              <div>
                <dt className="font-semibold text-ink/60">
                  {t("journal.profile.habitat")}
                </dt>
                <dd>{habitat}</dd>
              </div>
            ) : null}
          </dl>
          {regionCount > 0 ? (
            <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
              <MapPinIcon className="size-4 text-stamp" aria-hidden />
              {t("journal.story.livesIn", { count: regionCount })}
            </p>
          ) : null}
        </motion.aside>
      </div>
    </JournalSection>
  );
}
