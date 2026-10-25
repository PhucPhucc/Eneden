import assert from "node:assert/strict";
import test from "node:test";

import {
  MAP_CENTER,
  projectLngLat,
  projectMekongProvinces,
} from "@/components/features/landing/scene/map-projection";
import {
  createSectionProgress,
  deriveSceneState,
  type SectionProgress,
} from "@/components/features/landing/scene/scene-progress";
import { MEKONG_DELTA_PROVINCE_NAMES } from "@/data/mekong-delta";
import { provinceGeo } from "@/data/province-geo";

function at(partial: Partial<SectionProgress>) {
  return deriveSceneState({ ...createSectionProgress(), ...partial });
}

test("top of the page shows the full-colour textured crane", () => {
  const state = at({});
  assert.equal(state.craneOpacity, 1);
  assert.equal(state.particleOpacity, 0);
  assert.equal(state.dissolve, 0);
  assert.equal(state.saturation, 1);
  assert.equal(state.mapReveal, 0);
});

test("vanishing section swaps the crane for particles that scatter", () => {
  const start = at({ hero: 1, vanish: 0.2 });
  assert.equal(start.craneOpacity, 0);
  assert.equal(start.particleOpacity, 1);

  const end = at({ hero: 1, vanish: 1 });
  assert.equal(end.dissolve, 1);
  assert.ok(end.dissolve > start.dissolve);
});

test("map rises while pinned and the particles fade away", () => {
  const state = at({ hero: 1, vanish: 1, map: 0.5 });
  assert.equal(state.mapReveal, 1);
  assert.equal(state.particleOpacity, 0);
  assert.equal(at({ hero: 1, vanish: 1, map: 1 }).mapReveal, 0);
});

test("threats drain the colour and the species gallery stays grey", () => {
  const threats = at({ hero: 1, vanish: 1, map: 1, threats: 1 });
  assert.ok(threats.saturation < 0.1);
  assert.ok(threats.grain > 0.06);

  const species = at({ hero: 1, vanish: 1, map: 1, threats: 1, species: 0.5 });
  assert.equal(species.saturation, threats.saturation);
  assert.equal(species.revealRadius, 0);
});

test("action section restores colour and re-forms the crane", () => {
  const before = { hero: 1, vanish: 1, map: 1, threats: 1, species: 1 };

  const reforming = at({ ...before, action: 0.3 });
  assert.ok(reforming.particleOpacity > 0.9);
  assert.ok(reforming.dissolve > 0 && reforming.dissolve < 1);

  const done = at({ ...before, action: 1 });
  assert.equal(done.dissolve, 0);
  assert.equal(done.craneOpacity, 1);
  assert.equal(done.particleOpacity, 0);
  assert.equal(done.hope, 1);
  assert.ok(done.revealRadius >= 1.4);
});

test("map projection puts north away from the camera", () => {
  assert.deepEqual(projectLngLat(MAP_CENTER.lng, MAP_CENTER.lat), [0, -0]);
  const [, zNorth] = projectLngLat(MAP_CENTER.lng, MAP_CENTER.lat + 1);
  assert.ok(zNorth < 0);
});

test("every Mekong Delta province projects to at least one polygon", () => {
  const provinces = projectMekongProvinces(provinceGeo);
  assert.deepEqual(
    provinces.map((province) => province.name).sort(),
    [...MEKONG_DELTA_PROVINCE_NAMES].sort(),
  );
  for (const province of provinces) {
    assert.ok(province.polygons.length > 0);
    for (const [x, z] of province.polygons[0].outer) {
      assert.ok(Math.abs(x) < 8 && Math.abs(z) < 8);
    }
  }
});
