import {
  deriveAchievementProgress,
  normalizeUserProgress,
} from "@/lib/gamification";
import type {
  AchievementCategory,
  AchievementProgress,
  TrackedActions,
  UserGamificationProgress,
} from "@/types/gamification";

export const PASSPORT_ACHIEVEMENT_CATEGORIES = [
  "learning",
  "exploration",
  "conservation",
  "community",
] as const satisfies readonly AchievementCategory[];

export interface PassportStats {
  stamps: number;
  achievements: number;
  actions: number;
}

export type PassportAchievementGroups = Record<
  (typeof PASSPORT_ACHIEVEMENT_CATEGORIES)[number],
  AchievementProgress[]
>;

export const getTrackedActionCount = (trackedActions: TrackedActions): number =>
  trackedActions.completedGameIds.length +
  trackedActions.exploredAnimalSlugs.length +
  trackedActions.exploredRegionSlugs.length +
  trackedActions.visitedParkSlugs.length +
  trackedActions.sharedAnimalSlugs.length +
  trackedActions.sponsoredAnimalSlugs.length +
  Number(trackedActions.completedPersonalityQuiz) +
  Number(trackedActions.syncedPassport);

export const getPassportStats = (
  progress: UserGamificationProgress,
): PassportStats => {
  const normalized = normalizeUserProgress(progress);

  return {
    stamps: normalized.stamps.length,
    achievements: normalized.achievements.length,
    actions: getTrackedActionCount(normalized.trackedActions),
  };
};

export const getPassportAchievementGroups = (
  progress: UserGamificationProgress,
): PassportAchievementGroups => {
  const groups: PassportAchievementGroups = {
    learning: [],
    exploration: [],
    conservation: [],
    community: [],
  };

  for (const achievement of deriveAchievementProgress(
    normalizeUserProgress(progress),
  )) {
    groups[achievement.definition.category].push(achievement);
  }

  return groups;
};
