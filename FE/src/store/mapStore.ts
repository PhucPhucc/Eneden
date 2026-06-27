import { create } from "zustand";

interface MapStore {
  selectedRegionSlug: string | null;
  setSelectedRegionSlug: (slug: string | null) => void;
  clearSelection: () => void;
}

export const useMapStore = create<MapStore>((set) => ({
  selectedRegionSlug: null,
  setSelectedRegionSlug: (slug) => set({ selectedRegionSlug: slug }),
  clearSelection: () => set({ selectedRegionSlug: null }),
}));
