export interface CmsRegionDoc {
  id: number;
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

export interface CmsAnimalDoc {
  id: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: string;
  heroImage: string;
  galleryImages?: { url: string }[] | null;
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  conservationTrend?: string | null;
  population?: string | null;
  threats?: { threat: string }[] | null;
  facts?:
    | {
        titleVi: string;
        titleEn: string;
        contentVi: string;
        contentEn: string;
      }[]
    | null;
  miniGame?: {
    type?: string | null;
    config?: Record<string, unknown> | null;
  } | null;
  regions?: (number | { id: number; slug: string })[] | null;
}
