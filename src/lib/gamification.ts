import {
  ACHIEVEMENTS,
  ECOSYSTEM_PLAYGROUND_STAMP,
  PERSONALITY_STAMP,
} from "@/data/gamification";
import type { GameType } from "@/types/game";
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

// Only historical underscore IDs need aliases. New Firestore slugs need no registry.
const LEGACY_ANIMAL_SLUG_ALIASES: Readonly<Record<string, string>> = {
  ca_cat: "ca-cat",
  lu_ot: "lu-ot",
  rai_ca: "rai-ca",
  ran_ho_mang: "ran-ho-mang",
  giang_sen: "giang-sen",
  co_oc: "co-oc",
  seu_dau_do: "seu-dau-do",
  bo_nong_chan_xam: "bo-nong-chan-xam",
};

const LEGACY_STAMP_ALIASES = {
  tarot_done: PERSONALITY_STAMP.id,
} as const;

const LEGACY_STAMP_PREFIXES = {
  quiz: "quiz_",
  matching: "matching_",
  explore: "explore_",
  share: "share_",
  sponsor: "sponsor_",
} as const;

const LEGACY_ANIMAL_STAMP_PREFIXES = Object.values(LEGACY_STAMP_PREFIXES);
const KNOWN_GAME_ID_PREFIXES = [
  "quiz_",
  "matching_",
  "puzzle_",
  "sort_",
  "typing_",
] as const;

export const canonicalizeStampId = (stampId: string): string => {
  const normalized = stampId.trim();

  if (!normalized) {
    return "";
  }

  const aliased =
    LEGACY_STAMP_ALIASES[normalized as keyof typeof LEGACY_STAMP_ALIASES] ??
    normalized;

  for (const prefix of LEGACY_ANIMAL_STAMP_PREFIXES) {
    if (!aliased.startsWith(prefix)) {
      continue;
    }

    const slug = getPassportAnimalSlug(aliased.slice(prefix.length));

    return slug ? `${prefix}${slug}` : aliased;
  }

  return aliased;
};

const isAnimalStampId = (stampId: string): boolean => {
  const normalized = stampId.trim();

  for (const prefix of LEGACY_ANIMAL_STAMP_PREFIXES) {
    if (!normalized.startsWith(prefix)) {
      continue;
    }

    return getPassportAnimalSlug(normalized.slice(prefix.length)) !== null;
  }

  return false;
};

export const isPassportStampId = (stampId: string): boolean => {
  const canonicalStampId = canonicalizeStampId(stampId);

  return (
    canonicalStampId === PERSONALITY_STAMP.id ||
    canonicalStampId === ECOSYSTEM_PLAYGROUND_STAMP.id ||
    isAnimalStampId(canonicalStampId)
  );
};

const canonicalizeCompatibleSlug = (value: string): string => {
  const normalized = value.trim();

  return normalized ? normalized.replaceAll("_", "-") : "";
};

const getPassportAnimalSlug = (value: string): string | null => {
  const trimmed = value.trim();
  const normalized = LEGACY_ANIMAL_SLUG_ALIASES[trimmed] ?? trimmed;

  // Structural validation only; this is not authorization or proof of completion.
  // UI actions receive animal slugs from the Firestore catalog. Preserve old IDs
  // independently of catalog availability or later removal of an animal.
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized) ? normalized : null;
};

export const isPassportAnimalSlug = (value: string): boolean =>
  getPassportAnimalSlug(value) !== null;

const canonicalizeTrackedAnimalSlug = (value: string): string => {
  const normalized = value.trim();

  if (!normalized) {
    return "";
  }

  return getPassportAnimalSlug(normalized) ?? normalized;
};

const canonicalizeTrackedGameId = (value: string): string => {
  const normalized = value.trim();

  if (!normalized) {
    return "";
  }

  for (const prefix of KNOWN_GAME_ID_PREFIXES) {
    if (!normalized.startsWith(prefix)) {
      continue;
    }

    const suffix = normalized.slice(prefix.length);
    const canonicalSlug = getPassportAnimalSlug(suffix);

    return canonicalSlug ? `${prefix}${canonicalSlug}` : normalized;
  }

  return normalized;
};

const isPassportGameId = (value: string): boolean => {
  const normalized = value.trim();
  if (
    /^animal-game:[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      normalized,
    )
  )
    return true;

  for (const prefix of KNOWN_GAME_ID_PREFIXES) {
    if (!normalized.startsWith(prefix)) {
      continue;
    }

    return getPassportAnimalSlug(normalized.slice(prefix.length)) !== null;
  }

  return false;
};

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

const normalizeStampArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") {
      continue;
    }

    const normalized = canonicalizeStampId(item);

    if (!normalized) {
      continue;
    }

    unique.add(normalized);
  }

  return sortStrings([...unique]);
};

const normalizeCanonicalizedStringArray = (
  value: unknown,
  canonicalize: (item: string) => string,
): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") {
      continue;
    }

    const normalized = canonicalize(item);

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
    completedGameIds: normalizeCanonicalizedStringArray(
      source.completedGameIds,
      canonicalizeTrackedGameId,
    ),
    exploredAnimalSlugs: normalizeCanonicalizedStringArray(
      source.exploredAnimalSlugs,
      canonicalizeTrackedAnimalSlug,
    ),
    exploredRegionSlugs: normalizeCanonicalizedStringArray(
      source.exploredRegionSlugs,
      canonicalizeCompatibleSlug,
    ),
    visitedParkSlugs: normalizeCanonicalizedStringArray(
      source.visitedParkSlugs,
      canonicalizeCompatibleSlug,
    ),
    sharedAnimalSlugs: normalizeCanonicalizedStringArray(
      source.sharedAnimalSlugs,
      canonicalizeTrackedAnimalSlug,
    ),
    sponsoredAnimalSlugs: normalizeCanonicalizedStringArray(
      source.sponsoredAnimalSlugs,
      canonicalizeTrackedAnimalSlug,
    ),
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
      return progress.trackedActions.completedGameIds.filter(isPassportGameId)
        .length;
    case "completed_personality_quiz":
      return progress.trackedActions.completedPersonalityQuiz ? 1 : 0;
    case "explored_animals":
      return progress.trackedActions.exploredAnimalSlugs.filter(
        isPassportAnimalSlug,
      ).length;
    case "explored_regions":
      return progress.trackedActions.exploredRegionSlugs.length;
    case "shared_animals":
      return progress.trackedActions.sharedAnimalSlugs.filter(
        isPassportAnimalSlug,
      ).length;
    case "sponsored_animals":
      return progress.trackedActions.sponsoredAnimalSlugs.filter(
        isPassportAnimalSlug,
      ).length;
    case "stamps_collected":
      return progress.stamps.filter(isPassportStampId).length;
    case "synced_passport":
      return progress.trackedActions.syncedPassport ? 1 : 0;
    case "visited_partner_parks":
      return progress.trackedActions.visitedParkSlugs.length;
  }
};

const unionArrays = (left: string[], right: string[]): string[] =>
  sortStrings([...new Set([...left, ...right].filter(Boolean))]);

const mergeTrackedActions = (
  left: TrackedActions,
  right: TrackedActions,
): TrackedActions => ({
  completedGameIds: unionArrays(left.completedGameIds, right.completedGameIds),
  exploredAnimalSlugs: unionArrays(
    left.exploredAnimalSlugs,
    right.exploredAnimalSlugs,
  ),
  exploredRegionSlugs: unionArrays(
    left.exploredRegionSlugs,
    right.exploredRegionSlugs,
  ),
  visitedParkSlugs: unionArrays(left.visitedParkSlugs, right.visitedParkSlugs),
  sharedAnimalSlugs: unionArrays(
    left.sharedAnimalSlugs,
    right.sharedAnimalSlugs,
  ),
  sponsoredAnimalSlugs: unionArrays(
    left.sponsoredAnimalSlugs,
    right.sponsoredAnimalSlugs,
  ),
  completedPersonalityQuiz:
    left.completedPersonalityQuiz || right.completedPersonalityQuiz,
  syncedPassport: left.syncedPassport || right.syncedPassport,
});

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

const getLegacyStampSlug = (stampId: string, prefix: string): string | null => {
  if (!stampId.startsWith(prefix)) {
    return null;
  }

  return getPassportAnimalSlug(stampId.slice(prefix.length));
};

const inferTrackedActionsFromLegacyStamps = (
  stamps: readonly string[],
): TrackedActions => {
  const inferred = createEmptyTrackedActions();

  for (const stampId of stamps) {
    const quizSlug = getLegacyStampSlug(stampId, LEGACY_STAMP_PREFIXES.quiz);

    if (quizSlug) {
      inferred.completedGameIds.push(stampId);
      inferred.exploredAnimalSlugs.push(quizSlug);
      continue;
    }

    const matchingSlug = getLegacyStampSlug(
      stampId,
      LEGACY_STAMP_PREFIXES.matching,
    );

    if (matchingSlug) {
      inferred.completedGameIds.push(stampId);
      inferred.exploredAnimalSlugs.push(matchingSlug);
      continue;
    }

    const exploredSlug = getLegacyStampSlug(
      stampId,
      LEGACY_STAMP_PREFIXES.explore,
    );

    if (exploredSlug) {
      inferred.exploredAnimalSlugs.push(exploredSlug);
      continue;
    }

    const sharedSlug = getLegacyStampSlug(stampId, LEGACY_STAMP_PREFIXES.share);

    if (sharedSlug) {
      inferred.sharedAnimalSlugs.push(sharedSlug);
      continue;
    }

    const sponsoredSlug = getLegacyStampSlug(
      stampId,
      LEGACY_STAMP_PREFIXES.sponsor,
    );

    if (sponsoredSlug) {
      inferred.sponsoredAnimalSlugs.push(sponsoredSlug);
      continue;
    }

    if (stampId === PERSONALITY_STAMP.id) {
      inferred.completedPersonalityQuiz = true;
    }
  }

  return normalizeTrackedActions(inferred);
};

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
  gameType: GameType,
  animalSlug: string,
  gameId?: string,
): string => {
  const slug = assertValidAnimalSlug(animalSlug);
  if (gameId !== undefined) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))
      throw new Error("Invalid game ID");
    return `animal-game:${slug}:${gameId}`;
  }
  return `${gameType}_${slug}`;
};

export const getPersonalityStampId = (): string => PERSONALITY_STAMP.id;

export const normalizeUserProgress = (
  value: unknown,
): UserGamificationProgress => {
  const source = isRecord(value) ? value : {};
  const stamps = normalizeStampArray(source.stamps);
  const trackedActions = mergeTrackedActions(
    normalizeTrackedActions(source.trackedActions),
    inferTrackedActionsFromLegacyStamps(stamps),
  );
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
    trackedActions: mergeTrackedActions(
      normalizedLocal.trackedActions,
      normalizedRemote.trackedActions,
    ),
  };

  return {
    ...merged,
    achievements: unionArrays(
      merged.achievements,
      deriveUnlockedAchievementIds(merged),
    ),
  };
};
