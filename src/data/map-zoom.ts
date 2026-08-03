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

/** Extend mainland bounds eastward so Hoàng Sa / Trường Sa fit at min zoom. */
const EAST_LNG_EXTENT = 117.3;

function fitBoundsProjection(
  bounds: [[number, number], [number, number]],
  width: number,
  height: number,
  padding = 48,
): ProjectionConfig {
  const [[minLng, minLat], [maxLng, maxLat]] = bounds;
  const center: [number, number] = [
    (minLng + maxLng) / 2,
    (minLat + maxLat) / 2,
  ];

  const lngSpan = maxLng - minLng;
  const latSpan = maxLat - minLat;
  const latRad = (center[1] * Math.PI) / 180;
  const cosLat = Math.cos(latRad);

  const scaleX = ((width - padding * 2) * cosLat) / lngSpan;
  const scaleY = (height - padding * 2) / latSpan;
  const scale = Math.min(scaleX, scaleY) * 100;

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
  mainlandBounds: [[number, number], [number, number]],
): [[number, number], [number, number]] {
  const islandLngs = ISLAND_CENTROIDS.map(([lng]) => lng);
  const islandLats = ISLAND_CENTROIDS.map(([, lat]) => lat);

  return [
    [
      Math.min(mainlandBounds[0][0], ...islandLngs) - 0.2,
      Math.min(mainlandBounds[0][1], ...islandLats) - 0.2,
    ],
    [
      Math.max(mainlandBounds[1][0], EAST_LNG_EXTENT, ...islandLngs) + 0.2,
      Math.max(mainlandBounds[1][1], ...islandLats) + 0.2,
    ],
  ];
}

/** Scales map overlays (province labels, park pins) on narrow viewports. */
export function getMapUiScale(viewportWidth: number): number {
  if (viewportWidth < 400) return 0.55;
  if (viewportWidth < 640) return 0.7;
  return 1;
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
      14,
      Math.max(7, (regionalLngSpan / (medianProvinceSpan * 1.6)) * 1.1),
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

  const deltaCenter: [number, number] = [
    (deltaBounds[0][0] + deltaBounds[1][0]) / 2,
    (deltaBounds[0][1] + deltaBounds[1][1]) / 2,
  ];

  const fullViewCenter: [number, number] = [
    (fullViewBounds[0][0] + fullViewBounds[1][0]) / 2,
    (fullViewBounds[0][1] + fullViewBounds[1][1]) / 2,
  ];

  return {
    projection: fitBoundsProjection(fullViewBounds, width, height),
    minZoom,
    maxZoom,
    initialPosition: {
      coordinates: deltaCenter,
      zoom: deltaZoom,
    },
    fullViewPosition: {
      coordinates: fullViewCenter,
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
