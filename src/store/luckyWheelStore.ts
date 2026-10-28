import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { LUCKY_WHEEL_PRIZES, type LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { addWin, normalizeWins, type WheelWin } from "@/lib/lucky-wheel";

const PRIZE_IDS = LUCKY_WHEEL_PRIZES.map(({ id }) => id);

export type LuckyWheelWin = WheelWin<LuckyWheelPrizeId>;

interface LuckyWheelStoreState {
  /** Prizes won on this device (the booth screen), newest first. */
  wins: LuckyWheelWin[];
  recordWin: (prizeId: LuckyWheelPrizeId) => void;
}

export const LUCKY_WHEEL_STORE_VERSION = 1;

export const useLuckyWheelStore = create<LuckyWheelStoreState>()(
  persist(
    (set) => ({
      wins: [],
      recordWin: (prizeId) =>
        set((state) => ({
          wins: addWin(state.wins, { prizeId, at: Date.now() }),
        })),
    }),
    {
      name: "eneden-lucky-wheel-store",
      version: LUCKY_WHEEL_STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ wins: state.wins }),
      migrate: () => ({ wins: [] }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as { wins?: unknown };
        return {
          ...currentState,
          wins: normalizeWins(persisted.wins, PRIZE_IDS),
        };
      },
    },
  ),
);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = (): typeof useLuckyWheelStore.persist | undefined =>
  useLuckyWheelStore.persist as typeof useLuckyWheelStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until the stored history has loaded. */
export function useLuckyWheelStoreHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
