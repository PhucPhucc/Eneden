import type { Locale } from "@/i18n/config";

export type IslandId = "hoang-sa" | "truong-sa";

export interface SubIsland {
  id: string;
  coordinates: [number, number];
  nameVi: string;
  nameEn: string;
  isMain?: boolean;
}

export interface ArchipelagoDefinition {
  id: IslandId;
  coordinates: [number, number];
  nameVi: string;
  nameEn: string;
  bounds: [number, number][];
  subIslands: SubIsland[];
}

export interface IslandDefinition {
  id: IslandId;
  coordinates: [number, number];
  nameVi: string;
  nameEn: string;
}

export const archipelagoes: ArchipelagoDefinition[] = [
  {
    id: "hoang-sa",
    coordinates: [112.0, 16.5],
    nameVi: "Quần đảo Hoàng Sa (Việt Nam)",
    nameEn: "Paracel Islands (Vietnam)",
    bounds: [
      [111.0, 17.2],
      [112.9, 17.2],
      [112.9, 15.6],
      [111.0, 15.6],
    ],
    subIslands: [
      {
        id: "hs-hoang-sa",
        coordinates: [111.6, 16.53],
        nameVi: "Đảo Hoàng Sa",
        nameEn: "Pattle Island",
        isMain: true,
      },
      {
        id: "hs-phu-lam",
        coordinates: [112.33, 16.83],
        nameVi: "Đảo Phú Lâm",
        nameEn: "Woody Island",
        isMain: true,
      },
      {
        id: "hs-tri-ton",
        coordinates: [111.2, 15.78],
        nameVi: "Đảo Tri Tôn",
        nameEn: "Triton Island",
      },
      {
        id: "hs-cay",
        coordinates: [112.27, 16.98],
        nameVi: "Đảo Cây",
        nameEn: "Tree Island",
      },
      {
        id: "hs-quang-hoa",
        coordinates: [111.71, 16.45],
        nameVi: "Đảo Quang Hòa",
        nameEn: "Duncan Island",
      },
      {
        id: "hs-linh-con",
        coordinates: [112.73, 16.67],
        nameVi: "Đảo Linh Côn",
        nameEn: "Lincoln Island",
      },
      {
        id: "hs-bong-bay",
        coordinates: [112.52, 16.03],
        nameVi: "Đá Bông Bay",
        nameEn: "Bombay Reef",
      },
      {
        id: "hs-duy-mong",
        coordinates: [111.74, 16.46],
        nameVi: "Đảo Duy Mộng",
        nameEn: "Drummond Island",
      },
    ],
  },
  {
    id: "truong-sa",
    coordinates: [114.0, 9.5],
    nameVi: "Quần đảo Trường Sa (Việt Nam)",
    nameEn: "Spratly Islands (Vietnam)",
    bounds: [
      [111.4, 11.7],
      [115.2, 11.7],
      [115.2, 7.5],
      [111.4, 7.5],
    ],
    subIslands: [
      {
        id: "ts-truong-sa",
        coordinates: [111.92, 8.64],
        nameVi: "Đảo Trường Sa",
        nameEn: "Spratly Island",
        isMain: true,
      },
      {
        id: "ts-sinh-ton",
        coordinates: [114.33, 9.88],
        nameVi: "Đảo Sinh Tồn",
        nameEn: "Sin Cowe Island",
        isMain: true,
      },
      {
        id: "ts-nam-yet",
        coordinates: [114.37, 10.18],
        nameVi: "Đảo Nam Yết",
        nameEn: "Namyit Island",
        isMain: true,
      },
      {
        id: "ts-song-tu-tay",
        coordinates: [114.33, 11.43],
        nameVi: "Đảo Song Tử Tây",
        nameEn: "Southwest Cay",
        isMain: true,
      },
      {
        id: "ts-son-ca",
        coordinates: [114.48, 10.37],
        nameVi: "Đảo Sơn Ca",
        nameEn: "Sand Cay",
      },
      {
        id: "ts-an-bang",
        coordinates: [112.9, 7.88],
        nameVi: "Đảo An Bang",
        nameEn: "Amboyna Cay",
      },
      {
        id: "ts-thuyen-chai",
        coordinates: [113.3, 8.17],
        nameVi: "Đá Thuyền Chài",
        nameEn: "Barque Canada Reef",
      },
      {
        id: "ts-da-tay",
        coordinates: [112.2, 8.85],
        nameVi: "Đá Tây",
        nameEn: "West Reef",
      },
      {
        id: "ts-phan-vinh",
        coordinates: [113.67, 8.97],
        nameVi: "Đảo Phan Vinh",
        nameEn: "Pearson Reef",
      },
      {
        id: "ts-truong-sa-dong",
        coordinates: [112.35, 8.93],
        nameVi: "Đảo Trường Sa Đông",
        nameEn: "Central London Reef",
      },
    ],
  },
];

export const ISLAND_CENTROIDS: [number, number][] = archipelagoes.flatMap(
  (arch) => arch.subIslands.map((sub) => sub.coordinates),
);

export const vietnamIslands: IslandDefinition[] = archipelagoes.map((arch) => ({
  id: arch.id,
  coordinates: arch.coordinates,
  nameVi: arch.nameVi,
  nameEn: arch.nameEn,
}));

export function getIslandName(
  island: { nameVi: string; nameEn: string },
  locale: Locale,
): string {
  return locale === "vi" ? island.nameVi : island.nameEn;
}
