export type RedListStatus = "EX" | "EW" | "CR" | "EN" | "VU" | "NT" | "LC";

export interface RegionAnimalSummary {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  redListStatus: RedListStatus;
  heroImage: string;
}

export interface Region {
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
  totalAnimals: number;
  animals: RegionAnimalSummary[];
}
