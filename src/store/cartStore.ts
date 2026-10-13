import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  addToCart,
  type CartItem,
  countItems,
  normalizeCartItems,
  removeLine,
  setQuantity,
} from "@/lib/cart";

interface CartStoreState {
  items: CartItem[];
  /** The drawer is open; not persisted. */
  isOpen: boolean;
  add: (item: CartItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
}

type PersistedCartStoreState = Pick<CartStoreState, "items">;

export const CART_STORE_VERSION = 1;

export const migrateCartStore = (): PersistedCartStoreState => ({ items: [] });

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (item) => set((state) => ({ items: addToCart(state.items, item) })),
      setQuantity: (key, quantity) =>
        set((state) => ({ items: setQuantity(state.items, key, quantity) })),
      remove: (key) =>
        set((state) => ({ items: removeLine(state.items, key) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: "eneden-cart-store",
      version: CART_STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedCartStoreState => ({ items: state.items }),
      migrate: migrateCartStore,
      merge: (persistedState, currentState) => ({
        ...currentState,
        items: normalizeCartItems(
          (persistedState as Partial<PersistedCartStoreState> | undefined)
            ?.items,
        ),
      }),
    },
  ),
);

export const selectCartCount = (state: CartStoreState) =>
  countItems(state.items);

// `persist` is missing where localStorage is (server render, tests).
const persistApi = (): typeof useCartStore.persist | undefined =>
  useCartStore.persist as typeof useCartStore.persist | undefined;

const subscribeHydration = (onChange: () => void) =>
  persistApi()?.onFinishHydration(onChange) ?? (() => {});

/** False on the server and until the stored cart has loaded. */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => persistApi()?.hasHydrated() ?? true,
    () => false,
  );
}
