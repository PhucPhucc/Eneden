import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  optionalText,
  parseAnimalProfile,
  parseQuickQuiz,
  parseThreatCards,
} from "@/lib/animal-journal";
import {
  CatalogError,
  hydrateAnimalRegions,
  hydrateRegionAnimals,
} from "@/lib/catalog";
import { getDb } from "@/lib/firebase";
import type { Animal } from "@/types/animal";
import type { Park } from "@/types/park";
import type {
  ParkAnimalRecord,
  ParkAnimalRecordWithPark,
} from "@/types/parkAnimalRecord";
import type { Region } from "@/types/region";

function requireDb() {
  const db = getDb();
  if (!db) throw new CatalogError("not-configured");
  return db;
}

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
    taglineVi: optionalText(data.taglineVi),
    taglineEn: optionalText(data.taglineEn),
    redListStatus: data.redListStatus as Animal["redListStatus"],
    heroImage: data.heroImage as string,
    model3dUrl:
      typeof data.model3dUrl === "string"
        ? data.model3dUrl.trim() || undefined
        : undefined,
    soundscapeUrl: data.soundscapeUrl as string | undefined,
    galleryImages: (data.galleryImages as string[]) ?? [],
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    storyVi: data.storyVi as string,
    storyEn: data.storyEn as string,
    threats: (data.threats as string[]) ?? [],
    threatCards: parseThreatCards(data.threatCards),
    facts: (data.facts as Animal["facts"]) ?? [],
    profile: parseAnimalProfile(data.profile),
    quickQuiz: parseQuickQuiz(data.quickQuiz),
    games: data.games,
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
  const db = requireDb();

  const snap = await getDocs(collection(db, "animals"));
  if (snap.empty) return [];

  const regions = await fetchAllRegionsRaw();
  return snap.docs.map((d) =>
    mapAnimalDoc({ ...d.data(), slug: d.id }, regions),
  );
}

async function fetchAllRegionsRaw(): Promise<
  Omit<Region, "totalAnimals" | "animals">[]
> {
  const db = requireDb();

  const snap = await getDocs(collection(db, "regions"));

  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      slug: d.id,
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

export async function getRegionBySlug(slug: string): Promise<Region> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "regions", slug));
  if (!snap.exists()) throw new CatalogError("not-found");

  const animals = await fetchAllAnimalsRaw();
  return mapRegionDoc({ ...snap.data(), slug: snap.id }, animals);
}

export async function getAnimalBySlug(slug: string): Promise<Animal> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "animals", slug));
  if (!snap.exists()) throw new CatalogError("not-found");

  const regions = await fetchAllRegionsRaw();
  return mapAnimalDoc({ ...snap.data(), slug: snap.id }, regions);
}

export async function getRandomAnimals(limit = 6): Promise<Animal[]> {
  const all = await fetchAllAnimalsRaw();
  return shuffle(all).slice(0, Math.min(limit, all.length));
}

export async function getAllAnimals(): Promise<Animal[]> {
  return fetchAllAnimalsRaw();
}

/** One read per collection for the map, rather than one catalog read per province. */
export async function getMapRegions(): Promise<Region[]> {
  const [regions, snapshot] = await Promise.all([
    fetchAllRegionsRaw(),
    getDocs(collection(requireDb(), "animals")),
  ]);
  const animals = snapshot.docs.map((entry) =>
    mapAnimalDoc({ ...entry.data(), slug: entry.id }, regions),
  );
  return regions.map((region) => hydrateRegionAnimals(region, animals));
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
  const db = requireDb();
  const snap = await getDocs(collection(db, "parks"));

  return snap.docs.map((d) => mapParkDoc({ ...d.data(), slug: d.id }));
}

export async function getParkBySlug(slug: string): Promise<Park> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "parks", slug));
  if (!snap.exists()) throw new CatalogError("not-found");

  return mapParkDoc({ ...snap.data(), slug: snap.id });
}

async function fetchParkAnimalRecordsRaw(
  parkSlug: string,
): Promise<ParkAnimalRecord[]> {
  const db = requireDb();
  const q = query(
    collection(db, "parkAnimalRecords"),
    where("parkSlug", "==", parkSlug),
  );
  const snap = await getDocs(q);

  return snap.docs.map((d) =>
    mapParkAnimalRecordDoc({ ...d.data(), id: d.id }),
  );
}

/** Tất cả hồ sơ quản lý loài của 1 vườn cụ thể (dùng trong trang /park/[slug]) */
export async function getParkAnimalRecordsForPark(
  park: Park,
): Promise<ParkAnimalRecordWithPark[]> {
  // Map markers do not display sightings; keep that subcollection off this path.
  const records = await fetchParkAnimalRecordsRaw(park.slug);
  return records.map((record) => ({
    ...record,
    parkNameVi: park.nameVi,
    parkNameEn: park.nameEn,
  }));
}
