import { geoBounds } from "d3-geo";

import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { ISLAND_CENTROIDS } from "@/data/vietnam-islands";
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

function fitBoundsProjection(
  bounds: [[number, number], [number, number]],
  width: number,
  height: number,
  padding = 48,
): ProjectionConfig {
  const [[minLng, minLat], [maxLng, maxLat]] = bounds;
  const minX = minLng * DEGREES_TO_RADIANS;
  const maxX = maxLng * DEGREES_TO_RADIANS;
  const minY = toMercatorY(minLat);
  const maxY = toMercatorY(maxLat);
  const center: [number, number] = [
    (minX + maxX) / 2 / DEGREES_TO_RADIANS,
    fromMercatorY((minY + maxY) / 2),
  ];

  const usableWidth = toPositiveFinite(width - padding * 2);
  const usableHeight = toPositiveFinite(height - padding * 2);
  const xSpan = toPositiveFinite(maxX - minX);
  const ySpan = toPositiveFinite(maxY - minY);
  const scale = toPositiveFinite(
    Math.min(usableWidth / xSpan, usableHeight / ySpan),
  );

  return { center, scale };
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

function getFullViewBounds(
  regionalBounds: [[number, number], [number, number]],
): [[number, number], [number, number]] {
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

/** Returns the final on-screen province label size before inverse map scaling. */
export function getProvinceLabelScreenSize(
  zoom: number,
  uiScale: number,
): number {
  const safeZoom = Math.max(1, zoom);
  const zoomAdjustedSize = 7.5 + Math.log2(safeZoom) * 1.0;
  const readableResponsiveScale = Math.max(0.85, uiScale);

  return Math.min(14.0, zoomAdjustedSize) * readableResponsiveScale;
}

/** Returns the final on-screen country label size before inverse map scaling. */
export function getCountryLabelScreenSize(
  zoom: number,
  uiScale: number,
): number {
  const safeZoom = Math.max(1, zoom);
  const zoomAdjustedSize = 8.5 + Math.log2(safeZoom) * 1.1;
  const readableResponsiveScale = Math.max(0.85, uiScale);

  return Math.min(16.0, zoomAdjustedSize) * readableResponsiveScale;
}

/** Returns the final on-screen island (Hoàng Sa / Trường Sa) label size. */
export function getIslandLabelScreenSize(
  zoom: number,
  uiScale: number,
): number {
  const safeZoom = Math.max(1, zoom);
  const zoomAdjustedSize = 8.5 + Math.log2(safeZoom) * 1.1;
  const readableResponsiveScale = Math.max(0.85, uiScale);

  return Math.min(15.0, zoomAdjustedSize) * readableResponsiveScale;
}

/** Returns the final on-screen sub-island label size. */
export function getSubIslandLabelScreenSize(
  zoom: number,
  uiScale: number,
): number {
  const safeZoom = Math.max(1, zoom);
  const zoomAdjustedSize = 7.0 + Math.log2(safeZoom) * 0.9;
  const readableResponsiveScale = Math.max(0.85, uiScale);

  return Math.min(12.5, zoomAdjustedSize) * readableResponsiveScale;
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
  }) as [[number, number], [number, number]];

  const fullViewBounds = getFullViewBounds(regionalBounds);

  const deltaFeatures = provinces.features.filter((feature) =>
    isMekongDeltaProvince(feature.properties.name),
  );

  const deltaBounds = geoBounds({
    type: "FeatureCollection",
    features: deltaFeatures,
  }) as [[number, number], [number, number]];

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
  return Math.min(maxZoom, Math.max(minZoom, zoom));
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
  const [[minLng, minLat], [maxLng, maxLat]] = geoBounds(feature);

  const minX = minLng * DEGREES_TO_RADIANS;
  const maxX = maxLng * DEGREES_TO_RADIANS;

  const minY = toMercatorY(minLat);
  const maxY = toMercatorY(maxLat);

  const xSpan = toPositiveFinite(maxX - minX);
  const ySpan = toPositiveFinite(maxY - minY);

  const usableWidth = toPositiveFinite(viewportWidth - padding * 2);
  const usableHeight = toPositiveFinite(viewportHeight - padding * 2);

  const fitScale = Math.min(usableWidth / xSpan, usableHeight / ySpan);
  return roundZoom(fitScale / projectionScale);
}
