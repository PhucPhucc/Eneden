import { apiFetch } from "@/lib/api";
import type { Animal } from "@/types/animal";

export function getRandomAnimals(limit = 6): Promise<Animal[]> {
  return apiFetch<Animal[]>(`/api/animals/random?limit=${limit}`);
}

export function getAnimalBySlug(slug: string): Promise<Animal> {
  return apiFetch<Animal>(`/api/animals/${slug}`);
}
