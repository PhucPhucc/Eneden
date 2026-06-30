import type { Locale } from "@/i18n/config";

export type IslandId = "hoang-sa" | "truong-sa";

export interface IslandDefinition {
  id: IslandId;
  coordinates: [number, number];
  nameVi: string;
  nameEn: string;
}

export const ISLAND_CENTROIDS: [number, number][] = [
  [111.95, 16.42],
  [114.2, 9.3],
];

export const vietnamIslands: IslandDefinition[] = [
  {
    id: "hoang-sa",
    coordinates: [111.95, 16.42],
    nameVi: "Hoàng Sa",
    nameEn: "Paracel Islands",
  },
  {
    id: "truong-sa",
    coordinates: [114.2, 9.3],
    nameVi: "Trường Sa",
    nameEn: "Spratly Islands",
  },
];

export function getIslandName(
  island: IslandDefinition,
  locale: Locale,
): string {
  return locale === "vi" ? island.nameVi : island.nameEn;
}
