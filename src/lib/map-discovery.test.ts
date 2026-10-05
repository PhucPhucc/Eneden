import assert from "node:assert/strict";
import test from "node:test";

import { provinceGeo } from "@/data/province-geo";
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { hydrateRegionAnimals } from "@/lib/catalog";
import { buildDiscoveryPins, isPointInProvince } from "@/lib/map-discovery";
import type { ProvinceCollection, ProvinceFeature } from "@/types/geo";

import { animal, region } from "../../tests/fixtures/catalog";

const animals = Array.from({ length: 8 }, (_, index) => ({
  ...animal,
  slug: `animal-${index}`,
}));
const regions = provinceGeo.features.flatMap((feature) => {
  const slug = getRegionSlugFromProvinceName(feature.properties.name);
  return slug
    ? [
        hydrateRegionAnimals(
          {
            ...region,
            slug,
            animalSlugs: [
              ...animals.map((entry) => entry.slug),
              "deleted-animal",
              animals[0].slug,
            ],
          },
          animals,
        ),
      ]
    : [];
});

test("renders every valid unique animal in each supported province, with no five-animal cap", () => {
  const pins = buildDiscoveryPins(regions, provinceGeo);
  assert.equal(regions.length, 5);
  assert.equal(pins.length, 40);
  assert.equal(new Set(pins.map((pin) => pin.id)).size, 40);
  for (const pin of pins) {
    const feature = provinceGeo.features.find(
      (entry) =>
        getRegionSlugFromProvinceName(entry.properties.name) === pin.regionSlug,
    )!;
    assert.ok(isPointInProvince(pin.coordinates, feature));
    assert.ok(!pin.id.includes("deleted-animal"));
  }
  for (const region of regions) {
    const coordinates = pins
      .filter((pin) => pin.regionSlug === region.slug)
      .map((pin) => JSON.stringify(pin.coordinates));
    assert.equal(new Set(coordinates).size, 8);
  }
});

test("positions remain stable across reloads, locale, and source order", () => {
  const expected = buildDiscoveryPins(regions, provinceGeo).map(
    ({ id, coordinates }) => ({ id, coordinates }),
  );
  const reordered = regions.toReversed().map((region) => ({
    ...region,
    nameVi: "Changed label",
    animals: [...region.animals.toReversed(), region.animals[0]],
  }));
  assert.deepEqual(
    buildDiscoveryPins(reordered, provinceGeo).map(({ id, coordinates }) => ({
      id,
      coordinates,
    })),
    expected,
  );
  assert.deepEqual(buildDiscoveryPins([], provinceGeo), []);
});

const outer = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
  [0, 0],
];
const hole = [
  [2, 2],
  [8, 2],
  [8, 8],
  [2, 8],
  [2, 2],
];
const feature: ProvinceFeature = {
  type: "Feature",
  properties: { name: "Đồng Tháp", nameVi: "Đồng Tháp", nameEn: "Dong Thap" },
  geometry: { type: "Polygon", coordinates: [outer, hole] },
};

test("placement excludes holes and outside points regardless of winding", () => {
  assert.ok(isPointInProvince([1, 1], feature));
  assert.ok(!isPointInProvince([5, 5], feature));
  assert.ok(!isPointInProvince([11, 5], feature));
  const collection: ProvinceCollection = {
    type: "FeatureCollection",
    features: [feature],
  };
  const pins = buildDiscoveryPins(regions, collection);
  assert.equal(pins.length, 8);
  for (const pin of pins)
    assert.ok(isPointInProvince(pin.coordinates, feature));
  const reversed = {
    ...feature,
    geometry: {
      type: "MultiPolygon",
      coordinates: [
        [outer.toReversed(), hole.toReversed()],
        [
          [
            [20, 20],
            [21, 20],
            [21, 21],
            [20, 21],
            [20, 20],
          ],
        ],
      ],
    },
  };
  assert.ok(isPointInProvince([20.5, 20.5], reversed));
  assert.ok(!isPointInProvince([5, 5], reversed));
  assert.ok(!isPointInProvince([15, 15], reversed));
});

function squareProvince(name: string, x: number): ProvinceFeature {
  return {
    type: "Feature",
    properties: { name, nameVi: name, nameEn: name },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x, 0],
          [x + 4, 0],
          [x + 4, 4],
          [x, 4],
          [x, 0],
        ],
      ],
    },
  };
}

function screenPoint([lng, lat]: [number, number], scale: number) {
  return [
    ((lng * Math.PI) / 180) * scale,
    -Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * scale,
  ];
}

test("keeps pin footprints inland and separates neighboring provinces in screen pixels", () => {
  const adjacent: ProvinceCollection = {
    type: "FeatureCollection",
    features: [squareProvince("An Giang", 0), squareProvince("Đồng Tháp", 4)],
  };
  const projectionScale = 3000;
  const pins = buildDiscoveryPins(regions, adjacent, { projectionScale });
  assert.equal(pins.length, 16);
  const points = pins.map((pin) =>
    screenPoint(pin.coordinates, projectionScale),
  );
  pins.forEach((pin, index) => {
    const start = pin.regionSlug === "an-giang" ? 0 : 4;
    const [left, top] = screenPoint([start, 4], projectionScale);
    const [right, bottom] = screenPoint([start + 4, 0], projectionScale);
    const [x, y] = points[index];
    assert.ok(Math.min(x - left, right - x, y - top, bottom - y) >= 22);
    for (let other = 0; other < index; other++) {
      assert.ok(Math.hypot(x - points[other][0], y - points[other][1]) >= 48);
    }
  });
  assert.deepEqual(
    buildDiscoveryPins(
      regions.toReversed(),
      { ...adjacent, features: adjacent.features.toReversed() },
      { projectionScale },
    ),
    pins,
  );
});

test("reserves room for park pins and labels without dropping animals", () => {
  const square: ProvinceCollection = {
    type: "FeatureCollection",
    features: [squareProvince("Đồng Tháp", 0)],
  };
  const projectionScale = 6000;
  const obstacle = {
    coordinates: [2, 2] as [number, number],
    width: 100,
    height: 40,
    offsetY: -10,
  };
  const pins = buildDiscoveryPins(regions, square, {
    projectionScale,
    obstacles: [obstacle],
  });
  assert.equal(pins.length, 8);
  const [ox, oy] = screenPoint(obstacle.coordinates, projectionScale);
  for (const pin of pins) {
    const [x, y] = screenPoint(pin.coordinates, projectionScale);
    const dx = Math.max(0, Math.abs(x - ox) - obstacle.width / 2);
    const dy = Math.max(
      0,
      Math.abs(y - oy - obstacle.offsetY) - obstacle.height / 2,
    );
    assert.ok(Math.hypot(dx, dy) >= 22);
  }
});

test("a crowded small province still renders every animal inside its boundary", () => {
  const pins = buildDiscoveryPins(regions, provinceGeo, {
    projectionScale: 1000,
  });
  assert.equal(pins.length, 40);
  for (const pin of pins) {
    const feature = provinceGeo.features.find(
      (entry) =>
        getRegionSlugFromProvinceName(entry.properties.name) === pin.regionSlug,
    )!;
    assert.ok(isPointInProvince(pin.coordinates, feature));
  }
});
