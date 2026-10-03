"use client";

import { useTranslations } from "next-intl";

import type { PassportShareSummary } from "@/lib/passport-dashboard";

const SITE_DOMAIN = "eneden.id.vn";

/** 9:16 share image built from real passport progress. */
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
    <div className="relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-[#06140b] via-[#020704] to-[#06140b] p-6 text-white shadow-2xl">
      <div className="absolute -top-12 -right-12 size-40 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 size-40 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10 text-center">
        <p className="font-display text-xs font-bold uppercase tracking-widest text-emerald-400">
          {t("share.card.brand")}
        </p>
        <p className="mt-1 font-display text-xl font-bold tracking-tight text-white">
          {t("share.card.heading")}
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/60 px-3 py-0.5 text-[10px] text-emerald-300">
          {t("hero.rankLabel")}
          {": "}
          <span className="font-bold uppercase tracking-wider">
            {t(`ranks.${summary.rank}`)}
          </span>
        </p>
      </div>

      <div className="relative z-10 rounded-2xl border border-emerald-500/10 bg-emerald-950/20 p-3 text-center">
        <p className="text-[11px] text-zinc-400">{t("share.card.explorer")}</p>
        <p className="font-display text-base font-bold text-emerald-100">
          {userName}
        </p>
        <p className="mt-2 font-display text-4xl font-bold text-emerald-300 tabular-nums">
          {t("hero.completion", { percent: summary.percent })}
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-zinc-400">{stat.label}</dt>
              <dd className="font-bold text-cyan-300 tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-center gap-2 py-4">
        <p className="text-center text-[10px] uppercase tracking-wider text-emerald-400/80">
          {t("share.card.highlights")}
        </p>
        {summary.highlights.length ? (
          summary.highlights.map((definition) => (
            <div
              key={definition.id}
              className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/40 p-2.5"
            >
              <span aria-hidden className="text-xl">
                {definition.emoji}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  {tAchievements(`${definition.id}.title`)}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[10px] text-zinc-400">
                  {tAchievements(`${definition.id}.description`)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-xs text-zinc-500">
            {t("share.card.noHighlights")}
          </p>
        )}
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
