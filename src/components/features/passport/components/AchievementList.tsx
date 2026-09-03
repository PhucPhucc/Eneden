import { AwardIcon, Share2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

import type {
  AchievementCategory,
  AchievementProgress,
} from "@/types/gamification";

import { Reveal } from "./Reveal";

export const categoryTone: Record<AchievementCategory, string> = {
  learning: "bg-accent/10 text-accent ring-accent/15",
  exploration: "bg-primary/10 text-primary ring-primary/15",
  conservation: "bg-destructive/10 text-destructive ring-destructive/15",
  community: "bg-secondary/40 text-secondary-foreground ring-secondary/50",
};

export const rarityTone = {
  common: "border-border bg-muted text-muted-foreground",
  rare: "border-primary/25 bg-primary/10 text-primary",
  epic: "border-accent/35 bg-accent/15 text-accent",
} as const;

export function AchievementRow({
  item,
  isVietnamese,
  onShare,
}: {
  item: AchievementProgress;
  isVietnamese: boolean;
  onShare?: (item: AchievementProgress) => void;
}) {
  const t = useTranslations("passport");
  const title = isVietnamese
    ? item.definition.titleVi
    : item.definition.titleEn;
  const description = isVietnamese
    ? item.definition.descriptionVi
    : item.definition.descriptionEn;
  const progressValue = Math.min(item.current, item.target);

  return (
    <article className="rounded-2xl border border-border bg-background/75 p-4 ring-1 ring-white/5">
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ${
            item.unlocked
              ? "bg-accent/15 text-accent"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <AwardIcon size={18} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-body text-sm font-medium text-foreground">
              {title}
            </h4>
            <span
              className={`rounded-full border px-2 py-0.5 font-body text-[11px] font-medium ${rarityTone[item.definition.rarity]}`}
            >
              {t(`rarity.${item.definition.rarity}`)}
            </span>
            {item.unlocked ? (
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-accent/20 bg-accent/10 px-2 py-0.5 font-body text-[11px] font-medium text-accent">
                  {t("achievements.unlocked")}
                </span>
                {onShare && (
                  <button
                    type="button"
                    onClick={() => onShare(item)}
                    className="inline-flex items-center justify-center rounded-full bg-accent/10 border border-accent/20 p-1 text-accent hover:bg-accent/20 transition-colors cursor-pointer"
                    title={t("share")}
                  >
                    <Share2Icon size={11} strokeWidth={1.8} />
                  </button>
                )}
              </div>
            ) : null}
          </div>
          <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
            {description}
          </p>
          <progress
            aria-label={t("achievements.progressLabel", { title })}
            className="mt-4 h-2 w-full overflow-hidden rounded-full accent-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
            value={progressValue}
            max={item.target}
          />
          <p className="mt-2 font-body text-xs text-muted-foreground">
            {t("achievements.progressCount", {
              current: item.current,
              target: item.target,
            })}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AchievementList({
  categories,
  achievementGroups,
  isVietnamese,
  onShareAchievement,
}: {
  categories: readonly AchievementCategory[];
  achievementGroups: Record<AchievementCategory, AchievementProgress[]>;
  isVietnamese: boolean;
  onShareAchievement: (item: AchievementProgress) => void;
}) {
  const t = useTranslations("passport");

  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      {categories.map((category, index) => (
        <Reveal key={category} delay={index * 0.04}>
          <article className="h-full rounded-3xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur md:p-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl text-foreground">
                {t(`categories.${category}`)}
              </h3>
              <span
                className={`rounded-full px-3 py-1 font-body text-xs font-medium ring-1 ${categoryTone[category]}`}
              >
                {
                  achievementGroups[category].filter((item) => item.unlocked)
                    .length
                }
                /{achievementGroups[category].length}
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {achievementGroups[category].map((item) => (
                <AchievementRow
                  key={item.definition.id}
                  item={item}
                  isVietnamese={isVietnamese}
                  onShare={onShareAchievement}
                />
              ))}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
