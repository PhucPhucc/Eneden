import { create } from "zustand";

interface MapStore {
  selectedRegionSlug: string | null;
  selectedParkSlug: string | null;
  setSelectedRegionSlug: (slug: string | null) => void;
  setSelectedParkSlug: (slug: string | null) => void;
  clearSelection: () => void;
}

export const useMapStore = create<MapStore>((set) => ({
  selectedRegionSlug: null,
  selectedParkSlug: null,
  setSelectedRegionSlug: (slug) =>
    set({ selectedRegionSlug: slug, selectedParkSlug: null }),
  setSelectedParkSlug: (slug) =>
    set({ selectedParkSlug: slug, selectedRegionSlug: null }),
  clearSelection: () =>
    set({ selectedRegionSlug: null, selectedParkSlug: null }),
}));
