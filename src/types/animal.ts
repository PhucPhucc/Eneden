import type { GameType } from "@/types/game";
import type { RedListStatus } from "@/types/region";

export interface AnimalFact {
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

export type AnimalDietType =
  "carnivore" | "herbivore" | "omnivore" | "piscivore" | "insectivore";

export type AnimalActivity =
  "diurnal" | "nocturnal" | "crepuscular" | "cathemeral";

export type AnimalThreatKind =
  "habitat-loss" | "hunting" | "pollution" | "climate" | "trade" | "other";

/** Optional field-guide numbers; every key may be missing on older docs. */
export interface AnimalProfile {
  lengthCm?: number;
  weightKg?: number;
  lifespanYears?: number;
  dietType?: AnimalDietType;
  dietVi?: string;
  dietEn?: string;
  activity?: AnimalActivity;
  habitatVi?: string;
  habitatEn?: string;
}

export interface AnimalThreatCard {
  kind: AnimalThreatKind;
  titleVi: string;
  titleEn: string;
  descriptionVi?: string;
  descriptionEn?: string;
  /** A small thing a visitor can do about this threat. */
  actionVi?: string;
  actionEn?: string;
}

export interface AnimalQuickOption {
  textVi: string;
  textEn: string;
  correct: boolean;
}

export interface AnimalQuickQuestion {
  questionVi: string;
  questionEn: string;
  options: AnimalQuickOption[];
  explanationVi?: string;
  explanationEn?: string;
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
  taglineVi?: string;
  taglineEn?: string;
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
  threatCards?: AnimalThreatCard[];
  facts: AnimalFact[];
  profile?: AnimalProfile;
  quickQuiz?: AnimalQuickQuestion[];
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
