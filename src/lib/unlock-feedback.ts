import type { UnlockNotification } from "@/types/gamification";

export interface UnlockFeedbackCopy {
  title: string;
  description: string;
}

export const MAX_UNLOCK_FEEDBACK_LAYERS = 3;
export const getUnlockFeedbackStack = (
  queue: readonly UnlockNotification[],
  maxLayers = MAX_UNLOCK_FEEDBACK_LAYERS,
): UnlockNotification[] => {
  if (maxLayers <= 0) return [];
  return queue.slice(-maxLayers).reverse();
};

export const shouldPauseUnlockFeedback = ({
  activeUnlockId,
  focusedUnlockId,
  isHovered,
}: {
  activeUnlockId: string | undefined;
  focusedUnlockId: string | null;
  isHovered: boolean;
}): boolean =>
  isHovered ||
  (activeUnlockId !== undefined && focusedUnlockId === activeUnlockId);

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
