import { Share2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  groupAchievements,
  PASSPORT_ACHIEVEMENT_CATEGORIES,
  type PassportDashboard,
} from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";
import type {
  AchievementCategory,
  AchievementDefinition,
  AchievementProgress,
} from "@/types/gamification";

const categoryTone: Record<AchievementCategory, string> = {
  learning: "bg-accent/10 text-accent ring-accent/15",
  exploration: "bg-primary/10 text-primary ring-primary/15",
  conservation: "bg-destructive/10 text-destructive ring-destructive/15",
  community: "bg-secondary/40 text-secondary-foreground ring-secondary/50",
};

const rarityTone = {
  common: "border-border bg-muted text-muted-foreground",
  rare: "border-primary/25 bg-primary/10 text-primary",
  epic: "border-accent/35 bg-accent/15 text-accent",
} as const;

function AchievementRow({
  item,
  onShare,
}: {
  item: AchievementProgress;
  onShare: (definition: AchievementDefinition) => void;
}) {
  const t = useTranslations("passport");
  const tAchievement = useTranslations(
    `gamification.achievements.${item.definition.id}`,
  );
  const title = tAchievement("title");

  return (
    <article className="rounded-2xl border border-border bg-background/75 p-4 ring-1 ring-white/5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl text-xl",
            item.unlocked ? "bg-accent/15" : "bg-muted opacity-50 grayscale",
          )}
        >
          {item.definition.emoji}
        </span>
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
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 font-body text-[11px] font-medium",
                item.unlocked
                  ? "border-accent/20 bg-accent/10 text-accent"
                  : "border-border text-muted-foreground",
              )}
            >
              {item.unlocked
                ? t("achievements.unlocked")
                : t("achievements.locked")}
            </span>
            {item.unlocked ? (
              <button
                type="button"
                onClick={() => onShare(item.definition)}
                aria-label={t("achievements.share")}
                title={t("achievements.share")}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Share2Icon className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </div>
          <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
            {tAchievement("description")}
          </p>
          <progress
            aria-label={t("achievements.progressLabel", { title })}
            className="mt-4 h-2 w-full overflow-hidden rounded-full accent-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
            value={
              item.unlocked ? item.target : Math.min(item.current, item.target)
            }
            max={Math.max(item.target, 1)}
          />
          <p className="mt-2 font-body text-xs text-muted-foreground tabular-nums">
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

export function AchievementsTab({
  dashboard,
  onShare,
}: {
  dashboard: PassportDashboard;
  onShare: (definition: AchievementDefinition) => void;
}) {
  const t = useTranslations("passport");
  const groups = groupAchievements(dashboard.achievements);

  return (
    <div>
      <div className="max-w-3xl">
        <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
          {t("achievements.title")}
        </h2>
        <p className="mt-3 font-body text-sm font-light leading-relaxed text-muted-foreground md:text-base">
          {t("achievements.description")}
        </p>
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {PASSPORT_ACHIEVEMENT_CATEGORIES.map((category) => (
          <section
            key={category}
            className="h-full rounded-3xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur md:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl text-foreground">
                {t(`categories.${category}`)}
              </h3>
              <span
                className={`rounded-full px-3 py-1 font-body text-xs font-medium tabular-nums ring-1 ${categoryTone[category]}`}
              >
                {groups[category].filter((item) => item.unlocked).length}/
                {groups[category].length}
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {groups[category].map((item) => (
                <AchievementRow
                  key={item.definition.id}
                  item={item}
                  onShare={onShare}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
