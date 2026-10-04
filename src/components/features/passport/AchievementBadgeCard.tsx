"use client";

import { useTranslations } from "next-intl";

import {
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  JournalHeading,
  rubberStamp,
  TapeCorners,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";
import type { AchievementDefinition } from "@/types/gamification";

const SITE_DOMAIN = "eneden.id.vn";

/** 9:16 kraft page for one unlocked achievement, stamped into the journal. */
export function AchievementBadgeCard({
  definition,
  userName,
}: {
  definition: AchievementDefinition;
  userName: string;
}) {
  const t = useTranslations("passport");
  const tAchievement = useTranslations(
    `gamification.achievements.${definition.id}`,
  );

  return (
    <div className="relative flex aspect-[9/16] w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper bg-(image:--gradient-kraft) bg-size-[14px_14px] p-4 text-ink">
      <Eyebrow tone="primary" className="text-xs font-bold">
        {t("share.card.brand")}
      </Eyebrow>
      <Eyebrow tone="stamp" className="text-[0.65rem]">
        {t("share.card.badgeType")}
      </Eyebrow>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <span
          aria-hidden
          className={cn(
            rubberStamp({ size: "lg" }),
            "size-28 -rotate-6 bg-paper-card text-6xl",
          )}
        >
          {definition.emoji}
        </span>
        <span className="font-cute mt-4 rounded-full border-2 border-current px-2.5 text-xs font-bold text-stamp">
          {t(`rarity.${definition.rarity}`)}
        </span>
        <JournalHeading level={2} size="card" className="mt-3 max-w-[15rem]">
          {tAchievement("title")}
        </JournalHeading>
        <p className="mt-2 max-w-[15rem] text-xs leading-relaxed text-ink/70">
          {tAchievement("description")}
        </p>
      </div>

      <div className="relative mb-3 rounded-xl border-2 border-ink bg-paper-card px-3 py-2 text-center">
        <TapeCorners size="sm" />
        <p className="text-[0.65rem] text-ink/70">{t("share.card.earnedBy")}</p>
        <Handwritten className="font-bold">{userName}</Handwritten>
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-2 border-t-2 pt-2 text-[0.65rem] text-ink/70",
          DASHED_RULE,
        )}
      >
        <span>{t("share.card.tagline")}</span>
        <span className="font-semibold text-ink">{SITE_DOMAIN}</span>
      </div>
    </div>
  );
}
