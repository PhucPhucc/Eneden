import assert from "node:assert/strict";
import test from "node:test";

import {
  computeRingSlots,
  introProgress,
  ringPose,
  wavePolygon,
} from "./intro-layout";

const boxes = [0, 50, 100, 150, 200, 250].map((left) => ({ left, width: 40 }));
const centre = (0 + 290) / 2;

test("computeRingSlots spreads letters evenly from the top", () => {
  const slots = computeRingSlots(boxes);
  assert.deepEqual(
    slots.map((slot) => slot.baseAngle),
    [-90, -30, 30, 90, 150, 210],
  );
  slots.forEach((slot, index) => {
    assert.equal(boxes[index].left + 20 + slot.toCentre, centre);
  });
  assert.deepEqual(computeRingSlots([]), []);
});

test("ringPose stays home at blend 0 and sits on the ring at blend 1", () => {
  const slots = computeRingSlots(boxes);
  const home = ringPose(slots[2], 80, 123, 0);
  assert.ok([home.x, home.y, home.rotate].every((value) => value === 0));

  const top = ringPose(slots[0], 80, 0, 1);
  assert.ok(Math.abs(boxes[0].left + 20 + top.x - centre) < 1e-9);
  assert.ok(Math.abs(top.y + 80) < 1e-9);
  assert.ok(Math.abs(top.rotate) < 1e-9);

  for (const [index, slot] of slots.entries()) {
    const pose = ringPose(slot, 80, 47, 1);
    const dx = boxes[index].left + 20 + pose.x - centre;
    assert.ok(Math.abs(Math.hypot(dx, pose.y) - 80) < 1e-9);
  }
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
