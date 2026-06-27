import { useQuery } from "@tanstack/react-query";

import { getRegionBySlug, getRegions } from "@/lib/services/regions.service";

export const regionKeys = {
  all: ["regions"] as const,
  detail: (slug: string) => ["regions", slug] as const,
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
