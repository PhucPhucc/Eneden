import { ACHIEVEMENTS, PERSONALITY_STAMP } from "@/data/gamification";
import type {
  AchievementMetric,
  AchievementProgress,
  TrackedActions,
  UserGamificationProgress,
} from "@/types/gamification";

const compareStrings = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

const sortStrings = (values: string[]): string[] =>
  [...values].sort(compareStrings);

const normalizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") {
      continue;
    }

    const normalized = item.trim();

    if (!normalized) {
      continue;
    }

    unique.add(normalized);
  }

  return sortStrings([...unique]);
};

const normalizeLegacyAchievementArray = (value: unknown): string[] =>
  normalizeStringArray(value);

const normalizeBoolean = (value: unknown): boolean => value === true;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const normalizeTrackedActions = (value: unknown): TrackedActions => {
  const source = isRecord(value) ? value : {};

  return {
    completedGameIds: normalizeStringArray(source.completedGameIds),
    exploredAnimalSlugs: normalizeStringArray(source.exploredAnimalSlugs),
    exploredRegionSlugs: normalizeStringArray(source.exploredRegionSlugs),
    visitedParkSlugs: normalizeStringArray(source.visitedParkSlugs),
    sharedAnimalSlugs: normalizeStringArray(source.sharedAnimalSlugs),
    sponsoredAnimalSlugs: normalizeStringArray(source.sponsoredAnimalSlugs),
    completedPersonalityQuiz: normalizeBoolean(source.completedPersonalityQuiz),
    syncedPassport: normalizeBoolean(source.syncedPassport),
  };
};

const getMetricValue = (
  metric: AchievementMetric,
  progress: UserGamificationProgress,
): number => {
  switch (metric) {
    case "completed_games":
      return progress.trackedActions.completedGameIds.length;
    case "completed_personality_quiz":
      return progress.trackedActions.completedPersonalityQuiz ? 1 : 0;
    case "explored_animals":
      return progress.trackedActions.exploredAnimalSlugs.length;
    case "explored_regions":
      return progress.trackedActions.exploredRegionSlugs.length;
    case "shared_animals":
      return progress.trackedActions.sharedAnimalSlugs.length;
    case "sponsored_animals":
      return progress.trackedActions.sponsoredAnimalSlugs.length;
    case "stamps_collected":
      return progress.stamps.length;
    case "synced_passport":
      return progress.trackedActions.syncedPassport ? 1 : 0;
    case "visited_partner_parks":
      return progress.trackedActions.visitedParkSlugs.length;
  }
};

const unionArrays = (left: string[], right: string[]): string[] =>
  sortStrings([...new Set([...left, ...right].filter(Boolean))]);

type ReadonlyTrackedActions = {
  readonly completedGameIds: readonly string[];
  readonly exploredAnimalSlugs: readonly string[];
  readonly exploredRegionSlugs: readonly string[];
  readonly visitedParkSlugs: readonly string[];
  readonly sharedAnimalSlugs: readonly string[];
  readonly sponsoredAnimalSlugs: readonly string[];
  readonly completedPersonalityQuiz: boolean;
  readonly syncedPassport: boolean;
};

const FROZEN_EMPTY_TRACKED_ACTIONS: ReadonlyTrackedActions = Object.freeze({
  completedGameIds: Object.freeze([] as string[]),
  exploredAnimalSlugs: Object.freeze([] as string[]),
  exploredRegionSlugs: Object.freeze([] as string[]),
  visitedParkSlugs: Object.freeze([] as string[]),
  sharedAnimalSlugs: Object.freeze([] as string[]),
  sponsoredAnimalSlugs: Object.freeze([] as string[]),
  completedPersonalityQuiz: false,
  syncedPassport: false,
});

export const createEmptyTrackedActions = (): TrackedActions => ({
  completedGameIds: [],
  exploredAnimalSlugs: [],
  exploredRegionSlugs: [],
  visitedParkSlugs: [],
  sharedAnimalSlugs: [],
  sponsoredAnimalSlugs: [],
  completedPersonalityQuiz: false,
  syncedPassport: false,
});

export const EMPTY_TRACKED_ACTIONS = FROZEN_EMPTY_TRACKED_ACTIONS;

const assertValidAnimalSlug = (animalSlug: string): string => {
  const trimmedSlug = animalSlug.trim();

  if (!trimmedSlug) {
    throw new Error("animalSlug must be a non-empty string");
  }

  return trimmedSlug;
};

export const buildAnimalStampId = (
  source: "quiz" | "matching" | "explore" | "share" | "sponsor",
  animalSlug: string,
): string => `${source}_${assertValidAnimalSlug(animalSlug)}`;

export const buildGameId = (
  gameType: "quiz" | "matching" | "puzzle" | "sort",
  animalSlug: string,
): string => `${gameType}_${assertValidAnimalSlug(animalSlug)}`;

export const getPersonalityStampId = (): string => PERSONALITY_STAMP.id;

export const normalizeUserProgress = (
  value: unknown,
): UserGamificationProgress => {
  const source = isRecord(value) ? value : {};
  const trackedActions = normalizeTrackedActions(source.trackedActions);
  const stamps = normalizeStringArray(source.stamps);
  const achievements = unionArrays(
    normalizeStringArray(source.achievements),
    normalizeLegacyAchievementArray(source.achievementIds),
  );
  const discountCodes = normalizeStringArray(source.discountCodes);

  const normalized: UserGamificationProgress = {
    stamps,
    achievements,
    discountCodes,
    trackedActions,
  };

  return {
    ...normalized,
    achievements: unionArrays(
      normalized.achievements,
      deriveUnlockedAchievementIds(normalized),
    ),
  };
};

export const deriveAchievementProgress = (
  progress: UserGamificationProgress,
): AchievementProgress[] =>
  ACHIEVEMENTS.map((achievement) => {
    const current = getMetricValue(achievement.metric, progress);

    return {
      definition: achievement,
      current,
      target: achievement.target,
      unlocked: current >= achievement.target,
    };
  });

export const deriveUnlockedAchievementIds = (
  progress: UserGamificationProgress,
): string[] =>
  deriveAchievementProgress(progress)
    .filter((achievement) => achievement.unlocked)
    .map((achievement) => achievement.definition.id);

export const mergeUserProgress = (
  local: UserGamificationProgress,
  remote: UserGamificationProgress,
): UserGamificationProgress => {
  const normalizedLocal = normalizeUserProgress(local);
  const normalizedRemote = normalizeUserProgress(remote);

  const merged: UserGamificationProgress = {
    stamps: unionArrays(normalizedLocal.stamps, normalizedRemote.stamps),
    achievements: unionArrays(
      normalizedLocal.achievements,
      normalizedRemote.achievements,
    ),
    discountCodes: unionArrays(
      normalizedLocal.discountCodes,
      normalizedRemote.discountCodes,
    ),
    trackedActions: {
      completedGameIds: unionArrays(
        normalizedLocal.trackedActions.completedGameIds,
        normalizedRemote.trackedActions.completedGameIds,
      ),
      exploredAnimalSlugs: unionArrays(
        normalizedLocal.trackedActions.exploredAnimalSlugs,
        normalizedRemote.trackedActions.exploredAnimalSlugs,
      ),
      exploredRegionSlugs: unionArrays(
        normalizedLocal.trackedActions.exploredRegionSlugs,
        normalizedRemote.trackedActions.exploredRegionSlugs,
      ),
      visitedParkSlugs: unionArrays(
        normalizedLocal.trackedActions.visitedParkSlugs,
        normalizedRemote.trackedActions.visitedParkSlugs,
      ),
      sharedAnimalSlugs: unionArrays(
        normalizedLocal.trackedActions.sharedAnimalSlugs,
        normalizedRemote.trackedActions.sharedAnimalSlugs,
      ),
      sponsoredAnimalSlugs: unionArrays(
        normalizedLocal.trackedActions.sponsoredAnimalSlugs,
        normalizedRemote.trackedActions.sponsoredAnimalSlugs,
      ),
      completedPersonalityQuiz:
        normalizedLocal.trackedActions.completedPersonalityQuiz ||
        normalizedRemote.trackedActions.completedPersonalityQuiz,
      syncedPassport:
        normalizedLocal.trackedActions.syncedPassport ||
        normalizedRemote.trackedActions.syncedPassport,
    },
  };

  return {
    ...merged,
    achievements: unionArrays(
      merged.achievements,
      deriveUnlockedAchievementIds(merged),
    ),
  };
};
