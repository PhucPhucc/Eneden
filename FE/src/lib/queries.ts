import { useQuery } from "@tanstack/react-query";

import {
  getAnimalBySlug,
  getRandomAnimals,
} from "@/lib/services/animals.service";
import { getRegionBySlug, getRegions } from "@/lib/services/regions.service";

export const regionKeys = {
  all: ["regions"] as const,
  detail: (slug: string) => ["regions", slug] as const,
};

export const animalKeys = {
  all: ["animals"] as const,
  random: (limit: number) => ["animals", "random", limit] as const,
  detail: (slug: string) => ["animals", slug] as const,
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
