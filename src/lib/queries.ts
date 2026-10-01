import { useQuery } from "@tanstack/react-query";

import type { Park } from "@/types/park";

/**
 * The Firestore SDK is large, so it is loaded on the first query instead of
 * shipping in every page's initial bundle.
 */
const loadFirestore = () => import("@/lib/firestore");

export const regionKeys = {
  map: ["regions", "map"] as const,
  detail: (slug: string) => ["regions", slug] as const,
};

export function useMapRegions() {
  return useQuery({
    queryKey: regionKeys.map,
    queryFn: async () => (await loadFirestore()).getMapRegions(),
  });
}

export const animalKeys = {
  all: ["animals"] as const,
  random: (limit: number) => ["animals", "random", limit] as const,
  detail: (slug: string) => ["animals", slug] as const,
};

export const parkKeys = {
  all: ["parks"] as const,
  detail: (slug: string) => ["parks", slug] as const,
  animalRecords: (parkSlug: string) =>
    ["parks", parkSlug, "animalRecords"] as const,
};

export function useRegionBySlug(slug: string | null) {
  return useQuery({
    queryKey: regionKeys.detail(slug ?? ""),
    queryFn: async () => (await loadFirestore()).getRegionBySlug(slug!),
    enabled: !!slug,
  });
}

export function useRandomAnimals(limit = 6) {
  return useQuery({
    queryKey: animalKeys.random(limit),
    queryFn: async () => (await loadFirestore()).getRandomAnimals(limit),
  });
}

export function useAnimalBySlug(slug: string) {
  return useQuery({
    queryKey: animalKeys.detail(slug),
    queryFn: async () => (await loadFirestore()).getAnimalBySlug(slug),
    enabled: !!slug,
  });
}

export function useAllAnimals() {
  return useQuery({
    queryKey: animalKeys.all,
    queryFn: async () => (await loadFirestore()).getAllAnimals(),
  });
}

export function useParks() {
  return useQuery({
    queryKey: parkKeys.all,
    queryFn: async () => (await loadFirestore()).getParks(),
  });
}

export function useParkBySlug(slug: string | null) {
  return useQuery({
    queryKey: parkKeys.detail(slug ?? ""),
    queryFn: async () => (await loadFirestore()).getParkBySlug(slug!),
    enabled: !!slug,
  });
}

export function useParkAnimalRecords(park: Park | undefined) {
  return useQuery({
    queryKey: parkKeys.animalRecords(park?.slug ?? ""),
    queryFn: async () =>
      (await loadFirestore()).getParkAnimalRecordsForPark(park!),
    enabled: !!park,
  });
}
