import type { ProvinceCollection } from "@/types/geo";

type Point = [number, number];
type Ring = Point[];

export interface MekongMap {
  width: number;
  height: number;
  provinces: { name: string; d: string; center: Point }[];
  /** Projects a `[lng, lat]` point into the same box (rivers, scenery). */
  project: (point: Point) => Point;
}

function polygonsOf(geometry: {
  type: string;
  coordinates: unknown;
}): Ring[][] {
  if (geometry.type === "Polygon") return [geometry.coordinates as Ring[]];
  if (geometry.type === "MultiPolygon") return geometry.coordinates as Ring[][];
  return [];
}

/**
 * Projects the given provinces into a `width`-wide SVG box. The delta spans
 * about two degrees, so an equirectangular projection scaled by cos(latitude)
 * is close enough and keeps d3 out of the TV bundle.
 */
export function projectProvinces(
  geo: ProvinceCollection,
  names: readonly string[],
  width: number,
  padding = 8,
): MekongMap {
  const features = names.flatMap((name) => {
    const feature = geo.features.find(
      (entry) => entry.properties.name === name,
    );
    return feature ? [{ name, polygons: polygonsOf(feature.geometry) }] : [];
  });
  const points = features.flatMap((feature) => feature.polygons.flat(2));
  if (!points.length)
    return { width, height: 0, provinces: [], project: () => [0, 0] };
  const lngs = points.map(([lng]) => lng);
  const lats = points.map(([, lat]) => lat);
  const [minLng, maxLng] = [Math.min(...lngs), Math.max(...lngs)];
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const squash = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const scale = (width - padding * 2) / ((maxLng - minLng) * squash);
  const height = Math.ceil((maxLat - minLat) * scale + padding * 2);
  const project = ([lng, lat]: Point): Point => [
    padding + (lng - minLng) * squash * scale,
    padding + (maxLat - lat) * scale,
  ];
  const round = (value: number) => Math.round(value * 10) / 10;
  return {
    width,
    height,
    project,
    provinces: features.map(({ name, polygons }) => {
      const rings = polygons.flat();
      const d = rings
        .map(
          (ring) =>
            `M${ring
              .map((point) => project(point).map(round).join(","))
              .join("L")}Z`,
        )
        .join("");
      // Label point: centre of the largest ring's bounding box.
      const main = polygons
        .map((polygon) => polygon[0])
        .sort((a, b) => b.length - a.length)[0];
      const xs = main.map((point) => project(point)[0]);
      const ys = main.map((point) => project(point)[1]);
      const center: Point = [
        round((Math.min(...xs) + Math.max(...xs)) / 2),
        round((Math.min(...ys) + Math.max(...ys)) / 2),
      ];
      return { name, d, center };
    }),
  };
}

/** Point `t` (0–1) along a polyline, by length. */
export function pointAlong(points: readonly Point[], t: number): Point {
  if (points.length < 2) return points[0] ?? [0, 0];
  const lengths = points
    .slice(1)
    .map((point, i) =>
      Math.hypot(point[0] - points[i][0], point[1] - points[i][1]),
    );
  let left = Math.min(1, Math.max(0, t)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const k = lengths[i] ? Math.min(1, left / lengths[i]) : 0;
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * k,
        points[i][1] + (points[i + 1][1] - points[i][1]) * k,
      ];
    }
    left -= lengths[i];
  }
  return points[points.length - 1];
}

/** Rounds a projected path to whole pixels and drops repeated points. */
export function simplifyPath(d: string): string {
  return d
    .split("Z")
    .filter(Boolean)
    .map((ring) => {
      const points: string[] = [];
      for (const point of ring.replace(/^M/, "").split("L")) {
        const rounded = point
          .split(",")
          .map((value) => Math.round(Number(value)))
          .join(",");
        if (points.at(-1) !== rounded) points.push(rounded);
      }
      return points;
    })
    .filter((points) => points.length >= 3)
    .map((points) => `M${points.join("L")}Z`)
    .join("");
}

export interface MiniMap {
  width: number;
  height: number;
  provinces: { regionSlug: string; d: string }[];
}

/**
 * Tiny delta outline for the stage 2 route board. It is generated into
 * `src/data/mekong-minimap.ts` so phones do not download the full province
 * geometry; the test rebuilds it to catch drift.
 */
export function buildMiniMap(
  geo: ProvinceCollection,
  provinces: readonly { name: string; regionSlug: string }[],
  width = 96,
): MiniMap {
  const map = projectProvinces(
    geo,
    provinces.map((province) => province.name),
    width,
    2,
  );
  return {
    width,
    height: map.height,
    provinces: map.provinces.map((province) => ({
      regionSlug:
        provinces.find((entry) => entry.name === province.name)?.regionSlug ??
        province.name,
      d: simplifyPath(province.d),
    })),
  };
}
