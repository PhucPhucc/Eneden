import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  addSavedOrder,
  normalizeSavedContact,
  normalizeSavedOrders,
  type SavedContact,
  type SavedOrder,
} from "@/lib/order-history";

interface OrderStoreState {
  /** Receipts of pre-orders sent from this browser, newest first. */
  orders: SavedOrder[];
  /** Details to prefill the next pre-order form; null when forgotten. */
  contact: SavedContact | null;
  /** Whether the form should keep the contact after the next order. */
  remember: boolean;
  addOrder: (order: SavedOrder) => void;
  clearOrders: () => void;
  setContact: (contact: SavedContact | null) => void;
  setRemember: (remember: boolean) => void;
}

type PersistedOrderStoreState = Pick<
  OrderStoreState,
  "orders" | "contact" | "remember"
>;

export const ORDER_STORE_VERSION = 1;

export const migrateOrderStore = (): PersistedOrderStoreState => ({
  orders: [],
  contact: null,
  remember: true,
});

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set) => ({
      orders: [],
      contact: null,
      remember: true,
      addOrder: (order) =>
        set((state) => ({ orders: addSavedOrder(state.orders, order) })),
      clearOrders: () => set({ orders: [] }),
      setContact: (contact) => set({ contact }),
      setRemember: (remember) => set({ remember }),
    }),
    {
      name: "eneden-orders-store",
      version: ORDER_STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedOrderStoreState => ({
        orders: state.orders,
        contact: state.contact,
        remember: state.remember,
      }),
      migrate: migrateOrderStore,
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<
          Record<keyof PersistedOrderStoreState, unknown>
        >;
        return {
          ...currentState,
          orders: normalizeSavedOrders(persisted.orders),
          contact: normalizeSavedContact(persisted.contact),
          remember: persisted.remember !== false,
        };
      },
    },
  ),
);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = (): typeof useOrderStore.persist | undefined =>
  useOrderStore.persist as typeof useOrderStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until the stored orders have loaded. */
export function useOrderStoreHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
