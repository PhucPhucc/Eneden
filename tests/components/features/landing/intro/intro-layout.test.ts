import assert from "node:assert/strict";
import test from "node:test";

import {
  floatPose,
  introProgress,
  wavePolygon,
} from "@/components/features/landing/intro/intro-layout";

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

test("floatPose is still at strength 0 and bounded by the amplitude", () => {
  assert.deepEqual(floatPose(1.3, 2, 0), { y: 0, rotate: 0 });
  for (let t = 0; t < 5; t += 0.37) {
    const pose = floatPose(t, 4, 1, 10);
    assert.ok(Math.abs(pose.y) <= 10 && Math.abs(pose.rotate) <= 3);
  }
  assert.notEqual(floatPose(1, 0, 1).y, floatPose(1, 1, 1).y);
});
