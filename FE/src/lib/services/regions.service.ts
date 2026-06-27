import { apiFetch } from "@/lib/api";
import type { Region } from "@/types/region";

export function getRegions(): Promise<Region[]> {
  return apiFetch<Region[]>("/api/regions");
}

export function getRegionBySlug(slug: string): Promise<Region> {
  return apiFetch<Region>(`/api/regions/${slug}`);
}
