import { geoCentroid } from "d3-geo";

import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import type { ProvinceCollection, ProvinceFeature } from "@/types/geo";
import type { Region, RegionAnimalSummary } from "@/types/region";

type Point = [number, number];
type Polygon = Point[][];

export interface DiscoveryPin {
  id: string;
  regionSlug: string;
  regionNameVi: string;
  regionNameEn: string;
  animal: RegionAnimalSummary;
  coordinates: Point;
}

export function discoveryId(regionSlug: string, animalSlug: string) {
  return JSON.stringify([regionSlug, animalSlug]);
}

function polygons(feature: ProvinceFeature): Polygon[] {
  // Geometry is bundled GeoJSON, never user-provided coordinates.
  if (feature.geometry.type === "Polygon") {
    return [feature.geometry.coordinates as Polygon];
  }
  if (feature.geometry.type === "MultiPolygon") {
    return feature.geometry.coordinates as Polygon[];
  }
  return [];
}

function inRing([x, y]: Point, ring: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function isPointInProvince(point: Point, feature: ProvinceFeature) {
  return polygons(feature).some(
    ([outer, ...holes]) =>
      outer &&
      inRing(point, outer) &&
      !holes.some((hole) => inRing(point, hole)),
  );
}

function seededRandom(seed: string) {
  let state = 2166136261;
  for (const character of seed) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** All distances are CSS pixels at the initial exploration zoom, not degrees. */
export interface DiscoveryLayoutOptions {
  projectionScale?: number;
  labelFontSize?: number;
  obstacles?: DiscoveryObstacle[];
}

export interface DiscoveryObstacle {
  coordinates: Point;
  width: number;
  height: number;
  offsetY?: number;
}

interface Candidate {
  coordinates: Point;
  point: Point;
  clearance: number;
}

interface ScreenObstacle {
  point: Point;
  halfWidth: number;
  halfHeight: number;
}

const DEFAULT_PROJECTION_SCALE = 8500;
const MARKER_RADIUS = 18;
const TARGET_SPACING = 48;

// Same Mercator geometry as the map; translation does not affect distances.
function project([lng, lat]: Point, scale: number): Point {
  const radians = Math.PI / 180;
  return [
    lng * radians * scale,
    -Math.log(Math.tan(Math.PI / 4 + (lat * radians) / 2)) * scale,
  ];
}

function segmentDistance(point: Point, start: Point, end: Point) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(
        0,
        Math.min(
          1,
          ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) /
            lengthSquared,
        ),
      )
    : 0;
  return Math.hypot(point[0] - start[0] - t * dx, point[1] - start[1] - t * dy);
}

function sampleInterior(
  feature: ProvinceFeature,
  seed: string,
  scale: number,
): Candidate[] {
  const geometry = polygons(feature);
  const vertices = geometry.flatMap(([outer]) => outer ?? []);
  if (!vertices.length) return [];
  const minX = Math.min(...vertices.map(([x]) => x));
  const maxX = Math.max(...vertices.map(([x]) => x));
  const minY = Math.min(...vertices.map(([, y]) => y));
  const maxY = Math.max(...vertices.map(([, y]) => y));
  const rings = geometry
    .flat()
    .map((ring) => ring.map((point) => project(point, scale)));
  const random = seededRandom(seed);
  const candidates: Candidate[] = [];
  for (let attempt = 0; attempt < 16384 && candidates.length < 384; attempt++) {
    const coordinates: Point = [
      minX + random() * (maxX - minX),
      minY + random() * (maxY - minY),
    ];
    if (!isPointInProvince(coordinates, feature)) continue;
    const point = project(coordinates, scale);
    let clearance = Infinity;
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        clearance = Math.min(
          clearance,
          segmentDistance(point, ring[i], ring[(i + 1) % ring.length]),
        );
      }
    }
    candidates.push({ coordinates, point, clearance });
  }
  return candidates;
}

function overlapPenalty(distance: number, required: number) {
  return Math.max(0, 1 - distance / required) ** 2;
}

function placementScore(
  candidate: Candidate,
  others: Candidate[],
  obstacles: ScreenObstacle[],
) {
  // Saturating penalties avoid pushing pins to the edges just to maximize separation.
  let score = 3 * overlapPenalty(candidate.clearance, MARKER_RADIUS + 4);
  for (const other of others) {
    const distance = Math.hypot(
      candidate.point[0] - other.point[0],
      candidate.point[1] - other.point[1],
    );
    score +=
      40 * overlapPenalty(distance, 36) +
      6 * overlapPenalty(distance, TARGET_SPACING);
  }
  for (const obstacle of obstacles) {
    const dx = Math.max(
      0,
      Math.abs(candidate.point[0] - obstacle.point[0]) - obstacle.halfWidth,
    );
    const dy = Math.max(
      0,
      Math.abs(candidate.point[1] - obstacle.point[1]) - obstacle.halfHeight,
    );
    score += 4 * overlapPenalty(Math.hypot(dx, dy), MARKER_RADIUS + 4);
  }
  return score;
}

export function buildDiscoveryPins(
  regions: Region[],
  provinces: ProvinceCollection,
  options: DiscoveryLayoutOptions = {},
): DiscoveryPin[] {
  const scale = options.projectionScale ?? DEFAULT_PROJECTION_SCALE;
  const fontSize = options.labelFontSize ?? 12;
  const bySlug = new Map(regions.map((region) => [region.slug, region]));
  const features = [...provinces.features].sort((a, b) =>
    a.properties.name.localeCompare(b.properties.name, "en"),
  );
  const labelObstacles: DiscoveryObstacle[] = features.map((feature) => ({
    coordinates: geoCentroid(feature) as Point,
    // Reserve both locales so switching language never changes the positions.
    width:
      Math.max(
        feature.properties.nameVi.length,
        feature.properties.nameEn.length,
      ) *
      fontSize *
      0.6,
    height: fontSize + 4,
    offsetY: -1,
  }));
  const obstacles = [...labelObstacles, ...(options.obstacles ?? [])].map(
    (obstacle) => {
      const point = project(obstacle.coordinates, scale);
      return {
        point: [point[0], point[1] + (obstacle.offsetY ?? 0)] as Point,
        halfWidth: obstacle.width / 2,
        halfHeight: obstacle.height / 2,
      };
    },
  );
  const entries: {
    pin: DiscoveryPin;
    candidates: Candidate[];
    choice: Candidate;
  }[] = [];
  for (const feature of features) {
    const slug = getRegionSlugFromProvinceName(feature.properties.name);
    const region = slug ? bySlug.get(slug) : undefined;
    if (!region) continue;
    const pool = sampleInterior(feature, region.slug, scale);
    if (!pool.length) continue; // Never substitute an unchecked centroid.
    const animals = [
      ...new Map(
        region.animals.map((animal) => [animal.slug, animal]),
      ).values(),
    ].sort((a, b) => a.slug.localeCompare(b.slug, "en"));
    for (const animal of animals) {
      const id = discoveryId(region.slug, animal.slug);
      const offset = Math.floor(seededRandom(id)() * pool.length);
      const candidates = [...pool.slice(offset), ...pool.slice(0, offset)];
      const others = entries.map((entry) => entry.choice);
      let choice = candidates[0];
      let best = Infinity;
      for (const candidate of candidates) {
        const score = placementScore(candidate, others, obstacles);
        if (score < best) {
          best = score;
          choice = candidate;
        }
        if (best === 0) break;
      }
      entries.push({
        candidates,
        choice,
        pin: {
          id,
          regionSlug: region.slug,
          regionNameVi: region.nameVi,
          regionNameEn: region.nameEn,
          animal,
          coordinates: choice.coordinates,
        },
      });
    }
  }
  // Relax across ALL provinces: adjacent provinces must not overlap at their shared border.
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const entry of entries) {
      const others = entries
        .filter((other) => other !== entry)
        .map((other) => other.choice);
      let best = placementScore(entry.choice, others, obstacles);
      for (const candidate of entry.candidates) {
        if (best === 0) break;
        const score = placementScore(candidate, others, obstacles);
        if (score < best - 0.000001) {
          best = score;
          entry.choice = candidate;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  return entries.map(({ pin, choice }) => ({
    ...pin,
    coordinates: choice.coordinates,
  }));
}
