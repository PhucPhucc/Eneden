import { Share2Icon, TrophyIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  ChapterHeading,
  Chip,
  DASHED_RULE,
  JournalHeading,
  PaperCard,
  ProgressBar,
  StickerIconButton,
} from "@/components/ui/journal";
import {
  groupAchievements,
  PASSPORT_ACHIEVEMENT_CATEGORIES,
  type PassportDashboard,
} from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";
import type {
  AchievementDefinition,
  AchievementProgress,
} from "@/types/gamification";

const RARITY_TONE = {
  common: "border-paper-edge text-ink/70",
  rare: "border-primary text-primary",
  epic: "border-stamp text-stamp",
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
    <li
      className={cn(
        "flex items-start gap-3 border-b-2 py-4 last:border-0",
        DASHED_RULE,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 text-xl",
          item.unlocked
            ? "-rotate-6 border-ink bg-accent"
            : "border-dashed border-paper-edge bg-paper opacity-60 grayscale",
        )}
      >
        {item.definition.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold text-ink">{title}</h4>
          <span
            className={cn(
              "font-cute rounded-full border-2 px-2 text-xs font-bold",
              RARITY_TONE[item.definition.rarity],
            )}
          >
            {t(`rarity.${item.definition.rarity}`)}
          </span>
          {item.unlocked ? (
            <span className="font-cute text-xs font-bold tracking-wide text-stamp uppercase">
              {t("achievements.unlocked")}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-ink/70">
          {tAchievement("description")}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar
            value={
              item.unlocked ? item.target : Math.min(item.current, item.target)
            }
            max={Math.max(item.target, 1)}
            label={t("achievements.progressLabel", { title })}
            className="w-full max-w-48"
          />
          <span className="font-cute text-xs font-semibold text-ink/70 tabular-nums">
            {t("achievements.progressCount", {
              current: item.current,
              target: item.target,
            })}
          </span>
        </div>
      </div>
      {item.unlocked ? (
        <StickerIconButton
          type="button"
          size="sm"
          onClick={() => onShare(item.definition)}
          aria-label={t("achievements.share")}
          title={t("achievements.share")}
        >
          <Share2Icon className="size-4" aria-hidden />
        </StickerIconButton>
      ) : null}
    </li>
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
      <ChapterHeading
        id="passport-achievements-heading"
        icon={TrophyIcon}
        title={t("achievements.title")}
        hint={t("achievements.description")}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        {PASSPORT_ACHIEVEMENT_CATEGORIES.map((category) => (
          <PaperCard
            key={category}
            shadow="md"
            className="h-full px-5 pt-5 pb-1 md:px-6 md:pt-6"
          >
            <section aria-label={t(`categories.${category}`)}>
              <div className="flex items-center justify-between gap-4">
                <JournalHeading level={3} size="card">
                  {t(`categories.${category}`)}
                </JournalHeading>
                <Chip variant="solid">
                  {t("stats.value", {
                    value: groups[category].filter((item) => item.unlocked)
                      .length,
                    total: groups[category].length,
                  })}
                </Chip>
              </div>
              <ul className="mt-2">
                {groups[category].map((item) => (
                  <AchievementRow
                    key={item.definition.id}
                    item={item}
                    onShare={onShare}
                  />
                ))}
              </ul>
            </section>
          </PaperCard>
        ))}
      </div>
    </div>
  );
}
