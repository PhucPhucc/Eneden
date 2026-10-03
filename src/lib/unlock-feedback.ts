import type { PassportTab } from "@/lib/passport-dashboard";
import type { UnlockNotification } from "@/types/gamification";

/** Message keys (under `gamification`) and values for one unlock. */
export interface UnlockFeedbackMessage {
  titleKey: string;
  descriptionKey: string;
  /** Localized catalog name; null when the action carried none. */
  name: string | null;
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

export const getUnlockFeedbackMessage = (
  unlock: UnlockNotification,
  locale: string,
): UnlockFeedbackMessage => {
  if (unlock.type === "achievement") {
    return {
      titleKey: `achievements.${unlock.achievementId}.title`,
      descriptionKey: `achievements.${unlock.achievementId}.description`,
      name: null,
    };
  }

  return {
    titleKey: `stamps.${unlock.kind}.title`,
    descriptionKey: `stamps.${unlock.kind}.description`,
    name: unlock.name
      ? locale === "vi"
        ? unlock.name.vi
        : unlock.name.en
      : null,
  };
};

const unlockTab = (unlock: UnlockNotification): PassportTab =>
  unlock.type === "achievement"
    ? "achievements"
    : unlock.kind === "park" || unlock.kind === "region"
      ? "visas"
      : unlock.kind === "personality" || unlock.kind === "ecosystem"
        ? "achievements"
        : "species";

/** Opens the passport on the tab that shows this unlock. */
export const getUnlockFeedbackHref = (
  unlock: UnlockNotification,
  locale: string,
): string => `/${locale}/passport?tab=${unlockTab(unlock)}#passport-tabs`;
