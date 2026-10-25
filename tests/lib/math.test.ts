import assert from "node:assert/strict";
import test from "node:test";

import { clamp, clamp01, lerp, smoothstep } from "@/lib/math";

test("clamp keeps values inside the range", () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.equal(clamp(-1, 0, 3), 0);
  assert.equal(clamp(2, 0, 3), 2);
  assert.equal(clamp01(1.5), 1);
});

test("lerp interpolates linearly", () => {
  assert.equal(lerp(10, 20, 0.25), 12.5);
});

test("smoothstep eases between the edges", () => {
  assert.equal(smoothstep(0, 1, -1), 0);
  assert.equal(smoothstep(0, 1, 0.5), 0.5);
  assert.equal(smoothstep(0, 1, 2), 1);
});
