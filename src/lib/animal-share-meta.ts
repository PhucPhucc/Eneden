import { unstable_cache } from "next/cache";

import { getAnimalBySlug } from "@/lib/firestore";

export interface AnimalShareMeta {
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  taglineVi?: string;
  taglineEn?: string;
  heroImage: string;
}

/**
 * Server-side lookup for Open Graph tags, so links pasted into Facebook, Zalo
 * or X show the species. Cached like the chatbot catalog; null when missing.
 */
export const getAnimalShareMeta = unstable_cache(
  async (slug: string): Promise<AnimalShareMeta | null> => {
    try {
      const animal = await getAnimalBySlug(slug);
      return {
        nameVi: animal.nameVi,
        nameEn: animal.nameEn,
        descriptionVi: animal.descriptionVi ?? "",
        descriptionEn: animal.descriptionEn ?? "",
        taglineVi: animal.taglineVi,
        taglineEn: animal.taglineEn,
        heroImage: animal.heroImage,
      };
    } catch {
      return null;
    }
  },
  ["eneden-animal-share-meta"],
  { revalidate: 300 },
);
