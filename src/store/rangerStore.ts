import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { RANGER_PROGRESS_VERSION } from "@/data/ranger";
import type { ExpeditionSummary } from "@/lib/ranger-expedition";
import {
  applyExpedition,
  createRangerProgress,
  parseRangerProgress,
  type RangerProgress,
} from "@/lib/ranger-progress";

interface RangerStoreState {
  /** Null until the first expedition ends. */
  progress: RangerProgress | null;
  finishExpedition: (
    zoneId: string,
    summary: ExpeditionSummary,
  ) => RangerProgress;
}

export const useRangerStore = create<RangerStoreState>()(
  persist(
    (set, get) => ({
      progress: null,
      finishExpedition: (zoneId, summary) => {
        const next = applyExpedition(
          get().progress ?? createRangerProgress(),
          zoneId,
          summary,
          Date.now(),
        );
        set({ progress: next });
        return next;
      },
    }),
    {
      name: "eneden-ranger-store",
      version: RANGER_PROGRESS_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ progress }) => ({ progress }),
      merge: (persisted, current) => ({
        ...current,
        progress:
          typeof persisted === "object" && persisted !== null
            ? parseRangerProgress(
                (persisted as { progress?: unknown }).progress,
              )
            : null,
      }),
    },
  ),
);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = () =>
  useRangerStore.persist as typeof useRangerStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until saved progress has loaded. */
export function useRangerStoreHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
