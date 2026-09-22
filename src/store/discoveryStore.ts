import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

export const DISCOVERY_STORAGE_KEY = "eneden-map-discovery-v1";

interface DiscoveryStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

interface DiscoveryState {
  discoveredIds: string[];
  hydrated: boolean;
  storageAvailable: boolean;
  hydrate: () => void;
  discover: (id: string) => void;
}

function readIds(raw: string | null): string[] {
  if (!raw) return [];
  const data: unknown = JSON.parse(raw);
  if (
    !data ||
    typeof data !== "object" ||
    !("version" in data) ||
    data.version !== 1 ||
    !("discoveredIds" in data) ||
    !Array.isArray(data.discoveredIds)
  )
    return [];
  return [
    ...new Set(
      data.discoveredIds.filter((id): id is string => {
        if (typeof id !== "string") return false;
        try {
          const pair: unknown = JSON.parse(id);
          return (
            Array.isArray(pair) &&
            pair.length === 2 &&
            pair.every((part) => typeof part === "string" && part.length > 0)
          );
        } catch {
          return false;
        }
      }),
    ),
  ];
}

export function createDiscoveryStore(storage: DiscoveryStorage) {
  return createStore<DiscoveryState>((set, get) => ({
    discoveredIds: [],
    hydrated: false,
    storageAvailable: true,
    hydrate: () => {
      if (get().hydrated) return;
      let raw: string | null;
      try {
        raw = storage.getItem(DISCOVERY_STORAGE_KEY);
      } catch {
        set({ hydrated: true, storageAvailable: false });
        return;
      }
      let discoveredIds: string[] = [];
      try {
        discoveredIds = readIds(raw);
      } catch {
        /* Recover corrupt local data. */
      }
      set({ discoveredIds, hydrated: true });
    },
    discover: (id) => {
      get().hydrate();
      if (get().discoveredIds.includes(id)) return;
      const discoveredIds = [...get().discoveredIds, id];
      set({ discoveredIds });
      try {
        storage.setItem(
          DISCOVERY_STORAGE_KEY,
          JSON.stringify({ version: 1, discoveredIds }),
        );
        set({ storageAvailable: true });
      } catch {
        set({ storageAvailable: false });
      }
    },
  }));
}

export const discoveryStore = createDiscoveryStore({
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
});

export function useDiscoveryStore<T>(selector: (state: DiscoveryState) => T) {
  return useStore(discoveryStore, selector);
}
