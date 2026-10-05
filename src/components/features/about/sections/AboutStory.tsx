"use client";

import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  ChapterHeading,
  NOTEBOOK_TEXT,
  NotebookPage,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { chapterLabel, containerWide, FadeIn, sectionClass } from "./shared";

export function AboutStory() {
  const t = useTranslations("about");
  const [leadParagraph, ...restParagraphs] = t.raw(
    "story.paragraphs",
  ) as string[];
  return (
    <section id="story" className={sectionClass}>
      <div className={containerWide}>
        <FadeIn>
          <ChapterHeading
            id="about-story-heading"
            icon={Quote}
            eyebrow={chapterLabel(1, t("story.eyebrow"))}
            title={t("story.title")}
          />
          <NotebookPage>
            {leadParagraph ? (
              <p
                className={cn(
                  NOTEBOOK_TEXT,
                  "mb-8 font-display text-2xl text-ink first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.9] first-letter:font-bold first-letter:text-primary",
                )}
              >
                {leadParagraph}
              </p>
            ) : null}
            {restParagraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className={cn(NOTEBOOK_TEXT, "mb-8 text-ink/90 last:mb-0")}
              >
                {paragraph}
              </p>
            ))}
          </NotebookPage>
        </FadeIn>
      </div>
    </section>
  );
}
