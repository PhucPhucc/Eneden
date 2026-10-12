import assert from "node:assert/strict";
import test from "node:test";

import { BUS_ROUTES } from "../data/bus-trip";
import { MEKONG_DELTA_PROVINCE_NAMES } from "../data/mekong-delta";
import { MEKONG_MINIMAP } from "../data/mekong-minimap";
import { provinceGeo } from "../data/province-geo";
import { getRegionSlugFromProvinceName } from "../data/province-slugs";
import {
  buildMiniMap,
  pointAlong,
  projectProvinces,
  simplifyPath,
} from "./bus-trip-map";

test("the five delta provinces project inside the TV map box", () => {
  const map = projectProvinces(provinceGeo, MEKONG_DELTA_PROVINCE_NAMES, 600);
  assert.equal(map.provinces.length, 5);
  assert.ok(map.height > 300 && map.height < 1200, String(map.height));
  for (const province of map.provinces) {
    assert.match(province.d, /^M[\d.,LMZ]+$/);
    const [x, y] = province.center;
    assert.ok(x > 0 && x < 600 && y > 0 && y < map.height, province.name);
  }
  // Cà Mau is the southern tip; An Giang lies to its north.
  const center = (name: string) =>
    map.provinces.find((province) => province.name === name)!.center;
  assert.ok(center("Cà Mau")[1] > center("An Giang")[1]);
  assert.deepEqual(
    projectProvinces(provinceGeo, ["Nowhere"], 600).provinces,
    [],
  );
});

test("points along the bus route move by length and clamp at the ends", () => {
  const line: [number, number][] = [
    [0, 0],
    [10, 0],
    [10, 30],
  ];
  assert.deepEqual(pointAlong(line, 0), [0, 0]);
  assert.deepEqual(pointAlong(line, 0.25), [10, 0]);
  assert.deepEqual(pointAlong(line, 0.625), [10, 15]);
  assert.deepEqual(pointAlong(line, 2), [10, 30]);
  assert.deepEqual(pointAlong([[3, 4]], 0.5), [3, 4]);
});

test("the route board mini map matches the province geometry", () => {
  const rebuilt = buildMiniMap(
    provinceGeo,
    MEKONG_DELTA_PROVINCE_NAMES.map((name) => ({
      name,
      regionSlug: getRegionSlugFromProvinceName(name)!,
    })),
  );
  assert.deepEqual(MEKONG_MINIMAP, rebuilt);
  assert.deepEqual(
    MEKONG_MINIMAP.provinces.map((province) => province.regionSlug).sort(),
    BUS_ROUTES.map((route) => route.regionSlug).sort(),
  );
  assert.equal(simplifyPath("M0.4,0.4L0.2,0.1L5,0L5,5Z"), "M0,0L5,0L5,5Z");
  assert.equal(simplifyPath("M0,0L1,1Z"), "");
});
