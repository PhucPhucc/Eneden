"use client";

import { ExternalLinkIcon, LibraryIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  ChapterHeading,
  Fold,
  JournalSection,
  PaperCard,
} from "@/components/ui/journal";
import type { AnimalSource } from "@/types/animal";

interface SourcesSectionProps {
  sources: AnimalSource[];
}

/** Reference list under the journal; not a chapter, so it has no tab. */
export function SourcesSection({ sources }: SourcesSectionProps) {
  const t = useTranslations("details.journal.sources");
  if (!sources.length) return null;

  return (
    <JournalSection id="animal-sources">
      <PaperCard variant="dashed" radius="2xl" className="p-5 sm:p-6">
        <ChapterHeading
          id="animal-sources-heading"
          icon={LibraryIcon}
          title={t("title")}
          hint={t("hint")}
        />
        <Fold label={t("showAll", { count: sources.length })}>
          <ul className="flex flex-wrap gap-2">
            {sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/20 bg-paper px-3 py-1 text-sm font-semibold text-ink/80 transition-colors hover:border-primary hover:text-primary focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {source.label}
                  <ExternalLinkIcon className="size-3.5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Fold>
      </PaperCard>
    </JournalSection>
  );
}
