// Reads go to the server on purpose: with the backend unreachable, plain
// `getDocs` resolves from the (empty) memory cache and the catalog looks
// empty instead of failing, so nothing offers a retry.
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  query,
  where,
} from "firebase/firestore";

import {
  optionalText,
  parseAnimalProfile,
  parseQuickQuiz,
  parseThreatCards,
} from "@/lib/animal-journal";
import { parseAnimalResearch } from "@/lib/animal-research";
import { parseBusTrip } from "@/lib/bus-trip";
import {
  CatalogError,
  hydrateAnimalRegions,
  hydrateRegionAnimals,
} from "@/lib/catalog";
import { getDb } from "@/lib/firebase";
import { isSlug } from "@/lib/guards";
import type { Animal } from "@/types/animal";
import type { BusTripData } from "@/types/bus-trip";
import type { Park } from "@/types/park";
import type {
  ParkAnimalRecord,
  ParkAnimalRecordWithPark,
} from "@/types/parkAnimalRecord";
import type { Region, RegionBase } from "@/types/region";

function requireDb() {
  const db = getDb();
  if (!db) throw new CatalogError("not-configured");
  return db;
}

function mapRegionDoc(data: Record<string, unknown>, slug: string): RegionBase {
  return {
    slug,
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
}

function mapAnimalDoc(
  data: Record<string, unknown>,
  regions: RegionBase[],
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
    storyVi: (data.storyVi as string | undefined) ?? "",
    storyEn: (data.storyEn as string | undefined) ?? "",
    threats: (data.threats as string[]) ?? [],
    threatCards: parseThreatCards(data.threatCards),
    facts: (data.facts as Animal["facts"]) ?? [],
    profile: parseAnimalProfile(data.profile),
    quickQuiz: parseQuickQuiz(data.quickQuiz),
    games: data.games,
    conservationTrend: (data.conservationTrend as string) ?? null,
    population: (data.population as string) ?? null,
    regionSlugs: (data.regionSlugs as string[]) ?? [],
    greenEnergyScore: data.greenEnergyScore as number | undefined,
    ...parseAnimalResearch(data),
    regions: [],
  };
  return hydrateAnimalRegions(base, regions);
}

async function fetchAllAnimalsRaw(): Promise<Animal[]> {
  const db = requireDb();

  const snap = await getDocsFromServer(collection(db, "animals"));
  if (snap.empty) return [];

  const regions = await fetchAllRegionsRaw();
  return snap.docs.map((d) =>
    mapAnimalDoc({ ...d.data(), slug: d.id }, regions),
  );
}

async function fetchAllRegionsRaw(): Promise<RegionBase[]> {
  const snap = await getDocsFromServer(collection(requireDb(), "regions"));
  return snap.docs.map((d) => mapRegionDoc(d.data(), d.id));
}

export async function getRegionBySlug(slug: string): Promise<Region> {
  const db = requireDb();
  const snap = await getDocFromServer(doc(db, "regions", slug));
  if (!snap.exists()) throw new CatalogError("not-found");

  const animals = await fetchAllAnimalsRaw();
  return hydrateRegionAnimals(mapRegionDoc(snap.data(), snap.id), animals);
}

export async function getAnimalBySlug(slug: string): Promise<Animal> {
  const db = requireDb();
  const snap = await getDocFromServer(doc(db, "animals", slug));
  if (!snap.exists()) throw new CatalogError("not-found");

  const regions = await fetchAllRegionsRaw();
  return mapAnimalDoc({ ...snap.data(), slug: snap.id }, regions);
}

export async function getAllAnimals(): Promise<Animal[]> {
  return fetchAllAnimalsRaw();
}

/** One read per collection for the map, rather than one catalog read per province. */
export async function getMapRegions(): Promise<Region[]> {
  const [regions, snapshot] = await Promise.all([
    fetchAllRegionsRaw(),
    getDocsFromServer(collection(requireDb(), "animals")),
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
    regionSlug: data.regionSlug as string,
    lat: data.lat as number,
    lng: data.lng as number,
    heroImage: data.heroImage as string,
    descriptionVi: data.descriptionVi as string,
    descriptionEn: data.descriptionEn as string,
    zones: (data.zones as Park["zones"]) ?? [],
    animalSlugs: (data.animalSlugs as string[]) ?? [],
    visitorInfo: (data.visitorInfo as Park["visitorInfo"]) ?? {},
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
  const snap = await getDocsFromServer(collection(db, "parks"));

  return snap.docs.map((d) => mapParkDoc({ ...d.data(), slug: d.id }));
}

export async function getParkBySlug(slug: string): Promise<Park> {
  const db = requireDb();
  const snap = await getDocFromServer(doc(db, "parks", slug));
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
  const snap = await getDocsFromServer(q);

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

/**
 * One "Chuyến xe Eneden" event and the species set up for it. A deleted
 * event doc reads as not found, which the page shows as "event over".
 */
export async function getBusTrip(eventCode: string): Promise<BusTripData> {
  if (!isSlug(eventCode)) throw new CatalogError("not-found");
  const ref = doc(requireDb(), "busTrip", eventCode);
  const [event, species] = await Promise.all([
    getDocFromServer(ref),
    getDocsFromServer(collection(ref, "species")),
  ]);
  if (!event.exists()) throw new CatalogError("not-found");
  return parseBusTrip(
    event.data(),
    species.docs.map((d) => ({ id: d.id, data: d.data() })),
    eventCode,
  );
}
