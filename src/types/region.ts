export type RedListStatus = "EX" | "EW" | "CR" | "EN" | "VU" | "NT" | "LC";

export interface EcoTour {
  name: string;
  partner: string;
  affiliateUrl: string;
  discountInfo?: string;
}

export interface RegionAnimalSummary {
  hasPlayableGames?: boolean;
  slug: string;
  nameVi: string;
  nameEn: string;
  redListStatus: RedListStatus;
  heroImage: string;
}

export interface Region {
  slug: string;
  nameVi: string;
  nameEn: string;
  province: string;
  lat: number;
  lng: number;
  heroImage: string;
  descriptionVi: string;
  descriptionEn: string;
  animalSlugs: string[];
  ecoTours?: EcoTour[];
  /** Hydrated at read time */
  totalAnimals: number;
  animals: RegionAnimalSummary[];
}

/** A region document before its animal summaries are hydrated. */
export type RegionBase = Omit<Region, "totalAnimals" | "animals">;
