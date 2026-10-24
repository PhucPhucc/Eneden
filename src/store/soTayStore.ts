import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { CHAPTER_1_BEATS } from "@/data/so-tay/world";
import {
  createChapterProgress,
  parseChapterProgress,
} from "@/lib/so-tay-quest";
import type { ChapterProgress } from "@/types/so-tay";

interface SoTayStoreState {
  /** Chapter 1 so far; device-local until the game syncs to Passport. */
  progress: ChapterProgress;
  save: (progress: ChapterProgress) => void;
  restart: () => void;
}

export const useSoTayStore = create<SoTayStoreState>()(
  persist(
    (set) => ({
      progress: createChapterProgress(),
      save: (progress) => set({ progress }),
      restart: () => set({ progress: createChapterProgress() }),
    }),
    {
      name: "eneden-so-tay-store",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ progress }) => ({ progress }),
      merge: (persisted, current) => ({
        ...current,
        progress:
          (typeof persisted === "object" && persisted !== null
            ? parseChapterProgress(
                (persisted as { progress?: unknown }).progress,
                CHAPTER_1_BEATS,
              )
            : null) ?? current.progress,
      }),
    },
  ),
);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = () =>
  useSoTayStore.persist as typeof useSoTayStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until saved progress has loaded. */
export function useSoTayStoreHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
