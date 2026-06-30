import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  getSeedAnimals,
  getSeedRegions,
  hydrateAnimalRegions,
  hydrateRegionAnimals,
  SEED_ANIMALS,
  SEED_REGIONS,
} from "@/data/seed-data";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import type { Animal } from "@/types/animal";
import type { Region } from "@/types/region";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function mapRegionDoc(
  data: Record<string, unknown>,
  animals: Animal[],
): Region {
  const base = {
    slug: data.slug as string,
    nameVi: data.nameVi as string,
    nameEn: data.nameEn as string,
    province: data.province as string,
    lat: data.lat as number,
    lng: data.lng as number,
    heroImage: data.heroImage as string,
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    animalSlugs: (data.animalSlugs as string[]) ?? [],
    ecoTours: data.ecoTours as Region["ecoTours"],
  };
  return hydrateRegionAnimals(base, animals);
}

function mapAnimalDoc(
  data: Record<string, unknown>,
  regions: Omit<Region, "totalAnimals" | "animals">[],
): Animal {
  const base: Animal = {
    slug: data.slug as string,
    nameVi: data.nameVi as string,
    nameEn: data.nameEn as string,
    scientificName: data.scientificName as string,
    redListStatus: data.redListStatus as Animal["redListStatus"],
    heroImage: data.heroImage as string,
    model3dUrl: data.model3dUrl as string | undefined,
    soundscapeUrl: data.soundscapeUrl as string | undefined,
    galleryImages: (data.galleryImages as string[]) ?? [],
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    storyVi: data.storyVi as string,
    storyEn: data.storyEn as string,
    threats: (data.threats as string[]) ?? [],
    facts: (data.facts as Animal["facts"]) ?? [],
    miniGame: data.miniGame as Animal["miniGame"],
    conservationTrend: (data.conservationTrend as string) ?? null,
    population: (data.population as string) ?? null,
    regionSlugs: (data.regionSlugs as string[]) ?? [],
    greenEnergyScore: data.greenEnergyScore as number | undefined,
    regions: [],
  };
  return hydrateAnimalRegions(base, regions);
}

async function fetchAllAnimalsRaw(): Promise<Animal[]> {
  const db = getDb();
  if (!db) return getSeedAnimals();

  const snap = await getDocs(collection(db, "animals"));
  if (snap.empty) return getSeedAnimals();

  const regions = await fetchAllRegionsRaw();
  return snap.docs.map((d) =>
    mapAnimalDoc(d.data() as Record<string, unknown>, regions),
  );
}

async function fetchAllRegionsRaw(): Promise<
  Omit<Region, "totalAnimals" | "animals">[]
> {
  const db = getDb();
  if (!db) return SEED_REGIONS;

  const snap = await getDocs(collection(db, "regions"));
  if (snap.empty) return SEED_REGIONS;

  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      slug: data.slug as string,
      nameVi: data.nameVi as string,
      nameEn: data.nameEn as string,
      province: data.province as string,
      lat: data.lat as number,
      lng: data.lng as number,
      heroImage: data.heroImage as string,
      descriptionVi: data.descriptionVi as string,
      descriptionEn: data.descriptionEn as string,
      animalSlugs: (data.animalSlugs as string[]) ?? [],
      ecoTours: data.ecoTours as Region["ecoTours"],
    };
  });
}

export async function getRegions(): Promise<Region[]> {
  if (!isFirebaseConfigured()) return getSeedRegions();

  const animals = await fetchAllAnimalsRaw();
  const regions = await fetchAllRegionsRaw();
  return regions.map((r) => hydrateRegionAnimals(r, animals));
}

export async function getRegionBySlug(slug: string): Promise<Region> {
  if (!isFirebaseConfigured()) {
    const region = getSeedRegions().find((r) => r.slug === slug);
    if (!region) throw new Error("Region not found");
    return region;
  }

  const db = getDb();
  if (!db) {
    const region = getSeedRegions().find((r) => r.slug === slug);
    if (!region) throw new Error("Region not found");
    return region;
  }

  const snap = await getDoc(doc(db, "regions", slug));
  if (!snap.exists()) throw new Error("Region not found");

  const animals = await fetchAllAnimalsRaw();
  return mapRegionDoc(snap.data() as Record<string, unknown>, animals);
}

export async function getAnimalBySlug(slug: string): Promise<Animal> {
  if (!isFirebaseConfigured()) {
    const animal = getSeedAnimals().find((a) => a.slug === slug);
    if (!animal) throw new Error("Animal not found");
    return animal;
  }

  const db = getDb();
  if (!db) {
    const animal = getSeedAnimals().find((a) => a.slug === slug);
    if (!animal) throw new Error("Animal not found");
    return animal;
  }

  const snap = await getDoc(doc(db, "animals", slug));
  if (!snap.exists()) throw new Error("Animal not found");

  const regions = await fetchAllRegionsRaw();
  return mapAnimalDoc(snap.data() as Record<string, unknown>, regions);
}

export async function getRandomAnimals(limit = 6): Promise<Animal[]> {
  const all = await fetchAllAnimalsRaw();
  return shuffle(all).slice(0, Math.min(limit, all.length));
}

export async function getAllAnimals(): Promise<Animal[]> {
  return fetchAllAnimalsRaw();
}

export async function getAnimalsByRegionSlug(slug: string): Promise<Animal[]> {
  const all = await fetchAllAnimalsRaw();
  return all.filter((a) => a.regionSlugs.includes(slug));
}

export async function getAnimalsByStatus(
  status: Animal["redListStatus"],
): Promise<Animal[]> {
  if (!isFirebaseConfigured()) {
    return SEED_ANIMALS.filter((a) => a.redListStatus === status).map((a) =>
      hydrateAnimalRegions(a, SEED_REGIONS),
    );
  }

  const db = getDb();
  if (!db) {
    return SEED_ANIMALS.filter((a) => a.redListStatus === status).map((a) =>
      hydrateAnimalRegions(a, SEED_REGIONS),
    );
  }

  const q = query(
    collection(db, "animals"),
    where("redListStatus", "==", status),
  );
  const snap = await getDocs(q);
  const regions = await fetchAllRegionsRaw();
  return snap.docs.map((d) =>
    mapAnimalDoc(d.data() as Record<string, unknown>, regions),
  );
}
