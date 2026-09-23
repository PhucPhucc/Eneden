import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  ACHIEVEMENTS,
  ECOSYSTEM_PLAYGROUND_STAMP,
  PERSONALITY_STAMP,
  STAMP_TEMPLATES,
} from "@/data/gamification";
import {
  buildAnimalStampId,
  buildGameId,
  canonicalizeStampId,
  createEmptyTrackedActions,
  getPersonalityStampId,
  isPassportStampId,
  mergeUserProgress,
  normalizeUserProgress,
} from "@/lib/gamification";
import type { GameType } from "@/types/game";
import type {
  StampSourceType,
  TrackedActions,
  UnlockNotification,
  UserGamificationProgress,
} from "@/types/gamification";

type SyncStatus = "idle" | "syncing" | "synced" | "error";

interface CompleteAnimalGameInput {
  animalSlug: string;
  gameType: GameType;
  gameId?: string;
}

interface UserStoreState {
  stamps: string[];
  achievements: string[];
  trackedActions: TrackedActions;
  discountCodes: string[];
  syncStatus: SyncStatus;
  syncError: string | null;
  unlockQueue: UnlockNotification[];
  addStamp: (stampId: string) => void;
  addDiscountCode: (code: string) => void;
  hasStamp: (stampId: string) => boolean;
  completeAnimalGame: (input: CompleteAnimalGameInput) => void;
  completePersonalityQuiz: () => void;
  completeEcosystemPlayground: () => void;
  trackAnimalExplored: (animalSlug: string) => void;
  trackRegionExplored: (regionSlug: string) => void;
  trackPartnerParkVisited: (parkSlug: string) => void;
  trackAnimalShared: (animalSlug: string) => void;
  trackAnimalSponsored: (animalSlug: string) => void;
  trackPassportSynced: () => void;
  replaceProgress: (progress: UserGamificationProgress) => void;
  setSyncStatus: (status: SyncStatus, error?: string) => void;
  dismissUnlock: (id: string) => void;
}

type PersistedUserStoreState = Pick<
  UserStoreState,
  "stamps" | "achievements" | "trackedActions" | "discountCodes"
>;

const DEFAULT_PERSISTED_STATE: PersistedUserStoreState = {
  stamps: [],
  achievements: [],
  trackedActions: createEmptyTrackedActions(),
  discountCodes: [],
};

const DEFAULT_RUNTIME_STATE = {
  syncStatus: "idle" as SyncStatus,
  syncError: null as string | null,
  unlockQueue: [] as UnlockNotification[],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const appendUnique = (existing: string[], values: string[]): string[] => {
  const seen = new Set(existing);
  const result = [...existing];

  for (const value of values) {
    const normalized = value.trim();

    if (!normalized || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    result.push(normalized);
  }

  return result;
};

const normalizePersistedState = (value: unknown): PersistedUserStoreState => {
  const normalized = normalizeUserProgress(value);

  return {
    stamps: normalized.stamps,
    achievements: normalized.achievements,
    trackedActions: normalized.trackedActions,
    discountCodes: normalized.discountCodes,
  };
};

const toGamificationProgress = (
  state: Pick<
    UserStoreState,
    "stamps" | "achievements" | "trackedActions" | "discountCodes"
  >,
): UserGamificationProgress => ({
  stamps: state.stamps,
  achievements: state.achievements,
  trackedActions: state.trackedActions,
  discountCodes: state.discountCodes,
});

const STAMP_PREFIX_TO_SOURCE_TYPE: Record<string, StampSourceType> = {
  quiz_: "quiz",
  matching_: "matching",
  explore_: "explore",
  share_: "share",
  sponsor_: "sponsor",
};

const HUMANIZE_STAMP_SLUG_PATTERN = /[-_]+/g;

const humanizeStampSlug = (slug: string): string =>
  slug.trim().replace(HUMANIZE_STAMP_SLUG_PATTERN, " ").replace(/\s+/g, " ");

const resolveAnimalStampSourceType = (
  stampId: string,
): Exclude<StampSourceType, "personality_quiz"> | null => {
  for (const [prefix, sourceType] of Object.entries(
    STAMP_PREFIX_TO_SOURCE_TYPE,
  )) {
    if (stampId.startsWith(prefix)) {
      return sourceType as Exclude<StampSourceType, "personality_quiz">;
    }
  }

  return null;
};

const buildStampNotification = (stampId: string): UnlockNotification | null => {
  if (stampId === PERSONALITY_STAMP.id) {
    return {
      type: "stamp",
      id: stampId,
      titleVi: PERSONALITY_STAMP.titleVi,
      titleEn: PERSONALITY_STAMP.titleEn,
      descriptionVi: PERSONALITY_STAMP.descriptionVi,
      descriptionEn: PERSONALITY_STAMP.descriptionEn,
    };
  }

  if (stampId === ECOSYSTEM_PLAYGROUND_STAMP.id) {
    return {
      type: "stamp",
      id: stampId,
      titleVi: ECOSYSTEM_PLAYGROUND_STAMP.titleVi,
      titleEn: ECOSYSTEM_PLAYGROUND_STAMP.titleEn,
      descriptionVi: ECOSYSTEM_PLAYGROUND_STAMP.descriptionVi,
      descriptionEn: ECOSYSTEM_PLAYGROUND_STAMP.descriptionEn,
    };
  }

  if (!isPassportStampId(stampId)) {
    return null;
  }

  const sourceType = resolveAnimalStampSourceType(stampId);

  if (sourceType) {
    const template = STAMP_TEMPLATES[sourceType];
    const slug = stampId.slice(`${sourceType}_`.length);
    const animal = humanizeStampSlug(slug);
    const replacements = {
      "{animal}": animal || "loai dong vat nay",
      "{animalEn}": animal || "this animal",
    };

    return {
      type: "stamp",
      id: stampId,
      titleVi: template.titleVi,
      titleEn: template.titleEn,
      descriptionVi: template.descriptionVi.replaceAll(
        "{animal}",
        replacements["{animal}"],
      ),
      descriptionEn: template.descriptionEn.replaceAll(
        "{animal}",
        replacements["{animalEn}"],
      ),
    };
  }

  return null;
};

const buildAchievementNotification = (
  achievementId: string,
): UnlockNotification => {
  const definition = ACHIEVEMENTS.find(
    (achievement) => achievement.id === achievementId,
  );

  if (!definition) {
    return {
      type: "achievement",
      id: achievementId,
      titleVi: "Thành tích mới đã mở khóa",
      titleEn: "Achievement unlocked",
      descriptionVi: `Bạn vừa mở khóa thành tích ${achievementId}.`,
      descriptionEn: `You just unlocked the ${achievementId} achievement.`,
    };
  }

  return {
    type: "achievement",
    id: achievementId,
    rarity: definition.rarity,
    titleVi: definition.titleVi,
    titleEn: definition.titleEn,
    descriptionVi: definition.descriptionVi,
    descriptionEn: definition.descriptionEn,
  };
};

const queueUnlocks = (
  existingQueue: UnlockNotification[],
  stampIds: string[],
  achievementIds: string[],
): UnlockNotification[] => [
  ...existingQueue,
  ...stampIds
    .map(buildStampNotification)
    .filter((unlock): unlock is UnlockNotification => unlock !== null),
  ...achievementIds.map(buildAchievementNotification),
];

const getGameCompletionStampId = (
  animalSlug: string,
  gameType: GameType,
): string | null => {
  if (gameType === "matching") {
    return buildAnimalStampId("matching", animalSlug);
  }

  if (gameType === "quiz") {
    return buildAnimalStampId("quiz", animalSlug);
  }

  if (gameType === "typing") {
    // Typing uses the matching stamp prefix (shared stamp pool, no new source type needed)
    return buildAnimalStampId("matching", animalSlug);
  }

  return null;
};

const applyProgressUpdate = (
  state: UserStoreState,
  updater: (progress: UserGamificationProgress) => UserGamificationProgress,
): Pick<
  UserStoreState,
  "stamps" | "achievements" | "trackedActions" | "unlockQueue"
> => {
  const currentProgress = toGamificationProgress(state);
  const nextProgress = normalizeUserProgress(updater(currentProgress));
  const newStampIds = nextProgress.stamps.filter(
    (stampId) => !state.stamps.includes(stampId),
  );
  const newAchievementIds = nextProgress.achievements.filter(
    (achievementId) => !state.achievements.includes(achievementId),
  );

  return {
    stamps: nextProgress.stamps,
    achievements: appendUnique(state.achievements, newAchievementIds),
    trackedActions: nextProgress.trackedActions,
    unlockQueue: queueUnlocks(
      state.unlockQueue,
      newStampIds,
      newAchievementIds,
    ),
  };
};

export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED_STATE,
      ...DEFAULT_RUNTIME_STATE,
      addStamp: (stampId) =>
        set((state) => {
          const canonicalStampId = canonicalizeStampId(stampId);

          if (!canonicalStampId || state.stamps.includes(canonicalStampId)) {
            return state;
          }

          return {
            ...state,
            ...applyProgressUpdate(state, (progress) => ({
              ...progress,
              stamps: [...progress.stamps, canonicalStampId],
            })),
          };
        }),
      addDiscountCode: (code) =>
        set((state) => ({
          discountCodes: state.discountCodes.includes(code)
            ? state.discountCodes
            : [...state.discountCodes, code],
        })),
      hasStamp: (stampId) => {
        const canonicalStampId = canonicalizeStampId(stampId);

        return canonicalStampId
          ? get().stamps.includes(canonicalStampId)
          : false;
      },
      completeAnimalGame: ({ animalSlug, gameType, gameId: instanceId }) =>
        set((state) => {
          const gameId = buildGameId(gameType, animalSlug, instanceId);
          const stampId = getGameCompletionStampId(animalSlug, gameType);

          return {
            ...state,
            ...applyProgressUpdate(state, (progress) => ({
              ...progress,
              stamps: stampId ? [...progress.stamps, stampId] : progress.stamps,
              trackedActions: {
                ...progress.trackedActions,
                completedGameIds: [
                  ...progress.trackedActions.completedGameIds,
                  gameId,
                ],
                exploredAnimalSlugs: [
                  ...progress.trackedActions.exploredAnimalSlugs,
                  animalSlug,
                ],
              },
            })),
          };
        }),
      completePersonalityQuiz: () =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            stamps: [...progress.stamps, getPersonalityStampId()],
            trackedActions: {
              ...progress.trackedActions,
              completedPersonalityQuiz: true,
            },
          })),
        })),
      completeEcosystemPlayground: () =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            stamps: [...progress.stamps, ECOSYSTEM_PLAYGROUND_STAMP.id],
            trackedActions: {
              ...progress.trackedActions,
              visitedParkSlugs: [
                ...progress.trackedActions.visitedParkSlugs,
                "tram-chim",
              ],
            },
          })),
        })),
      trackAnimalExplored: (animalSlug) =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            stamps: [
              ...progress.stamps,
              buildAnimalStampId("explore", animalSlug),
            ],
            trackedActions: {
              ...progress.trackedActions,
              exploredAnimalSlugs: [
                ...progress.trackedActions.exploredAnimalSlugs,
                animalSlug,
              ],
            },
          })),
        })),
      trackRegionExplored: (regionSlug) =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            trackedActions: {
              ...progress.trackedActions,
              exploredRegionSlugs: [
                ...progress.trackedActions.exploredRegionSlugs,
                regionSlug,
              ],
            },
          })),
        })),
      trackPartnerParkVisited: (parkSlug) =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            trackedActions: {
              ...progress.trackedActions,
              visitedParkSlugs: [
                ...progress.trackedActions.visitedParkSlugs,
                parkSlug,
              ],
            },
          })),
        })),
      trackAnimalShared: (animalSlug) =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            stamps: [
              ...progress.stamps,
              buildAnimalStampId("share", animalSlug),
            ],
            trackedActions: {
              ...progress.trackedActions,
              sharedAnimalSlugs: [
                ...progress.trackedActions.sharedAnimalSlugs,
                animalSlug,
              ],
            },
          })),
        })),
      trackAnimalSponsored: (animalSlug) =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            stamps: [
              ...progress.stamps,
              buildAnimalStampId("sponsor", animalSlug),
            ],
            trackedActions: {
              ...progress.trackedActions,
              sponsoredAnimalSlugs: [
                ...progress.trackedActions.sponsoredAnimalSlugs,
                animalSlug,
              ],
            },
          })),
        })),
      trackPassportSynced: () =>
        set((state) => ({
          ...state,
          ...applyProgressUpdate(state, (progress) => ({
            ...progress,
            trackedActions: {
              ...progress.trackedActions,
              syncedPassport: true,
            },
          })),
        })),
      replaceProgress: (progress) =>
        set((state) => {
          const nextProgress = mergeUserProgress(
            toGamificationProgress(state),
            progress,
          );

          return {
            stamps: nextProgress.stamps,
            achievements: nextProgress.achievements,
            trackedActions: nextProgress.trackedActions,
            discountCodes: nextProgress.discountCodes,
            syncStatus: state.syncStatus,
            syncError: state.syncError,
            unlockQueue: state.unlockQueue,
          };
        }),
      setSyncStatus: (status, error) =>
        set(() => ({
          syncStatus: status,
          syncError: status === "error" ? (error ?? null) : null,
        })),
      dismissUnlock: (id) =>
        set((state) => ({
          unlockQueue: state.unlockQueue.filter((unlock) => unlock.id !== id),
        })),
    }),
    {
      name: "eneden-user-store",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedUserStoreState => ({
        stamps: state.stamps,
        achievements: state.achievements,
        trackedActions: state.trackedActions,
        discountCodes: state.discountCodes,
      }),
      migrate: (persistedState) => {
        const source = isRecord(persistedState)
          ? persistedState
          : DEFAULT_PERSISTED_STATE;

        return normalizePersistedState(source);
      },
    },
  ),
);
