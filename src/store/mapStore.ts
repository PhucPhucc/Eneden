import { create } from "zustand";

interface MapStore {
  selectedRegionSlug: string | null;
  selectedParkSlug: string | null;
  isRegionSheetOpen: boolean;
  setRegionSheetOpen: (open: boolean) => void;
  setSelectedRegionSlug: (slug: string | null) => void;
  setSelectedParkSlug: (slug: string | null) => void;
  clearSelection: () => void;
}

export const useMapStore = create<MapStore>((set) => ({
  selectedRegionSlug: null,
  selectedParkSlug: null,
  isRegionSheetOpen: false,
  setRegionSheetOpen: (open) =>
    set({ isRegionSheetOpen: open, selectedParkSlug: null }),
  setSelectedRegionSlug: (slug) =>
    set({
      selectedRegionSlug: slug,
      selectedParkSlug: null,
      isRegionSheetOpen: false,
    }),
  setSelectedParkSlug: (slug) =>
    set({
      selectedParkSlug: slug,
      selectedRegionSlug: null,
      isRegionSheetOpen: false,
    }),
  clearSelection: () =>
    set({
      selectedRegionSlug: null,
      selectedParkSlug: null,
      isRegionSheetOpen: false,
    }),
}));
