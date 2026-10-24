import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { CHAPTER_1_BEATS } from "@/data/so-tay/world";
import {
  createChapterProgress,
  parseChapterProgress,
} from "@/lib/so-tay-quest";
import {
  DEFAULT_SETTINGS,
  type GameSettings,
  parseEndings,
  parseSettings,
  reachedEndings,
} from "@/lib/so-tay-settings";
import type { ChapterProgress } from "@/types/so-tay";

interface SoTayStoreState {
  /** Chapter 1 so far; device-local until the game syncs to Passport. */
  progress: ChapterProgress;
  /** Endings reached in any playthrough; a new game keeps them. */
  endings: readonly string[];
  settings: GameSettings;
  /** Saves progress and collects any ending it reached. */
  save: (progress: ChapterProgress) => void;
  /** A new game: chapter progress only. */
  restart: () => void;
  setSettings: (settings: Partial<GameSettings>) => void;
  /** Wipes everything: progress, endings and settings. */
  eraseAll: () => void;
}

export const useSoTayStore = create<SoTayStoreState>()(
  persist(
    (set) => ({
      progress: createChapterProgress(),
      endings: [],
      settings: DEFAULT_SETTINGS,
      save: (progress) =>
        set(({ endings }) => ({
          progress,
          endings: [...new Set([...endings, ...reachedEndings(progress)])],
        })),
      restart: () => set({ progress: createChapterProgress() }),
      setSettings: (settings) =>
        set((state) => ({ settings: { ...state.settings, ...settings } })),
      eraseAll: () =>
        set({
          progress: createChapterProgress(),
          endings: [],
          settings: DEFAULT_SETTINGS,
        }),
    }),
    {
      name: "eneden-so-tay-store",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ progress, endings, settings }) => ({
        progress,
        endings,
        settings,
      }),
      merge: (persisted, current) => {
        const saved = (
          typeof persisted === "object" && persisted !== null ? persisted : {}
        ) as { progress?: unknown; endings?: unknown; settings?: unknown };
        return {
          ...current,
          progress:
            parseChapterProgress(saved.progress, CHAPTER_1_BEATS) ??
            current.progress,
          endings: parseEndings(saved.endings),
          settings: parseSettings(saved.settings),
        };
      },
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
