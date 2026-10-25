import assert from "node:assert/strict";
import test from "node:test";

import {
  buildPlant,
  PlantBuilder,
  type PlantKind,
  random,
} from "@/components/features/landing/scene/plant-geometry";

const KINDS: PlantKind[] = [
  "reed",
  "clump",
  "plume",
  "cattail",
  "sedge",
  "tuft",
  "pad",
  "lotus",
];

test("every plant kind builds triangles with normalised heights", () => {
  for (const kind of KINDS) {
    const geometry = buildPlant(kind, 3);
    const heights = geometry.getAttribute("aHeight");
    const positions = geometry.getAttribute("position");

    assert.ok(geometry.index && geometry.index.count % 3 === 0, kind);
    assert.ok(geometry.index.count > 0, kind);
    assert.equal(heights.count, positions.count, kind);
    assert.equal(geometry.getAttribute("aTint").count, positions.count, kind);
    for (let i = 0; i < heights.count; i++) {
      const h = heights.getX(i);
      assert.ok(h >= 0 && h <= 1, `${kind} height ${h}`);
    }
  }
});

test("lily pads lie flat on the water", () => {
  const pad = buildPlant("pad").getAttribute("position");
  for (let i = 0; i < pad.count; i++) assert.equal(pad.getY(i), 0);
});

test("a straight blade rises to its height and tapers", () => {
  const geometry = new PlantBuilder()
    .blade({
      height: 2,
      width: 0.2,
      segments: 2,
      tipWidth: 0,
      root: [0, 0, 0],
      tip: [1, 1, 1],
    })
    .build();
  const position = geometry.getAttribute("position");

  assert.equal(position.count, 6);
  assert.ok(Math.abs(position.getY(4) - 2) < 1e-9);
  assert.ok(Math.abs(position.getX(0) - position.getX(1)) > 0.19);
  assert.ok(Math.abs(position.getX(4) - position.getX(5)) < 1e-9);
});

test("random is deterministic per seed", () => {
  const a = random(5);
  const b = random(5);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
