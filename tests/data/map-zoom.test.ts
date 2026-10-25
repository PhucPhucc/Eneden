import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import { geoBounds } from "d3-geo";

import { neighborGeo, provinceGeo } from "@/data/map-geo";
import {
  clampPosition,
  clampZoom,
  computeMapZoomConfig,
  computeProvinceFitZoom,
  getLabelScreenSize,
} from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { ISLAND_CENTROIDS } from "@/data/vietnam-islands";

const EAST_LNG_EXTENT = 117.3;
const VIEW_PADDING = 48;
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const MOBILE_VIEWPORT = { width: 390, height: 844 };

type Bounds = [[number, number], [number, number]];

interface MercatorProjection {
  (coordinates: [number, number]): [number, number] | null;
  center(coordinates: [number, number]): MercatorProjection;
  scale(scale: number): MercatorProjection;
  translate(point: [number, number]): MercatorProjection;
}

const { geoMercator } = createRequire(import.meta.url)("d3-geo") as {
  geoMercator: () => MercatorProjection;
};

function assertApproximatelyEqual(actual: number, expected: number): void {
  assert.ok(
    Math.abs(actual - expected) < 1e-9,
    `expected ${actual} to approximately equal ${expected}`,
  );
}

function toMercatorY(latitude: number): number {
  const latitudeRadians = (latitude * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + latitudeRadians / 2));
}

function fromMercatorY(y: number): number {
  return ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;
}

function getFullViewBounds(): Bounds {
  const regionalBounds = geoBounds({
    type: "FeatureCollection",
    features: [...provinceGeo.features, ...neighborGeo.features],
  });
  const islandLngs = ISLAND_CENTROIDS.map(([longitude]) => longitude);
  const islandLats = ISLAND_CENTROIDS.map(([, latitude]) => latitude);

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

function assertFullViewFitsViewport(width: number, height: number): void {
  const config = computeMapZoomConfig(provinceGeo, neighborGeo, width, height);
  const projection = geoMercator()
    .center(config.projection.center)
    .scale(config.projection.scale)
    .translate([width / 2, height / 2]);
  const [[minLng, minLat], [maxLng, maxLat]] = getFullViewBounds();
  const corners: [number, number][] = [
    [minLng, minLat],
    [minLng, maxLat],
    [maxLng, minLat],
    [maxLng, maxLat],
  ];
  const projectedCorners = corners.map((corner) => projection(corner));

  for (const corner of projectedCorners) {
    assert.ok(corner, "expected every full-view corner to be projectable");
  }

  const xCoordinates = projectedCorners.map((corner) => corner![0]);
  const yCoordinates = projectedCorners.map((corner) => corner![1]);
  const tolerance = 1e-6;

  assert.ok(
    Math.min(...xCoordinates) >= VIEW_PADDING - tolerance,
    `projected left edge ${Math.min(...xCoordinates)} must remain inside padding`,
  );
  assert.ok(
    Math.max(...xCoordinates) <= width - VIEW_PADDING + tolerance,
    `projected right edge ${Math.max(...xCoordinates)} must remain inside padding`,
  );
  assert.ok(
    Math.min(...yCoordinates) >= VIEW_PADDING - tolerance,
    `projected top edge ${Math.min(...yCoordinates)} must remain inside padding`,
  );
  assert.ok(
    Math.max(...yCoordinates) <= height - VIEW_PADDING + tolerance,
    `projected bottom edge ${Math.max(...yCoordinates)} must remain inside padding`,
  );
}

test("fits the full view to regional geography while opening on the Mekong Delta", () => {
  const config = computeMapZoomConfig(
    provinceGeo,
    neighborGeo,
    DESKTOP_VIEWPORT.width,
    DESKTOP_VIEWPORT.height,
  );

  const deltaBounds = geoBounds({
    type: "FeatureCollection",
    features: provinceGeo.features.filter((feature) =>
      isMekongDeltaProvince(feature.properties.name),
    ),
  });
  const expectedDeltaCenter = [
    (deltaBounds[0][0] + deltaBounds[1][0]) / 2,
    (deltaBounds[0][1] + deltaBounds[1][1]) / 2,
  ];

  const fullViewBounds = getFullViewBounds();
  const expectedFullViewCenter = [
    (fullViewBounds[0][0] + fullViewBounds[1][0]) / 2,
    fromMercatorY(
      (toMercatorY(fullViewBounds[0][1]) + toMercatorY(fullViewBounds[1][1])) /
        2,
    ),
  ];

  assertApproximatelyEqual(
    config.initialPosition.coordinates[0],
    expectedDeltaCenter[0],
  );
  assertApproximatelyEqual(
    config.initialPosition.coordinates[1],
    expectedDeltaCenter[1],
  );
  assert.equal(config.minZoom, 1);
  assert.ok(config.initialPosition.zoom > config.minZoom);
  assert.ok(config.maxZoom >= 14);
  assert.ok(config.maxZoom <= 28);
  assert.equal(config.labelMinZoom, 1.4);

  assertApproximatelyEqual(
    config.projection.center[0],
    expectedFullViewCenter[0],
  );
  assertApproximatelyEqual(
    config.projection.center[1],
    expectedFullViewCenter[1],
  );
  assertApproximatelyEqual(
    config.fullViewPosition.coordinates[0],
    expectedFullViewCenter[0],
  );
  assertApproximatelyEqual(
    config.fullViewPosition.coordinates[1],
    expectedFullViewCenter[1],
  );
  assert.ok(Number.isFinite(config.projection.scale));
  assert.ok(config.projection.scale > 0);
});

test("keeps the regional full view inside desktop and mobile padding", () => {
  assertFullViewFitsViewport(DESKTOP_VIEWPORT.width, DESKTOP_VIEWPORT.height);
  assertFullViewFitsViewport(MOBILE_VIEWPORT.width, MOBILE_VIEWPORT.height);
});

test("preserves mobile labels and zoom clamping semantics", () => {
  const config = computeMapZoomConfig(
    provinceGeo,
    neighborGeo,
    MOBILE_VIEWPORT.width,
    MOBILE_VIEWPORT.height,
  );
  const coordinates: [number, number] = [105.5, 10.5];

  assert.equal(config.labelMinZoom, 1.65);
  assert.equal(
    clampZoom(config.minZoom - 1, config.minZoom, config.maxZoom),
    1,
  );
  assert.equal(
    clampZoom(config.maxZoom + 1, config.minZoom, config.maxZoom),
    config.maxZoom,
  );
  assert.equal(clampZoom(2, config.minZoom, config.maxZoom), 2);
  assert.deepEqual(
    clampPosition({ coordinates, zoom: config.maxZoom + 1 }, config),
    { coordinates, zoom: config.maxZoom },
  );
});

test("returns a finite positive projection scale for undersized viewports", () => {
  const config = computeMapZoomConfig(provinceGeo, neighborGeo, 40, 32);

  assert.ok(Number.isFinite(config.projection.scale));
  assert.ok(config.projection.scale > 0);
});

test("keeps province labels compact while scaling them gently with zoom", () => {
  const overviewSize = getLabelScreenSize("province", 1.5, 1);
  const midZoomSize = getLabelScreenSize("province", 4, 1);
  const detailSize = getLabelScreenSize("province", 14, 1);
  const mobileDetailSize = getLabelScreenSize("province", 14, 0.55);

  assert.ok(overviewSize < midZoomSize);
  assert.ok(midZoomSize < detailSize);
  assert.ok(overviewSize >= 7.5);
  assert.ok(detailSize <= 14.0);
  assert.ok(mobileDetailSize < detailSize);
  assert.ok(mobileDetailSize >= 7.5);
});

test("computes fit zoom level to frame a single province feature in viewport", () => {
  const config = computeMapZoomConfig(provinceGeo, neighborGeo, 1280, 800);
  const sampleFeature = provinceGeo.features[0]!;
  const fitZoom = computeProvinceFitZoom(
    sampleFeature,
    config.projection.scale,
    1280,
    800,
    100,
  );
  const clampedZoom = clampZoom(fitZoom, config.minZoom, config.maxZoom);

  assert.ok(Number.isFinite(fitZoom));
  assert.ok(fitZoom > config.minZoom);
  assert.ok(clampedZoom <= config.maxZoom);
});

test("portrait mobile starts closer for discovery pins while preserving the full-country reset", () => {
  const portrait = computeMapZoomConfig(provinceGeo, neighborGeo, 390, 844);
  const desktop = computeMapZoomConfig(provinceGeo, neighborGeo, 1440, 960);
  const landscape = computeMapZoomConfig(provinceGeo, neighborGeo, 600, 390);
  assert.ok(portrait.initialPosition.zoom > desktop.initialPosition.zoom);
  assert.ok(
    portrait.initialPosition.coordinates[0] >
      desktop.initialPosition.coordinates[0],
  );
  assert.ok(portrait.initialPosition.zoom <= portrait.maxZoom);
  assert.equal(landscape.initialPosition.zoom, desktop.initialPosition.zoom);
  assert.equal(portrait.fullViewPosition.zoom, portrait.minZoom);
});
