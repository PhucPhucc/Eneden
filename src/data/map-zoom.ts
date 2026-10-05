import { geoBounds } from "d3-geo";

import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { ISLAND_CENTROIDS } from "@/data/vietnam-islands";
import { clamp } from "@/lib/math";
import type {
  CountryCollection,
  ProvinceCollection,
  ProvinceFeature,
} from "@/types/geo";

export interface MapPosition {
  coordinates: [number, number];
  zoom: number;
}

export interface ProjectionConfig {
  center: [number, number];
  scale: number;
}

export interface MapZoomConfig {
  projection: ProjectionConfig;
  minZoom: number;
  maxZoom: number;
  initialPosition: MapPosition;
  fullViewPosition: MapPosition;
  labelMinZoom: number;
}

/** Extend regional bounds eastward so Hoàng Sa / Trường Sa fit at min zoom. */
const EAST_LNG_EXTENT = 117.3;
const DEGREES_TO_RADIANS = Math.PI / 180;
const MIN_PROJECTION_VALUE = Number.EPSILON;

function toPositiveFinite(value: number): number {
  return Number.isFinite(value)
    ? Math.max(value, MIN_PROJECTION_VALUE)
    : MIN_PROJECTION_VALUE;
}

function toMercatorY(latitude: number): number {
  const latitudeRadians = latitude * DEGREES_TO_RADIANS;
  return Math.log(Math.tan(Math.PI / 4 + latitudeRadians / 2));
}

function fromMercatorY(y: number): number {
  return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / DEGREES_TO_RADIANS;
}

/** Unscaled Mercator point; screen y grows downward, hence the flip. */
export function projectMercator(
  [lng, lat]: [number, number],
  scale: number,
): [number, number] {
  return [lng * DEGREES_TO_RADIANS * scale, -toMercatorY(lat) * scale];
}

type Bounds = [[number, number], [number, number]];

function mercatorExtent([[minLng, minLat], [maxLng, maxLat]]: Bounds) {
  return {
    minX: minLng * DEGREES_TO_RADIANS,
    maxX: maxLng * DEGREES_TO_RADIANS,
    minY: toMercatorY(minLat),
    maxY: toMercatorY(maxLat),
  };
}

/** Largest projection scale at which `bounds` fit inside the padded viewport. */
function fitScale(
  bounds: Bounds,
  width: number,
  height: number,
  padding: number,
): number {
  const { minX, maxX, minY, maxY } = mercatorExtent(bounds);
  const usableWidth = toPositiveFinite(width - padding * 2);
  const usableHeight = toPositiveFinite(height - padding * 2);
  return Math.min(
    usableWidth / toPositiveFinite(maxX - minX),
    usableHeight / toPositiveFinite(maxY - minY),
  );
}

function fitBoundsProjection(
  bounds: Bounds,
  width: number,
  height: number,
  padding = 48,
): ProjectionConfig {
  const { minX, maxX, minY, maxY } = mercatorExtent(bounds);
  const center: [number, number] = [
    (minX + maxX) / 2 / DEGREES_TO_RADIANS,
    fromMercatorY((minY + maxY) / 2),
  ];
  return {
    center,
    scale: toPositiveFinite(fitScale(bounds, width, height, padding)),
  };
}

function getFeatureSpan(feature: ProvinceFeature): number {
  const [[minLng, minLat], [maxLng, maxLat]] = geoBounds(feature);
  return Math.max(maxLng - minLng, maxLat - minLat);
}

function getMedianProvinceSpan(features: ProvinceFeature[]): number {
  const spans = features
    .map(getFeatureSpan)
    .sort((left, right) => left - right);
  const middle = Math.floor(spans.length / 2);
  return spans[middle] ?? 1;
}

function roundZoom(zoom: number): number {
  return Math.round(zoom * 1000) / 1000;
}

function getFullViewBounds(regionalBounds: Bounds): Bounds {
  const islandLngs = ISLAND_CENTROIDS.map(([lng]) => lng);
  const islandLats = ISLAND_CENTROIDS.map(([, lat]) => lat);

  return [
    [
      Math.min(regionalBounds[0][0], ...islandLngs) - 0.2,
      Math.min(regionalBounds[0][1], ...islandLats) - 0.2,
    ],
    [
      Math.max(regionalBounds[1][0], EAST_LNG_EXTENT, ...islandLngs) + 0.2,
      Math.max(regionalBounds[1][1], ...islandLats) + 0.2,
    ],
  ];
}

/** Scales map overlays (province labels, park pins) on narrow viewports. */
export function getMapUiScale(viewportWidth: number): number {
  if (viewportWidth < 400) return 0.55;
  if (viewportWidth < 640) return 0.7;
  return 1;
}

const LABEL_SIZES = {
  province: { base: 7.5, perZoomStep: 1.0, max: 14.0 },
  country: { base: 8.5, perZoomStep: 1.1, max: 16.0 },
  island: { base: 8.5, perZoomStep: 1.1, max: 15.0 },
  subIsland: { base: 7.0, perZoomStep: 0.9, max: 12.5 },
} as const;

export type MapLabelKind = keyof typeof LABEL_SIZES;

/** Final on-screen label size (before inverse map scaling): grows per zoom doubling, capped. */
export function getLabelScreenSize(
  kind: MapLabelKind,
  zoom: number,
  uiScale: number,
): number {
  const { base, perZoomStep, max } = LABEL_SIZES[kind];
  const zoomAdjustedSize = base + Math.log2(Math.max(1, zoom)) * perZoomStep;
  return Math.min(max, zoomAdjustedSize) * Math.max(0.85, uiScale);
}

/** Use each province's largest landmass to center the closer phone view. */
function largestLandmass(feature: ProvinceFeature): ProvinceFeature {
  if (feature.geometry.type !== "MultiPolygon") return feature;
  const polygons = feature.geometry.coordinates as [number, number][][][];
  const area = (ring: [number, number][]) =>
    Math.abs(
      ring.reduce((sum, [x, y], i) => {
        const next = ring[(i + 1) % ring.length];
        return sum + x * next[1] - next[0] * y;
      }, 0),
    );
  const largest = [...polygons].sort((a, b) => area(b[0]) - area(a[0]))[0];
  return largest
    ? { ...feature, geometry: { type: "Polygon", coordinates: largest } }
    : feature;
}

export function computeMapZoomConfig(
  provinces: ProvinceCollection,
  neighbors: CountryCollection,
  width: number,
  height: number,
): MapZoomConfig {
  const regionalBounds = geoBounds({
    type: "FeatureCollection",
    features: [...provinces.features, ...neighbors.features],
  }) as Bounds;

  const fullViewBounds = getFullViewBounds(regionalBounds);

  const deltaFeatures = provinces.features.filter((feature) =>
    isMekongDeltaProvince(feature.properties.name),
  );

  const deltaBounds = geoBounds({
    type: "FeatureCollection",
    features: deltaFeatures,
  }) as Bounds;

  const regionalLngSpan = regionalBounds[1][0] - regionalBounds[0][0];
  const deltaLngSpan = deltaBounds[1][0] - deltaBounds[0][0];
  const deltaLatSpan = deltaBounds[1][1] - deltaBounds[0][1];
  const medianProvinceSpan = getMedianProvinceSpan(provinces.features);

  const minZoom = 1;
  const maxZoom = roundZoom(
    Math.min(
      28,
      Math.max(14, (regionalLngSpan / (medianProvinceSpan * 1.6)) * 2.2),
    ),
  );

  const deltaZoom = roundZoom(
    Math.min(
      maxZoom - 0.05,
      Math.max(
        minZoom + 0.5,
        Math.min(
          regionalLngSpan / deltaLngSpan,
          regionalLngSpan / deltaLatSpan,
        ) * 0.82,
      ),
    ),
  );

  const isPortraitMobile = width < 640 && height > width;
  const focusBounds = isPortraitMobile
    ? geoBounds({
        type: "FeatureCollection",
        features: deltaFeatures.map(largestLandmass),
      })
    : deltaBounds;
  const deltaCenter: [number, number] = [
    (focusBounds[0][0] + focusBounds[1][0]) / 2,
    (focusBounds[0][1] + focusBounds[1][1]) / 2,
  ];

  const projection = fitBoundsProjection(fullViewBounds, width, height);

  return {
    projection,
    minZoom,
    maxZoom,
    initialPosition: {
      coordinates: deltaCenter,
      // Portrait phones need a closer discovery view for 44px tap targets.
      zoom: isPortraitMobile ? Math.min(maxZoom, deltaZoom * 1.75) : deltaZoom,
    },
    fullViewPosition: {
      coordinates: projection.center,
      zoom: minZoom,
    },
    labelMinZoom: width < 640 ? 1.65 : 1.4,
  };
}

export function clampZoom(zoom: number, minZoom: number, maxZoom: number) {
  return clamp(zoom, minZoom, maxZoom);
}

export function clampPosition(
  position: MapPosition,
  zoomConfig: MapZoomConfig,
): MapPosition {
  return {
    coordinates: position.coordinates,
    zoom: clampZoom(position.zoom, zoomConfig.minZoom, zoomConfig.maxZoom),
  };
}

/** Computes the target zoom level to fit a province feature nicely inside the map viewport frame. */
export function computeProvinceFitZoom(
  feature: ProvinceFeature,
  projectionScale: number,
  viewportWidth: number,
  viewportHeight: number,
  padding = 96,
): number {
  const scale = fitScale(
    geoBounds(feature),
    viewportWidth,
    viewportHeight,
    padding,
  );
  return roundZoom(scale / projectionScale);
}
