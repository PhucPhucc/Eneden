import type { Animal } from "@/types/animal";
import type { ParkZone } from "@/types/park";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

interface ParkMapMarker {
  animal: Animal;
  record: ParkAnimalRecordWithPark;
  zone: ParkZone | undefined;
  lat: number;
  lng: number;
}

export function buildParkMapMarkers(
  animals: Animal[],
  zones: ParkZone[],
  records: ParkAnimalRecordWithPark[],
): ParkMapMarker[] {
  const animalBySlug = new Map(animals.map((animal) => [animal.slug, animal]));
  const zoneById = new Map(zones.map((zone) => [zone.id, zone]));

  return records.flatMap((record) => {
    const animal = animalBySlug.get(record.animalSlug);
    const lat = record.markerLat;
    const lng = record.markerLng;

    if (
      !animal ||
      typeof lat !== "number" ||
      typeof lng !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      Math.abs(lat) > 90 ||
      Math.abs(lng) > 180
    ) {
      return [];
    }

    return [
      {
        animal,
        record,
        zone: record.zoneId ? zoneById.get(record.zoneId) : undefined,
        lat,
        lng,
      },
    ];
  });
}
