import assert from "node:assert/strict";
import test from "node:test";

import { geoBounds } from "d3-geo";

import { neighborGeo, provinceGeo } from "./map-geo";
import { computeMapZoomConfig } from "./map-zoom";
import { isMekongDeltaProvince } from "./mekong-delta";
import { ISLAND_CENTROIDS } from "./vietnam-islands";

const EAST_LNG_EXTENT = 117.3;

function assertApproximatelyEqual(actual: number, expected: number): void {
  assert.ok(
    Math.abs(actual - expected) < 1e-9,
    `expected ${actual} to approximately equal ${expected}`,
  );
}

test("fits the full view to regional geography while opening on the Mekong Delta", () => {
  const config = computeMapZoomConfig(provinceGeo, neighborGeo, 1280, 800);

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

  const regionalBounds = geoBounds({
    type: "FeatureCollection",
    features: [...provinceGeo.features, ...neighborGeo.features],
  });
  const islandLngs = ISLAND_CENTROIDS.map(([longitude]) => longitude);
  const islandLats = ISLAND_CENTROIDS.map(([, latitude]) => latitude);
  const fullViewBounds = [
    [
      Math.min(regionalBounds[0][0], ...islandLngs) - 0.2,
      Math.min(regionalBounds[0][1], ...islandLats) - 0.2,
    ],
    [
      Math.max(regionalBounds[1][0], EAST_LNG_EXTENT, ...islandLngs) + 0.2,
      Math.max(regionalBounds[1][1], ...islandLats) + 0.2,
    ],
  ];
  const expectedFullViewCenter = [
    (fullViewBounds[0][0] + fullViewBounds[1][0]) / 2,
    (fullViewBounds[0][1] + fullViewBounds[1][1]) / 2,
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
