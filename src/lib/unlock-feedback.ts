import type { UnlockNotification } from "@/types/gamification";

export interface UnlockFeedbackCopy {
  title: string;
  description: string;
}

export const shouldUseMajorUnlockOverlay = (
  unlock: UnlockNotification,
): boolean =>
  unlock.type === "achievement" &&
  (unlock.rarity === "rare" || unlock.rarity === "epic");

export const getUnlockFeedbackCopy = (
  unlock: UnlockNotification,
  locale: string,
): UnlockFeedbackCopy => ({
  title: locale === "vi" ? unlock.titleVi : unlock.titleEn,
  description: locale === "vi" ? unlock.descriptionVi : unlock.descriptionEn,
});
