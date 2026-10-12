import {
  BUS_TRIP_SAMPLE_EVENT,
  BUS_TRIP_SAMPLE_EVENT_CODE,
  BUS_TRIP_SAMPLE_SPECIES,
} from "@/data/bus-trip-sample";
import { parseBusTripEvent, parseBusTripSpecies } from "@/lib/bus-trip";
import { CatalogError } from "@/lib/catalog";
import { isSlug } from "@/lib/guards";
import type { BusTripEvent, BusTripSpecies } from "@/types/bus-trip";

export interface BusTripData {
  event: BusTripEvent;
  species: BusTripSpecies[];
}

/**
 * TEMPORARY: reads the hard-coded sample through the Firestore validators.
 * Replaced by a `busTrip/{eventCode}` getter in `firestore.ts` once the
 * collection is published; there is no fallback between the two.
 */
export async function getBusTrip(eventCode: string): Promise<BusTripData> {
  if (!isSlug(eventCode) || eventCode !== BUS_TRIP_SAMPLE_EVENT_CODE)
    throw new CatalogError("not-found");
  return {
    event: parseBusTripEvent(BUS_TRIP_SAMPLE_EVENT, eventCode),
    species: Object.entries(BUS_TRIP_SAMPLE_SPECIES).map(([slug, doc]) =>
      parseBusTripSpecies(doc, slug),
    ),
  };
}
