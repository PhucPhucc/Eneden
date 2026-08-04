import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { resolveAnimalModel3dUrl } from "@/data/animal-models";
import {
  getSeedAnimals,
  getSeedRegions,
  hydrateAnimalRegions,
  hydrateRegionAnimals,
  SEED_ANIMALS,
  SEED_REGIONS,
} from "@/data/seed-data";
import {
  SEED_PARK_ANIMAL_RECORDS,
  SEED_PARKS,
  SEED_SIGHTING_LOGS,
} from "@/data/seed-parks";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import type { Animal } from "@/types/animal";
import type { Park } from "@/types/park";
import type {
  ParkAnimalRecord,
  ParkAnimalRecordEnriched,
  ParkAnimalRecordWithPark,
  SightingLog,
} from "@/types/parkAnimalRecord";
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
    model3dUrl: resolveAnimalModel3dUrl(data.slug as string, data.model3dUrl),
    soundscapeUrl: data.soundscapeUrl as string | undefined,
    galleryImages: (data.galleryImages as string[]) ?? [],
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    storyVi: data.storyVi as string,
    storyEn: data.storyEn as string,
    threats: (data.threats as string[]) ?? [],
    facts: (data.facts as Animal["facts"]) ?? [],
    miniGame: (data.miniGame as Animal["miniGame"]) ?? {
      type: "quiz",
      config: {},
    },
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

/* -------------------------------------------------------------------------- */
/* Parks (Giai đoạn 3 — Vườn đối tác)                                        */
/* -------------------------------------------------------------------------- */

function mapParkDoc(data: Record<string, unknown>): Park {
  return {
    slug: data.slug as string,
    nameVi: data.nameVi as string,
    nameEn: data.nameEn as string,
    type: data.type as Park["type"],
    partnerOrgName: data.partnerOrgName as string,
    partnerOrgLogoUrl: data.partnerOrgLogoUrl as string | undefined,
    regionSlug: data.regionSlug as string,
    lat: data.lat as number,
    lng: data.lng as number,
    heroImage: data.heroImage as string,
    illustratedMapImage: data.illustratedMapImage as string,
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    zones: (data.zones as Park["zones"]) ?? [],
    animalSlugs: (data.animalSlugs as string[]) ?? [],
    visitorInfo: (data.visitorInfo as Park["visitorInfo"]) ?? {},
    onlineInteraction:
      (data.onlineInteraction as Park["onlineInteraction"]) ?? {
        virtualTourEnabled: false,
      },
    ecoTours: (data.ecoTours as Park["ecoTours"]) ?? [],
    status: (data.status as Park["status"]) ?? "active",
  };
}

function mapParkAnimalRecordDoc(
  data: Record<string, unknown>,
): ParkAnimalRecord {
  return {
    id: data.id as string,
    parkSlug: data.parkSlug as string,
    animalSlug: data.animalSlug as string,
    zoneId: data.zoneId as string | undefined,
    populationCount: (data.populationCount as number) ?? 0,
    populationHistory:
      (data.populationHistory as ParkAnimalRecord["populationHistory"]) ?? [],
    growthBreakdown: data.growthBreakdown as
      ParkAnimalRecord["growthBreakdown"] | undefined,
    healthStatus: data.healthStatus as ParkAnimalRecord["healthStatus"],
    healthNotesVi: data.healthNotesVi as string | undefined,
    healthNotesEn: data.healthNotesEn as string | undefined,
    localThreats: (data.localThreats as string[]) ?? [],
    feedingProgram: data.feedingProgram as
      ParkAnimalRecord["feedingProgram"] | undefined,
    habitatNotesVi: data.habitatNotesVi as string | undefined,
    habitatNotesEn: data.habitatNotesEn as string | undefined,
    lastUpdatedBy: data.lastUpdatedBy as string,
    lastUpdatedAt: data.lastUpdatedAt as string,
    markerLat: data.markerLat as number | undefined,
    markerLng: data.markerLng as number | undefined,
  };
}

export async function getParks(): Promise<Park[]> {
  if (!isFirebaseConfigured()) return SEED_PARKS;

  const db = getDb();
  if (!db) return SEED_PARKS;

  const snap = await getDocs(collection(db, "parks"));
  if (snap.empty) return SEED_PARKS;

  return snap.docs.map((d) => mapParkDoc(d.data() as Record<string, unknown>));
}

export async function getParkBySlug(slug: string): Promise<Park> {
  if (!isFirebaseConfigured()) {
    const park = SEED_PARKS.find((p) => p.slug === slug);
    if (!park) throw new Error("Park not found");
    return park;
  }

  const db = getDb();
  if (!db) {
    const park = SEED_PARKS.find((p) => p.slug === slug);
    if (!park) throw new Error("Park not found");
    return park;
  }

  const snap = await getDoc(doc(db, "parks", slug));
  if (!snap.exists()) {
    const fallback = SEED_PARKS.find((p) => p.slug === slug);
    if (fallback) return fallback;
    throw new Error("Park not found");
  }

  return mapParkDoc(snap.data() as Record<string, unknown>);
}

async function fetchParkAnimalRecordsRaw(
  filterKey: "parkSlug" | "animalSlug",
  value: string,
): Promise<ParkAnimalRecord[]> {
  const seedMatches = SEED_PARK_ANIMAL_RECORDS.filter(
    (r) => r[filterKey] === value,
  );

  if (!isFirebaseConfigured()) return seedMatches;

  const db = getDb();
  if (!db) return seedMatches;

  const q = query(
    collection(db, "parkAnimalRecords"),
    where(filterKey, "==", value),
  );
  const snap = await getDocs(q);
  if (snap.empty) return seedMatches;

  return snap.docs.map((d) =>
    mapParkAnimalRecordDoc(d.data() as Record<string, unknown>),
  );
}

export async function getSightingLogs(
  recordId: string,
): Promise<SightingLog[]> {
  const seedLogs = SEED_SIGHTING_LOGS[recordId] ?? [];

  if (!isFirebaseConfigured()) return seedLogs;

  const db = getDb();
  if (!db) return seedLogs;

  const snap = await getDocs(
    collection(db, "parkAnimalRecords", recordId, "sightings"),
  );
  if (snap.empty) return seedLogs;

  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as SightingLog)
    .sort((a, b) => b.dateObserved.localeCompare(a.dateObserved));
}

async function hydrateWithLatestSighting(
  records: ParkAnimalRecord[],
): Promise<ParkAnimalRecordEnriched[]> {
  return Promise.all(
    records.map(async (record) => {
      const sightings = await getSightingLogs(record.id);
      return {
        ...record,
        latestSighting: sightings[0],
      };
    }),
  );
}

/** Tất cả hồ sơ quản lý loài của 1 vườn cụ thể (dùng trong trang /park/[slug]) */
export async function getParkAnimalRecordsForPark(
  park: Park,
): Promise<ParkAnimalRecordWithPark[]> {
  const records = await fetchParkAnimalRecordsRaw("parkSlug", park.slug);
  const enriched = await hydrateWithLatestSighting(records);
  return enriched.map((record) => ({
    ...record,
    parkNameVi: park.nameVi,
    parkNameEn: park.nameEn,
  }));
}

/**
 * Tất cả hồ sơ quản lý của 1 loài trên toàn bộ vườn đối tác (dùng trong chapter
 * "Quản lý minh bạch" ở trang chi tiết loài).
 */
export async function getParkAnimalRecordsByAnimalSlug(
  animalSlug: string,
): Promise<ParkAnimalRecordWithPark[]> {
  const records = await fetchParkAnimalRecordsRaw("animalSlug", animalSlug);
  if (records.length === 0) return [];

  const parks = await getParks();
  const parkBySlug = new Map(parks.map((p) => [p.slug, p]));

  const enriched = await hydrateWithLatestSighting(records);
  return enriched.map((record) => {
    const park = parkBySlug.get(record.parkSlug);
    return {
      ...record,
      parkNameVi: park?.nameVi ?? record.parkSlug,
      parkNameEn: park?.nameEn ?? record.parkSlug,
    };
  });
}
