"use client";

import { useTranslations } from "next-intl";

import {
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  inkStamp,
  JournalHeading,
  statTile,
  TapeCorners,
} from "@/components/ui/journal";
import type { PassportShareSummary } from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

const SITE_DOMAIN = "eneden.id.vn";

/** 9:16 kraft journal page built from real passport progress, for sharing. */
export function PassportCard({
  summary,
  userName,
}: {
  summary: PassportShareSummary;
  userName: string;
}) {
  const t = useTranslations("passport");
  const tAchievements = useTranslations("gamification.achievements");
  const stats = [
    { label: t("share.card.species"), value: summary.speciesRevealed },
    { label: t("share.card.stamps"), value: summary.stamps },
    { label: t("share.card.visas"), value: summary.visas },
  ];

  return (
    <div className="relative flex aspect-[9/16] w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper bg-(image:--gradient-kraft) bg-size-[14px_14px] p-4 text-ink">
      <Eyebrow tone="primary" className="text-xs font-bold">
        {t("share.card.brand")}
      </Eyebrow>
      <JournalHeading level={2} size="card" className="mt-1">
        {t("share.card.heading")}
      </JournalHeading>

      <div className="relative mt-5 rounded-xl border-2 border-ink bg-paper-card p-3 text-center">
        <TapeCorners size="sm" />
        <p className="text-[0.65rem] text-ink/70">{t("share.card.explorer")}</p>
        <Handwritten className="font-bold">{userName}</Handwritten>
        <p
          className={cn(
            inkStamp({ size: "lg" }),
            "mx-auto mt-3 w-fit -rotate-6 border-stamp text-stamp",
          )}
        >
          <span className="text-[0.55rem] font-semibold tracking-[0.2em]">
            {t("hero.rankLabel")}
          </span>
          <span className="font-display text-lg leading-tight font-bold normal-case">
            {t(`ranks.${summary.rank}`)}
          </span>
          <span className="text-xs font-bold tracking-[0.3em]">
            {t("hero.percent", { percent: summary.percent })}
          </span>
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={cn(statTile(index), "gap-0 p-2 text-center")}
          >
            <dt className="text-[0.6rem] font-semibold tracking-wide text-ink/70 uppercase">
              {stat.label}
            </dt>
            <dd className="font-cute text-xl font-bold tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-1 flex-col justify-center gap-2">
        <Eyebrow tone="stamp" className="text-center text-[0.65rem]">
          {t("share.card.highlights")}
        </Eyebrow>
        {summary.highlights.length ? (
          summary.highlights.map((definition) => (
            <div
              key={definition.id}
              className="flex items-center gap-2.5 rounded-xl border-2 border-dashed border-paper-edge bg-paper-card p-2"
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 -rotate-6 items-center justify-center rounded-lg border-2 border-ink bg-accent text-base"
              >
                {definition.emoji}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  {tAchievements(`${definition.id}.title`)}
                </p>
                <p className="line-clamp-2 text-[0.6rem] text-ink/70">
                  {tAchievements(`${definition.id}.description`)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <Handwritten size="sm" tone="muted" className="text-center">
            {t("share.card.noHighlights")}
          </Handwritten>
        )}
      </div>

      <div
        className={cn(
          "mt-3 flex items-center justify-between gap-2 border-t-2 pt-2 text-[0.65rem] text-ink/70",
          DASHED_RULE,
        )}
      >
        <span>{t("share.card.tagline")}</span>
        <span className="font-semibold text-ink">{SITE_DOMAIN}</span>
      </div>
    </div>
  );
}
