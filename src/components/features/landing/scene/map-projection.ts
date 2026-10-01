import { isMekongDeltaProvince } from "@/data/mekong-delta";
import type { ProvinceCollection } from "@/types/geo";

/** Rough centre of the Mekong Delta, in degrees. */
export const MAP_CENTER = { lng: 105.6, lat: 9.85 } as const;
/** World units per degree. */
export const MAP_SCALE = 2.6;

type Position = [number, number];
type Ring = Position[];

export interface ProjectedPolygon {
  outer: [number, number][];
  holes: [number, number][][];
}

/**
 * Project lng/lat onto the XZ plane: east is +x, north is -z (away from the
 * camera), so the map reads like a paper map seen from the south.
 */
export function projectLngLat(lng: number, lat: number): [number, number] {
  return [
    (lng - MAP_CENTER.lng) * MAP_SCALE,
    -(lat - MAP_CENTER.lat) * MAP_SCALE,
  ];
}

function polygonsOf(geometry: {
  type: string;
  coordinates: unknown;
}): Ring[][] {
  if (geometry.type === "Polygon") return [geometry.coordinates as Ring[]];
  if (geometry.type === "MultiPolygon") return geometry.coordinates as Ring[][];
  return [];
}

/** Every Mekong Delta province polygon, projected into scene space. */
export function projectMekongProvinces(
  collection: ProvinceCollection,
): { name: string; polygons: ProjectedPolygon[] }[] {
  return collection.features
    .filter((feature) => isMekongDeltaProvince(feature.properties.name))
    .map((feature) => ({
      name: feature.properties.name,
      polygons: polygonsOf(feature.geometry)
        .filter((rings) => rings.length > 0 && rings[0].length >= 3)
        .map(([outer, ...holes]) => ({
          outer: outer.map(([lng, lat]) => projectLngLat(lng, lat)),
          holes: holes.map((hole) =>
            hole.map(([lng, lat]) => projectLngLat(lng, lat)),
          ),
        })),
    }));
}

/** Axis-aligned XZ bounds of projected polygons: [minX, minZ, maxX, maxZ]. */
export function projectedBounds(
  polygons: ProjectedPolygon[],
): [number, number, number, number] {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const polygon of polygons) {
    for (const [x, z] of polygon.outer) {
      minX = Math.min(minX, x);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxZ = Math.max(maxZ, z);
    }
  }
  return [minX, minZ, maxX, maxZ];
}
