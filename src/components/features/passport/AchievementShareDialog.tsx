"use client";

import { useLocale, useTranslations } from "next-intl";

import { ShareDialog } from "@/components/features/share/ShareDialog";
import { useAuth } from "@/components/providers/auth-provider";
import type { AchievementDefinition } from "@/types/gamification";

import { AchievementBadgeCard } from "./AchievementBadgeCard";

/** Mounted only after a click, so `window` is always available. */
export function AchievementShareDialog({
  definition,
  onClose,
}: {
  definition: AchievementDefinition;
  onClose: () => void;
}) {
  const t = useTranslations("passport");
  const tAchievements = useTranslations("gamification.achievements");
  const locale = useLocale();
  const { user } = useAuth();
  const title = tAchievements(`${definition.id}.title`);

  return (
    <ShareDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("share.achievementTitle")}
      hint={t("share.achievementHint")}
      payload={{
        url: `${window.location.origin}/${locale}/passport`,
        title,
        text: t("share.achievementText", { title }),
      }}
      downloadName={`eneden-${definition.id}`}
      card={
        <AchievementBadgeCard
          definition={definition}
          userName={user?.displayName || t("hero.explorerFallback")}
        />
      }
    />
  );
}
