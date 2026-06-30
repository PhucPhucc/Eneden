import type { RedListStatus } from "@/types/region";

export interface AnimalFact {
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

export interface AnimalRegion {
  id: string;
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
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: RedListStatus;
  heroImage: string;
  galleryImages: string[];
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  threats: string[];
  facts: AnimalFact[];
  miniGame: { type: string; config: Record<string, unknown> };
  conservationTrend: string | null;
  population: string | null;
  regions: AnimalRegion[];
  createdAt: string;
  updatedAt: string;
}
