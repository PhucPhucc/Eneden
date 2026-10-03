"use client";

import { useTranslations } from "next-intl";

import type { AchievementDefinition } from "@/types/gamification";

const SITE_DOMAIN = "eneden.id.vn";

/** 9:16 share image for one unlocked achievement. */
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
    <div className="relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-[#06140b] via-[#020704] to-[#06140b] p-6 text-white shadow-2xl">
      <div className="absolute -top-12 -right-12 size-40 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 size-40 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10 text-center">
        <p className="font-display text-xs font-bold uppercase tracking-widest text-emerald-400/80">
          {t("share.card.brand")}
        </p>
        <p className="mt-2 inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-950/60 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
          {t("share.card.badgeType")}
        </p>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-6">
        <div className="relative flex size-28 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-950/15 shadow-2xl">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-500/10" />
          <span aria-hidden className="text-6xl">
            {definition.emoji}
          </span>
        </div>
        <p className="mt-4 rounded-full border border-emerald-500/20 px-3 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">
          {t(`rarity.${definition.rarity}`)}
        </p>
        <div className="mt-4 max-w-[260px] text-center">
          <p className="font-display text-lg leading-snug font-bold tracking-tight text-white">
            {tAchievement("title")}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {tAchievement("description")}
          </p>
        </div>
      </div>

      <div className="relative z-10 mb-4 rounded-xl border border-emerald-500/10 bg-emerald-950/20 px-3 py-2.5 text-center">
        <p className="text-[10px] text-zinc-500">{t("share.card.earnedBy")}</p>
        <p className="mt-0.5 font-display text-sm font-bold text-emerald-300">
          {userName}
        </p>
      </div>

      <div className="relative z-10 border-t border-emerald-500/10 pt-4 text-center">
        <p className="text-[9px] uppercase tracking-wider text-emerald-400/80">
          {t("share.card.tagline")}
        </p>
        <p className="font-display text-xs font-bold text-zinc-300">
          {SITE_DOMAIN}
        </p>
      </div>
    </div>
  );
}
