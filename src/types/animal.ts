import type { GameType } from "@/types/game";
import type { RedListStatus } from "@/types/region";

export interface AnimalFact {
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

export interface AnimalRegion {
  slug: string;
  nameVi: string;
  nameEn: string;
  province: string;
  lat: number;
  lng: number;
  heroImage: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface Animal {
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: RedListStatus;
  heroImage: string;
  model3dUrl?: string;
  soundscapeUrl?: string;
  galleryImages: string[];
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  threats: string[];
  facts: AnimalFact[];
  games?: unknown;
  miniGame: {
    type: GameType;
    config: Record<string, unknown>;
  };
  conservationTrend?: string | null;
  population?: string | null;
  regionSlugs: string[];
  greenEnergyScore?: number;
  /** Hydrated at read time from regionSlugs */
  regions: AnimalRegion[];
}
