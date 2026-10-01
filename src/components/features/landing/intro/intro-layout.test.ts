import assert from "node:assert/strict";
import test from "node:test";

import {
  computeSplitOffsets,
  introProgress,
  wavePolygon,
} from "./intro-layout";

const boxes = [0, 50, 100, 150, 200, 250].map((left) => ({ left, width: 40 }));
const rows = [
  [0, 2, 4],
  [1, 3, 5],
] as const;

test("computeSplitOffsets centres each row under the single line", () => {
  const offsets = computeSplitOffsets(boxes, rows, { gap: 20, rowOffset: 30 });
  const centre = (0 + 290) / 2;

  for (const row of rows) {
    const lefts = row.map((i) => boxes[i].left + offsets[i].dx);
    const rowCentre = (lefts[0] + lefts[2] + 40) / 2;
    assert.ok(Math.abs(rowCentre - centre) < 1e-9);
    assert.equal(lefts[1] - lefts[0], 60);
  }
  assert.deepEqual(
    rows.map((row) => offsets[row[0]].dy),
    [-30, 30],
  );
});

test("computeSplitOffsets handles an empty word", () => {
  assert.deepEqual(computeSplitOffsets([], rows, { gap: 0, rowOffset: 0 }), []);
});

test("introProgress grows with each signal and reaches 1 when ready", () => {
  const none = {
    fontsReady: false,
    windowLoaded: false,
    sceneStarted: false,
    sceneProgress: 0,
    sceneReady: false,
  };
  const partial = introProgress({
    ...none,
    fontsReady: true,
    sceneStarted: true,
    sceneProgress: 0.5,
  });

  assert.ok(introProgress(none) > 0);
  assert.ok(partial > introProgress(none) && partial < 1);
  assert.ok(
    Math.abs(
      introProgress({
        fontsReady: true,
        windowLoaded: true,
        sceneStarted: true,
        sceneProgress: 0.2,
        sceneReady: true,
      }) - 1,
    ) < 1e-9,
  );
});

test("wavePolygon is empty at 0 and flat and full at 1", () => {
  assert.match(wavePolygon(0, 1, 0), /^polygon\(-10% 100\.00%/);
  const full = wavePolygon(1, 3, 2);
  assert.ok(full.startsWith("polygon(-10% 0.00%"));
  assert.ok(full.includes("110% 0.00%"));
});
