import { useQuery } from "@tanstack/react-query";

import {
  getAllAnimals,
  getAnimalBySlug,
  getParkAnimalRecordsByAnimalSlug,
  getParkAnimalRecordsForPark,
  getParkBySlug,
  getParks,
  getRandomAnimals,
  getRegionBySlug,
  getRegions,
} from "@/lib/firestore";
import type { Park } from "@/types/park";

export const regionKeys = {
  all: ["regions"] as const,
  detail: (slug: string) => ["regions", slug] as const,
};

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
  animalRecordsByAnimal: (animalSlug: string) =>
    ["parkAnimalRecords", "byAnimal", animalSlug] as const,
};

export function useRegions() {
  return useQuery({
    queryKey: regionKeys.all,
    queryFn: getRegions,
  });
}

export function useRegionBySlug(slug: string | null) {
  return useQuery({
    queryKey: regionKeys.detail(slug ?? ""),
    queryFn: () => getRegionBySlug(slug!),
    enabled: !!slug,
  });
}

export function useRandomAnimals(limit = 6) {
  return useQuery({
    queryKey: animalKeys.random(limit),
    queryFn: () => getRandomAnimals(limit),
  });
}

export function useAnimalBySlug(slug: string) {
  return useQuery({
    queryKey: animalKeys.detail(slug),
    queryFn: () => getAnimalBySlug(slug),
    enabled: !!slug,
  });
}

export function useAllAnimals() {
  return useQuery({
    queryKey: animalKeys.all,
    queryFn: getAllAnimals,
  });
}

export function useParks() {
  return useQuery({
    queryKey: parkKeys.all,
    queryFn: getParks,
  });
}

export function useParkBySlug(slug: string | null) {
  return useQuery({
    queryKey: parkKeys.detail(slug ?? ""),
    queryFn: () => getParkBySlug(slug!),
    enabled: !!slug,
  });
}

export function useParkAnimalRecords(park: Park | undefined) {
  return useQuery({
    queryKey: parkKeys.animalRecords(park?.slug ?? ""),
    queryFn: () => getParkAnimalRecordsForPark(park!),
    enabled: !!park,
  });
}

export function useParkAnimalRecordsByAnimalSlug(slug: string) {
  return useQuery({
    queryKey: parkKeys.animalRecordsByAnimal(slug),
    queryFn: () => getParkAnimalRecordsByAnimalSlug(slug),
    enabled: !!slug,
  });
}
