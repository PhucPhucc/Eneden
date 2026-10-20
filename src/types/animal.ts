import type { GameType } from "@/types/game";
import type { RedListStatus, RegionBase } from "@/types/region";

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

export type AnimalRegion = Omit<RegionBase, "animalSlugs" | "ecoTours">;

/** One bilingual label → value row (field-guide tables, roles, ranges). */
export interface AnimalInfoRow {
  labelVi: string;
  labelEn: string;
  valueVi: string;
  valueEn: string;
}

export interface AnimalTaxon {
  scientific: string;
  vi?: string;
  en?: string;
}

export interface AnimalTaxonomy {
  class?: AnimalTaxon;
  order?: AnimalTaxon;
  family?: AnimalTaxon;
}

export interface AnimalSubspecies {
  scientific: string;
  nameVi?: string;
  nameEn?: string;
}

/** A named Mekong Delta site; `regionSlug` is the (pre-merger) province doc. */
export interface AnimalMekongSite {
  regionSlug?: string;
  provinceVi: string;
  provinceEn: string;
  siteVi: string;
  siteEn: string;
}

/** Decree 06/2019 (amended by 84/2021) protection groups. */
export type VnDecreeGroup = "IB" | "IIB";

export type CitesAppendix = "I" | "II" | "III";

/** National status next to the global IUCN `redListStatus`. */
export interface AnimalProtection {
  /** Year of the IUCN assessment behind `redListStatus`. */
  iucnYear?: number;
  vnRedBook?: RedListStatus;
  vnRedBookEdition?: number;
  decreeGroup?: VnDecreeGroup;
  cites?: CitesAppendix;
  noteVi?: string;
  noteEn?: string;
}

export interface AnimalSource {
  label: string;
  url: string;
}

/** Without `imageUrl` the credit applies to the whole gallery. */
export interface AnimalImageCredit {
  imageUrl?: string;
  author: string;
  sourceUrl?: string;
  license?: string;
}

/** Research fields; every key may be missing on older docs. */
export interface AnimalResearch {
  taxonomy?: AnimalTaxonomy;
  subspecies?: AnimalSubspecies;
  identification?: AnimalInfoRow[];
  dietDetails?: AnimalInfoRow[];
  habitatDetails?: AnimalInfoRow[];
  reproduction?: AnimalInfoRow[];
  /** Region → countries. */
  worldDistribution?: AnimalInfoRow[];
  mekongDistribution?: AnimalMekongSite[];
  /** Role → why it matters. */
  ecologicalRoles?: AnimalInfoRow[];
  protection?: AnimalProtection;
  sources?: AnimalSource[];
  imageCredits?: AnimalImageCredit[];
}

export interface Animal extends AnimalResearch {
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
  /**
   * Legacy single game, migrated into `games` in October 2026 and no longer
   * in the CMS. Still read when `games` is absent so an old doc keeps working.
   */
  miniGame?: {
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
