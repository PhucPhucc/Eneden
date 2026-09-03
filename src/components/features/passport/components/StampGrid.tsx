import { BadgeCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  ECOSYSTEM_PLAYGROUND_STAMP,
  PERSONALITY_STAMP,
  STAMP_TEMPLATES,
} from "@/data/gamification";
import type { StampCategory } from "@/types/gamification";

import { categoryTone } from "./AchievementList";
import { Reveal } from "./Reveal";

export interface StampDisplay {
  title: string;
  description: string;
  category: StampCategory;
}

const STAMP_TEMPLATE_PREFIXES = [
  { prefix: "quiz_", template: STAMP_TEMPLATES.quiz },
  { prefix: "matching_", template: STAMP_TEMPLATES.matching },
  { prefix: "explore_", template: STAMP_TEMPLATES.explore },
  { prefix: "share_", template: STAMP_TEMPLATES.share },
  { prefix: "sponsor_", template: STAMP_TEMPLATES.sponsor },
] as const;

export const humanizeStampSubject = (value: string): string =>
  value.trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");

export const resolveStampDisplay = (
  stampId: string,
  isVietnamese: boolean,
): StampDisplay => {
  if (stampId === PERSONALITY_STAMP.id) {
    return {
      title: isVietnamese
        ? PERSONALITY_STAMP.titleVi
        : PERSONALITY_STAMP.titleEn,
      description: isVietnamese
        ? PERSONALITY_STAMP.descriptionVi
        : PERSONALITY_STAMP.descriptionEn,
      category: PERSONALITY_STAMP.category,
    };
  }

  if (stampId === ECOSYSTEM_PLAYGROUND_STAMP.id) {
    return {
      title: isVietnamese
        ? ECOSYSTEM_PLAYGROUND_STAMP.titleVi
        : ECOSYSTEM_PLAYGROUND_STAMP.titleEn,
      description: isVietnamese
        ? ECOSYSTEM_PLAYGROUND_STAMP.descriptionVi
        : ECOSYSTEM_PLAYGROUND_STAMP.descriptionEn,
      category: ECOSYSTEM_PLAYGROUND_STAMP.category,
    };
  }

  const matchedTemplate = STAMP_TEMPLATE_PREFIXES.find(({ prefix }) =>
    stampId.startsWith(prefix),
  );

  if (!matchedTemplate) {
    return {
      title: stampId,
      description: "",
      category: "community",
    };
  }

  const subject = humanizeStampSubject(
    stampId.slice(matchedTemplate.prefix.length),
  );
  const fallbackSubject = isVietnamese ? "loai nay" : "this species";
  const template = matchedTemplate.template;
  const description = isVietnamese
    ? template.descriptionVi
    : template.descriptionEn;

  return {
    title: isVietnamese ? template.titleVi : template.titleEn,
    description: description.replaceAll("{animal}", subject || fallbackSubject),
    category: template.category,
  };
};

export function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center font-body text-sm font-light leading-relaxed text-muted-foreground sm:col-span-2 lg:col-span-3">
      {text}
    </div>
  );
}

export function StampGrid({
  stamps,
  isVietnamese,
}: {
  stamps: string[];
  isVietnamese: boolean;
}) {
  const t = useTranslations("passport");

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stamps.length === 0 ? (
        <EmptyCard text={t("stamps.empty")} />
      ) : (
        stamps.map((stampId, index) => {
          const stamp = resolveStampDisplay(stampId, isVietnamese);

          return (
            <Reveal key={stampId} delay={index * 0.03}>
              <article className="h-full rounded-2xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur transition-colors hover:border-accent/30">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ${categoryTone[stamp.category]}`}
                  >
                    <BadgeCheckIcon
                      size={18}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 font-body text-[11px] font-medium text-muted-foreground">
                    {t(`categories.${stamp.category}`)}
                  </span>
                </div>
                <h3 className="mt-5 font-body text-base font-medium text-foreground">
                  {stamp.title}
                </h3>
                {stamp.description ? (
                  <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
                    {stamp.description}
                  </p>
                ) : null}
                <p className="mt-4 break-words font-mono text-xs text-muted-foreground/80">
                  {stampId}
                </p>
              </article>
            </Reveal>
          );
        })
      )}
    </div>
  );
}
