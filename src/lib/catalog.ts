import { hasPlayableGames } from "@/lib/animal-games";
import type { Animal } from "@/types/animal";
import type { Region } from "@/types/region";

export function hydrateAnimalRegions(
  animal: Animal,
  regions: Omit<Region, "totalAnimals" | "animals">[],
): Animal {
  return {
    ...animal,
    regions: regions
      .filter((region) => animal.regionSlugs.includes(region.slug))
      .map(
        ({
          slug,
          nameVi,
          nameEn,
          province,
          lat,
          lng,
          heroImage,
          descriptionVi,
          descriptionEn,
        }) => ({
          slug,
          nameVi,
          nameEn,
          province,
          lat,
          lng,
          heroImage,
          descriptionVi,
          descriptionEn,
        }),
      ),
  };
}

export function hydrateRegionAnimals(
  region: Omit<Region, "totalAnimals" | "animals">,
  animals: Animal[],
): Region {
  const summaries = animals
    .filter((animal) => region.animalSlugs.includes(animal.slug))
    .map((animal) => ({
      slug: animal.slug,
      nameVi: animal.nameVi,
      nameEn: animal.nameEn,
      redListStatus: animal.redListStatus,
      heroImage: animal.heroImage,
      hasPlayableGames: hasPlayableGames(animal),
    }));
  return { ...region, totalAnimals: summaries.length, animals: summaries };
}

export class CatalogError extends Error {
  constructor(public readonly code: "not-found" | "not-configured") {
    super(
      code === "not-found"
        ? "Catalog document not found"
        : "Firebase client configuration is missing",
    );
    this.name = "CatalogError";
  }
}
