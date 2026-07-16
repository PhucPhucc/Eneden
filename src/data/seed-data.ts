import type { Animal, AnimalFact } from "@/types/animal";
import type { Region } from "@/types/region";
import type { Product } from "@/types/shop";

import { getBundledAnimalModel3dUrl } from "./animal-models";
import rawAnimals from "./Seed/Animal.json";
import rawRegions from "./Seed/Region.json";
import rawRegionAnimals from "./Seed/RegionAnimal.json";

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80";

type RawFact =
  | AnimalFact
  | {
      id?: string;
      vi: string;
      en: string;
    };

type RawAnimal = {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: Animal["redListStatus"];
  heroImage: string;
  galleryImages: string[];
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  threats: string[];
  facts: RawFact[];
  miniGame: Animal["miniGame"];
  conservationTrend?: string | null;
  population?: string | null;
  model3dUrl?: string;
  soundscapeUrl?: string;
  greenEnergyScore?: number;
};

type RawRegion = {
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
  ecoTours?: Region["ecoTours"];
};

type RawRegionAnimal = {
  animalId: string;
  regionId: string;
};

function isPublicUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}

function normalizeHeroImage(url: string): string {
  return isPublicUrl(url) ? url : PLACEHOLDER_IMAGE;
}

function normalizeLng(slug: string, lat: number, lng: number): number {
  if (slug === "tien-giang" && lat === lng) {
    return 106.3423;
  }
  return lng;
}

function isLegacyFact(
  fact: RawFact,
): fact is { id?: string; vi: string; en: string } {
  return "vi" in fact && "en" in fact && !("titleVi" in fact);
}

function mapFact(fact: RawFact): AnimalFact {
  if (!isLegacyFact(fact)) {
    return fact;
  }

  const titleVi = fact.vi.trim();
  const contentEn = fact.en.trim();

  return {
    titleVi,
    titleEn: titleVi,
    contentVi: titleVi.length > 120 ? titleVi : contentEn,
    contentEn,
  };
}

function buildRegionAnimalMaps(
  animals: RawAnimal[],
  regions: RawRegion[],
  links: RawRegionAnimal[],
) {
  const animalIdToSlug = new Map(animals.map((a) => [a.id, a.slug]));
  const regionIdToSlug = new Map(regions.map((r) => [r.id, r.slug]));

  const animalRegionSlugs = new Map<string, Set<string>>();
  const regionAnimalSlugs = new Map<string, Set<string>>();

  for (const link of links) {
    const animalSlug = animalIdToSlug.get(link.animalId);
    const regionSlug = regionIdToSlug.get(link.regionId);
    if (!animalSlug || !regionSlug) continue;

    if (!animalRegionSlugs.has(animalSlug)) {
      animalRegionSlugs.set(animalSlug, new Set());
    }
    animalRegionSlugs.get(animalSlug)!.add(regionSlug);

    if (!regionAnimalSlugs.has(regionSlug)) {
      regionAnimalSlugs.set(regionSlug, new Set());
    }
    regionAnimalSlugs.get(regionSlug)!.add(animalSlug);
  }

  return { animalRegionSlugs, regionAnimalSlugs };
}

function toRegionDoc(
  raw: RawRegion,
  regionAnimalSlugs: Map<string, Set<string>>,
): Omit<Region, "totalAnimals" | "animals"> {
  return {
    slug: raw.slug,
    nameVi: raw.nameVi,
    nameEn: raw.nameEn,
    province: raw.province,
    lat: raw.lat,
    lng: normalizeLng(raw.slug, raw.lat, raw.lng),
    heroImage: normalizeHeroImage(raw.heroImage),
    descriptionVi: raw.descriptionVi,
    descriptionEn: raw.descriptionEn,
    animalSlugs: [...(regionAnimalSlugs.get(raw.slug) ?? [])].sort(),
    ecoTours: raw.ecoTours ?? [],
  };
}

function toAnimalDoc(
  raw: RawAnimal,
  animalRegionSlugs: Map<string, Set<string>>,
): Animal {
  return {
    slug: raw.slug,
    nameVi: raw.nameVi.trim(),
    nameEn: raw.nameEn.trim(),
    scientificName: raw.scientificName.trim(),
    redListStatus: raw.redListStatus,
    heroImage: normalizeHeroImage(raw.heroImage),
    model3dUrl: raw.model3dUrl || getBundledAnimalModel3dUrl(raw.slug),
    soundscapeUrl: raw.soundscapeUrl,
    galleryImages: raw.galleryImages.map(normalizeHeroImage),
    descriptionVi: raw.descriptionVi,
    descriptionEn: raw.descriptionEn,
    storyVi: raw.storyVi,
    storyEn: raw.storyEn,
    threats: raw.threats ?? [],
    facts: raw.facts.map(mapFact),
    miniGame: raw.miniGame,
    conservationTrend: raw.conservationTrend ?? null,
    population: raw.population ?? null,
    regionSlugs: [...(animalRegionSlugs.get(raw.slug) ?? [])].sort(),
    greenEnergyScore: raw.greenEnergyScore,
    regions: [],
  };
}

const animals = rawAnimals as RawAnimal[];
const regions = rawRegions as RawRegion[];
const regionAnimals = rawRegionAnimals as RawRegionAnimal[];

const { animalRegionSlugs, regionAnimalSlugs } = buildRegionAnimalMaps(
  animals,
  regions,
  regionAnimals,
);

export const SEED_REGIONS: Omit<Region, "totalAnimals" | "animals">[] = regions
  .map((region) => toRegionDoc(region, regionAnimalSlugs))
  .sort((a, b) => a.slug.localeCompare(b.slug));

export const SEED_ANIMALS: Animal[] = animals
  .map((animal) => toAnimalDoc(animal, animalRegionSlugs))
  .sort((a, b) => a.slug.localeCompare(b.slug));

/** No product export yet — shop is Phase 2 */
export const SEED_PRODUCTS: Product[] = [];

export function hydrateAnimalRegions(
  animal: Animal,
  seedRegions: Omit<Region, "totalAnimals" | "animals">[],
): Animal {
  return {
    ...animal,
    regions: seedRegions
      .filter((r) => animal.regionSlugs.includes(r.slug))
      .map((r) => ({
        slug: r.slug,
        nameVi: r.nameVi,
        nameEn: r.nameEn,
        province: r.province,
        lat: r.lat,
        lng: r.lng,
        heroImage: r.heroImage,
        descriptionVi: r.descriptionVi,
        descriptionEn: r.descriptionEn,
      })),
  };
}

export function hydrateRegionAnimals(
  region: Omit<Region, "totalAnimals" | "animals">,
  animals: Animal[],
): Region {
  const regionAnimals = animals
    .filter((a) => region.animalSlugs.includes(a.slug))
    .map((a) => ({
      slug: a.slug,
      nameVi: a.nameVi,
      nameEn: a.nameEn,
      redListStatus: a.redListStatus,
      heroImage: a.heroImage,
    }));

  return {
    ...region,
    totalAnimals: regionAnimals.length,
    animals: regionAnimals,
  };
}

export function getSeedRegions(): Region[] {
  return SEED_REGIONS.map((r) => hydrateRegionAnimals(r, SEED_ANIMALS));
}

export function getSeedAnimals(): Animal[] {
  return SEED_ANIMALS.map((a) => hydrateAnimalRegions(a, SEED_REGIONS));
}

/** Firestore documents — strip hydrated fields */
export function getFirestoreAnimalDocs(): Omit<Animal, "regions">[] {
  return SEED_ANIMALS.map(({ regions: _regions, ...doc }) => doc);
}

export function getFirestoreRegionDocs(): Omit<
  Region,
  "totalAnimals" | "animals"
>[] {
  return SEED_REGIONS;
}
