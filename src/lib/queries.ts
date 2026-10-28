import {
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useEffect } from "react";

import { CatalogError } from "@/lib/catalog";
import type { Animal } from "@/types/animal";
import type { Park } from "@/types/park";
import type { Region } from "@/types/region";

/**
 * The Firestore SDK is large, so it is loaded on the first query instead of
 * shipping in every page's initial bundle.
 */
const loadFirestore = () => import("@/lib/firestore");

export const regionKeys = {
  map: ["regions", "map"] as const,
  detail: (slug: string) => ["regions", slug] as const,
};

/** Every region with its animals: the map's "?" pins and the passport share it. */
const mapRegionsQuery = {
  queryKey: regionKeys.map,
  queryFn: async () => (await loadFirestore()).getMapRegions(),
};

export function useMapRegions() {
  return useQuery(mapRegionsQuery);
}

/**
 * Warms the map's pins while the player is still on the previous page, so
 * the "?" marks are there the moment the map opens instead of seconds later
 * on venue Wi-Fi.
 */
export function usePrefetchMapRegions(enabled = true) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (enabled) void queryClient.prefetchQuery(mapRegionsQuery);
  }, [enabled, queryClient]);
}

export const animalKeys = {
  all: ["animals"] as const,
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

export interface PassportCatalogQuery {
  data: { animals: Animal[]; regions: Region[]; parks: Park[] } | undefined;
  isLoading: boolean;
  error: unknown;
  refetch: () => void;
}

// Module-level so TanStack only recombines when one of the queries changes.
const combinePassportCatalog = ([animals, regions, parks]: [
  UseQueryResult<Animal[]>,
  UseQueryResult<Region[]>,
  UseQueryResult<Park[]>,
]): PassportCatalogQuery => ({
  data:
    animals.data && regions.data && parks.data
      ? { animals: animals.data, regions: regions.data, parks: parks.data }
      : undefined,
  isLoading: animals.isLoading || regions.isLoading || parks.isLoading,
  error: animals.error ?? regions.error ?? parks.error,
  refetch: () => {
    for (const query of [animals, regions, parks]) {
      if (query.isError) void query.refetch();
    }
  },
});

/** Everything the passport needs; shares its cache with the map and parks. */
export function usePassportCatalog(): PassportCatalogQuery {
  return useQueries({
    queries: [
      {
        queryKey: animalKeys.all,
        queryFn: async () => (await loadFirestore()).getAllAnimals(),
      },
      mapRegionsQuery,
      {
        queryKey: parkKeys.all,
        queryFn: async () => (await loadFirestore()).getParks(),
      },
    ],
    combine: combinePassportCatalog,
  });
}

export const busTripKeys = {
  event: (eventCode: string) => ["busTrip", eventCode] as const,
};

/** One "Chuyến xe Eneden" event: its window and the species set up for it. */
export function useBusTrip(eventCode: string) {
  return useQuery({
    queryKey: busTripKeys.event(eventCode),
    queryFn: async () => (await loadFirestore()).getBusTrip(eventCode),
    enabled: !!eventCode,
  });
}

export interface AnimalsBySlugQuery {
  /** Found animals only: a slug without an `animals` doc is left out. */
  animals: Animal[];
  isLoading: boolean;
  error: unknown;
}

const combineAnimalsBySlug = (
  results: UseQueryResult<Animal>[],
): AnimalsBySlugQuery => {
  const failed = results.find(
    (result) =>
      result.error &&
      !(
        result.error instanceof CatalogError &&
        result.error.code === "not-found"
      ),
  );
  return {
    animals: results.flatMap((result) => (result.data ? [result.data] : [])),
    isLoading: results.some((result) => result.isLoading),
    error: failed?.error ?? null,
  };
};

/** Several animals by slug, sharing the cache with `useAnimalBySlug`. */
export function useAnimalsBySlug(slugs: readonly string[]): AnimalsBySlugQuery {
  return useQueries({
    queries: slugs.map((slug) => ({
      queryKey: animalKeys.detail(slug),
      queryFn: async () => (await loadFirestore()).getAnimalBySlug(slug),
    })),
    combine: combineAnimalsBySlug,
  });
}
