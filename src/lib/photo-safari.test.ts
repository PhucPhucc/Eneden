import assert from "node:assert/strict";
import test from "node:test";

import { buildSarusGame } from "../../scripts/content/sarus-game";
import { contains, parseSafariConfig } from "./animal-games";
import {
  boundCamera,
  createBirds,
  evaluateShot,
  fitScale,
  frameRect,
  isSafariComplete,
  recordShot,
  screenToWorld,
  tickBirds,
  worldToScreen,
  zoomCamera,
} from "./photo-safari";

const config = parseSafariConfig(
  buildSarusGame(
    "https://res.cloudinary.com/test/map.png",
    "https://res.cloudinary.com/test/sprite.png",
  ).config,
);
const viewport = { width: 1000, height: 650 };
const frame = frameRect({ x: 500, y: 325 }, viewport);
function setup(ratio = 0.3) {
  const birds = createBirds(config, () => 0.25);
  const bird = birds[0];
  bird.angle = 0;
  bird.restTime = 0;
  const camera = {
    x: bird.x,
    y: bird.y,
    zoom:
      (frame.height * ratio) / (config.birdHeight * fitScale(config, viewport)),
  };
  return { birds, bird, camera };
}

test("camera transforms round-trip after pan, zoom and viewport changes", () => {
  for (const screen of [
    viewport,
    { width: 360, height: 490 },
    { width: 800, height: 320 },
  ]) {
    const camera = { x: 700, y: 400, zoom: 4 };
    const point = { x: 411, y: 390 };
    const back = screenToWorld(
      worldToScreen(point, camera, screen, config),
      camera,
      screen,
      config,
    );
    assert.ok(Math.abs(back.x - point.x) < 1e-8);
    assert.ok(Math.abs(back.y - point.y) < 1e-8);
    const anchor = { x: screen.width * 0.6, y: screen.height * 0.4 };
    const before = screenToWorld(anchor, camera, screen, config);
    const zoomed = zoomCamera(camera, 1.2, anchor, screen, config);
    const after = screenToWorld(anchor, zoomed, screen, config);
    assert.ok(Math.hypot(before.x - after.x, before.y - after.y) < 1e-8);
    const bounded = boundCamera(
      { x: -10000, y: 10000, zoom: 100 },
      screen,
      config,
    );
    assert.equal(bounded.zoom, 24);
    assert.ok(bounded.x >= 0 && bounded.y <= config.height);
  }
});
test("distance thresholds are inclusive and independent of bird rotation", () => {
  for (const [ratio, expected] of [
    [0.199, "far"],
    [0.2, "ready"],
    [0.3, "ready"],
    [0.55, "ready"],
    [0.551, "close"],
  ] as const) {
    const { birds, bird, camera } = setup(ratio);
    assert.equal(
      evaluateShot(birds, config, camera, viewport, frame).status,
      expected,
    );
    bird.angle = Math.PI / 2;
    assert.equal(
      evaluateShot(birds, config, camera, viewport, frame).status,
      expected,
    );
  }
});
test("partial birds cannot be captured, nearest valid unphotographed bird wins", () => {
  const { birds, bird, camera } = setup();
  const second = birds[1];
  second.x = bird.x + 4;
  second.y = bird.y;
  second.angle = 0;
  assert.equal(
    evaluateShot(birds, config, camera, viewport, frame).bird?.id,
    bird.id,
  );
  bird.photographed = true;
  assert.equal(
    evaluateShot(birds, config, camera, viewport, frame).bird?.id,
    second.id,
  );
  second.photographed = true;
  assert.equal(
    evaluateShot(birds, config, camera, viewport, frame).status,
    "already",
  );
  bird.photographed = false;
  const clipped = { ...frame, x: frame.x + frame.width / 2 };
  assert.equal(
    evaluateShot([bird], config, camera, viewport, clipped).status,
    "framing",
  );
});
test("sustained approach scares a bird; retreat calms it and never leaves habitat", () => {
  const { birds, bird, camera } = setup(0.65);
  tickBirds(birds, config, camera, viewport, frame, 0.59);
  assert.equal(bird.mode, "calm");
  tickBirds(birds, config, camera, viewport, frame, 0.02);
  assert.equal(bird.mode, "fleeing");
  const safe = { ...camera, zoom: camera.zoom * 0.6 };
  for (let i = 0; i < 59; i++)
    tickBirds(birds, config, safe, viewport, frame, 0.05);
  assert.equal(bird.mode, "fleeing");
  tickBirds(birds, config, safe, viewport, frame, 0.1);
  assert.equal(bird.mode, "calm");
  for (const b of birds) {
    const definition = config.birds.find((d) => d.id === b.id)!;
    assert.ok(
      contains(
        config.zones.find((z) => z.id === definition.zoneId)!,
        b,
        Math.hypot(config.birdWidth, config.birdHeight) / 2,
      ),
    );
  }
});
test("pausing freezes movement and fear timers, restart resets all capture state", () => {
  const { birds, camera } = setup(0.65);
  const original = structuredClone(birds);
  tickBirds(birds, config, camera, viewport, frame, 200, true);
  assert.deepEqual(birds, original);
  for (const b of birds) b.photographed = true;
  assert.equal(isSafariComplete(birds), true);
  const reset = createBirds(config, () => 0.75);
  assert.equal(isSafariComplete(reset), false);
  assert.equal(
    reset.some((b) => b.photographed),
    false,
  );
  assert.notDeepEqual(
    reset.map(({ x, y }) => ({ x, y })),
    original.map(({ x, y }) => ({ x, y })),
  );
  assert.equal(isSafariComplete([]), false);
});
test("successful photos count each bird once and no failed shot changes state", () => {
  const { birds, camera } = setup();
  const shot = evaluateShot(birds, config, camera, viewport, frame);
  assert.equal(recordShot(birds, { status: "far", bird: birds[0] }), false);
  assert.equal(recordShot(birds, shot), true);
  assert.equal(recordShot(birds, shot), false);
  assert.equal(birds.filter((b) => b.photographed).length, 1);
  assert.equal(isSafariComplete(birds), false);
});
test("every configured bird can fit safely at a reachable zoom on mobile and desktop", () => {
  for (const screen of [
    viewport,
    { width: 320, height: 420 },
    { width: 800, height: 288 },
  ]) {
    const f = frameRect({ x: screen.width / 2, y: screen.height / 2 }, screen);
    const zoom =
      (f.height * 0.35) / (config.birdHeight * fitScale(config, screen));
    assert.ok(zoom >= 1 && zoom <= 24);
    const birds = createBirds(config, () => 0.4);
    for (const b of birds) {
      const camera = boundCamera({ x: b.x, y: b.y, zoom }, screen, config);
      assert.equal(
        evaluateShot([b], config, camera, screen, f).status,
        "ready",
      );
    }
  }
});
