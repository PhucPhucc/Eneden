import assert from "node:assert/strict";
import test from "node:test";

import { projectedBounds } from "@/components/features/landing/scene/map-projection";

test("projectedBounds spans every outer ring", () => {
  const bounds = projectedBounds([
    {
      outer: [
        [0, 0],
        [2, -1],
        [1, 3],
      ],
      holes: [],
    },
    {
      outer: [
        [-4, 1],
        [-3, 2],
        [-3.5, 0.5],
      ],
      holes: [
        [
          [-10, -10],
          [-9, -9],
          [-9.5, -10],
        ],
      ],
    },
  ]);

  assert.deepEqual(bounds, [-4, -1, 2, 3]);
});
