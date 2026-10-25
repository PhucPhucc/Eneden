import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getAchievementDefinition, type PledgeId } from "@/data/gamification";
import type { JournalTaskId } from "@/lib/animal-journal";
import {
  diffUnlocks,
  journalEvents,
  mergeUserProgress,
  normalizeUserProgress,
  progressKeys,
  stampKindOf,
  tryProgressKeys,
} from "@/lib/gamification";
import type {
  LocalizedName,
  UnlockNotification,
  UserProgress,
} from "@/types/gamification";

type SyncStatus = "idle" | "syncing" | "synced" | "error";

interface AnimalInput {
  animalSlug: string;
  name?: LocalizedName;
}

interface UserStoreState {
  events: string[];
  syncStatus: SyncStatus;
  syncError: string | null;
  unlockQueue: UnlockNotification[];
  discoverAnimal: (input: AnimalInput & { regionSlug: string }) => void;
  exploreAnimal: (input: AnimalInput) => void;
  completeJournalTask: (
    input: AnimalInput & { task: JournalTaskId; tasks: JournalTaskId[] },
  ) => void;
  /** Awards the journal stamp if every current task is already done. */
  syncJournal: (input: AnimalInput & { tasks: JournalTaskId[] }) => void;
  completeAnimalGame: (input: AnimalInput & { gameId: string }) => void;
  shareAnimal: (input: AnimalInput) => void;
  /** Sổ Tay Của Ngoại: a rescue earns achievements and the species' game stamp. */
  rescueAnimal: (input: AnimalInput) => void;
  visitPark: (input: { parkSlug: string; name?: LocalizedName }) => void;
  visitRegion: (input: { regionSlug: string; name?: LocalizedName }) => void;
  /** A promise from the landing page; it earns achievements, not stamps. */
  makePledge: (pledge: PledgeId) => void;
  markPassportSynced: () => void;
  claimMilestones: (achievementIds: string[]) => void;
  replaceProgress: (progress: UserProgress) => void;
  setSyncStatus: (status: SyncStatus, error?: string) => void;
  dismissUnlock: (id: string) => void;
}

/** Game id of Sổ Tay Của Ngoại in `game:` events. */
export const SO_TAY_GAME_ID = "so-tay";

type PersistedUserStoreState = Pick<UserStoreState, "events">;

export const USER_STORE_VERSION = 3;

/** Every pre-v3 passport is discarded: the progress model was redesigned. */
export const migrateUserStore = (): PersistedUserStoreState => ({ events: [] });

interface ApplyOptions {
  name?: LocalizedName;
  /** Stamp kinds that should not toast (their screen already celebrates). */
  silentStamps?: string[];
}

const applyEvents = (
  state: UserStoreState,
  buildKeys: () => string[],
  { name, silentStamps = [] }: ApplyOptions = {},
): Partial<UserStoreState> => {
  const keys = tryProgressKeys(buildKeys);
  const { events } = mergeUserProgress(state, { events: keys });

  // Returning the same state object skips the update and its subscribers.
  if (events.length === state.events.length) return state;

  const unlocks = diffUnlocks(state.events, events);
  const notifications: UnlockNotification[] = [];

  for (const stamp of unlocks.stamps) {
    const kind = stampKindOf(stamp);
    if (!kind || silentStamps.includes(kind)) continue;
    notifications.push({ id: stamp, type: "stamp", kind, name });
  }

  for (const achievementId of unlocks.achievements) {
    const definition = getAchievementDefinition(achievementId);
    if (!definition) continue;
    notifications.push({
      id: `achievement:${achievementId}`,
      type: "achievement",
      achievementId,
      rarity: definition.rarity,
    });
  }

  return { events, unlockQueue: [...state.unlockQueue, ...notifications] };
};

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      events: [],
      syncStatus: "idle",
      syncError: null,
      unlockQueue: [],
      discoverAnimal: ({ animalSlug, regionSlug, name }) =>
        set((state) =>
          applyEvents(
            state,
            () => [
              progressKeys.discover(animalSlug, regionSlug),
              progressKeys.region(regionSlug),
            ],
            // The map's discovery dialog already celebrates the find.
            { name, silentStamps: ["discover", "region"] },
          ),
        ),
      exploreAnimal: ({ animalSlug, name }) =>
        set((state) =>
          applyEvents(state, () => [progressKeys.explore(animalSlug)], {
            name,
          }),
        ),
      completeJournalTask: ({ animalSlug, task, tasks, name }) =>
        set((state) =>
          applyEvents(
            state,
            () => journalEvents(state.events, animalSlug, tasks, task),
            {
              name,
            },
          ),
        ),
      syncJournal: ({ animalSlug, tasks, name }) =>
        set((state) =>
          applyEvents(
            state,
            () => journalEvents(state.events, animalSlug, tasks),
            {
              name,
            },
          ),
        ),
      completeAnimalGame: ({ animalSlug, gameId, name }) =>
        set((state) =>
          applyEvents(state, () => [progressKeys.game(animalSlug, gameId)], {
            name,
          }),
        ),
      shareAnimal: ({ animalSlug, name }) =>
        set((state) =>
          applyEvents(state, () => [progressKeys.share(animalSlug)], { name }),
        ),
      rescueAnimal: ({ animalSlug, name }) =>
        set((state) =>
          applyEvents(
            state,
            () => [
              progressKeys.rescue(animalSlug),
              progressKeys.game(animalSlug, SO_TAY_GAME_ID),
            ],
            { name },
          ),
        ),
      visitPark: ({ parkSlug, name }) =>
        set((state) =>
          applyEvents(state, () => [progressKeys.park(parkSlug)], { name }),
        ),
      visitRegion: ({ regionSlug, name }) =>
        set((state) =>
          applyEvents(state, () => [progressKeys.region(regionSlug)], { name }),
        ),
      makePledge: (pledge) =>
        set((state) => applyEvents(state, () => [progressKeys.pledge(pledge)])),
      markPassportSynced: () =>
        set((state) => applyEvents(state, () => [progressKeys.synced])),
      claimMilestones: (achievementIds) =>
        set((state) =>
          applyEvents(state, () => achievementIds.map(progressKeys.milestone)),
        ),
      replaceProgress: (progress) =>
        set((state) => ({
          events: mergeUserProgress(state, normalizeUserProgress(progress))
            .events,
        })),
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
      version: USER_STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedUserStoreState => ({
        events: state.events,
      }),
      migrate: migrateUserStore,
      merge: (persistedState, currentState) => ({
        ...currentState,
        events: normalizeUserProgress(persistedState).events,
      }),
    },
  ),
);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = (): typeof useUserStore.persist | undefined =>
  useUserStore.persist as typeof useUserStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until localStorage progress has loaded. */
export function useUserStoreHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    // Without storage there is nothing to load, so the store is ready.
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
