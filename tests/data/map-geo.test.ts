import assert from "node:assert/strict";
import test from "node:test";

import { neighborGeo } from "@/data/map-geo";

test("bundles only the three bordering neighbor countries (China, Cambodia, Laos)", () => {
  const isoCodes = neighborGeo.features
    .map((feature) => feature.properties.isoA3)
    .sort();

  assert.deepEqual(isoCodes, ["CHN", "KHM", "LAO"]);
  assert.ok(!isoCodes.includes("VNM"));

  for (const feature of neighborGeo.features) {
    assert.deepEqual(Object.keys(feature.properties).sort(), ["isoA3", "name"]);
    assert.ok(
      feature.geometry.type === "Polygon" ||
        feature.geometry.type === "MultiPolygon",
    );
  }
});
