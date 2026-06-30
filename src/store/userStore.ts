import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  stamps: string[];
  discountCodes: string[];
  addStamp: (stampId: string) => void;
  addDiscountCode: (code: string) => void;
  hasStamp: (stampId: string) => boolean;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      stamps: [],
      discountCodes: [],
      addStamp: (stampId) =>
        set((state) => {
          if (state.stamps.includes(stampId)) return state;
          const stamps = [...state.stamps, stampId];
          const updates: Partial<UserState> = { stamps };
          if (stamps.length >= 5 && state.discountCodes.length === 0) {
            updates.discountCodes = [
              `ECOHERO-15-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
            ];
          }
          return { ...state, ...updates };
        }),
      addDiscountCode: (code) =>
        set((state) => ({
          discountCodes: state.discountCodes.includes(code)
            ? state.discountCodes
            : [...state.discountCodes, code],
        })),
      hasStamp: (stampId) => get().stamps.includes(stampId),
    }),
    { name: "eneden-user-store" },
  ),
);
