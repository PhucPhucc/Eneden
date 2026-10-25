import assert from "node:assert/strict";
import test from "node:test";

import { bindRangerKeyboard, keyboardMove } from "@/lib/ranger-input";
import {
  cameraOrigin,
  clampInput,
  facingFrom,
  isBlockedAt,
  isWalkableTile,
  moveWithCollision,
  parseZoneMap,
  reachableTiles,
  tileAt,
} from "@/lib/ranger-world";

/** A 48×36 meadow walled by forest, with a pond and a sealed-off pocket. */
const rows = Array.from({ length: 36 }, (_, y) => {
  if (y === 0 || y === 35) return "T".repeat(48);
  if (y === 2) return "T.P" + ".".repeat(44) + "T";
  if (y === 10) return "T" + ".".repeat(20) + "~~~~" + ".".repeat(22) + "T";
  if (y >= 30 && y <= 32) return "T" + ".".repeat(40) + "TTTTTT" + "T";
  return "T" + ".".repeat(46) + "T";
});
rows[31] = "T" + ".".repeat(40) + "TT..TT" + "T";
const map = parseZoneMap(rows);

test("a map parses and flood fill skips the sealed-off pocket", () => {
  assert.equal(map.width, 48);
  assert.equal(map.height, 36);
  assert.equal(tileAt(map, map.start.x, map.start.y), "path");
  const reachable = reachableTiles(map);
  const walkable = map.tiles.filter((_, index) =>
    isWalkableTile(map, index % map.width, Math.floor(index / map.width)),
  ).length;
  assert.equal(reachable.size, walkable - 2);
  assert.equal(reachable.has(31 * map.width + 43), false);
});

test("bad maps are rejected", () => {
  assert.throws(() => parseZoneMap(["P.", "..."]), /width/);
  assert.throws(() => parseZoneMap(["P?"]), /Unknown/);
  assert.throws(() => parseZoneMap([".."]), /start/);
});

test("collision stops at trees and water and slides along them", () => {
  const tiny = parseZoneMap(["TTTT", "T.PT", "T..~", "TTTT"]);
  assert.equal(isBlockedAt(tiny, 1.5, 1.5, 0.3), false);
  assert.equal(isBlockedAt(tiny, 1.1, 1.5, 0.3), true);
  // Straight into the wall: no movement.
  assert.deepEqual(moveWithCollision(tiny, { x: 1.5, y: 1.5 }, -0.5, 0, 0.3), {
    x: 1.5,
    y: 1.5,
  });
  // At an angle: slides along the free axis.
  assert.deepEqual(
    moveWithCollision(tiny, { x: 1.5, y: 1.5 }, -0.5, 0.4, 0.3),
    { x: 1.5, y: 1.9 },
  );
  // Water blocks too, and outside the map counts as forest.
  assert.equal(isBlockedAt(tiny, 2.9, 2.5, 0.3), true);
  assert.equal(isWalkableTile(tiny, -1, 1), false);
});

test("diagonal input is no faster than straight input", () => {
  const diagonal = clampInput(1, 1);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 1e-9);
  assert.equal(clampInput(0.3, 0).magnitude, 0.3);
  assert.equal(clampInput(0, 0).magnitude, 0);
});

test("facing snaps to eight directions and holds when still", () => {
  assert.equal(facingFrom(1, 0, 4), 0);
  assert.equal(facingFrom(1, 1, 0), 1);
  assert.equal(facingFrom(0, 1, 0), 2);
  assert.equal(facingFrom(-1, 0, 0), 4);
  assert.equal(facingFrom(0, -1, 0), 6);
  assert.equal(facingFrom(1, -1, 0), 7);
  assert.equal(facingFrom(0, 0, 5), 5);
});

test("the camera follows but never shows past the map edge", () => {
  assert.deepEqual(cameraOrigin({ x: 1, y: 1 }, 10, 8, map), { x: 0, y: 0 });
  assert.deepEqual(cameraOrigin({ x: 47, y: 35 }, 10, 8, map), {
    x: 38,
    y: 28,
  });
  assert.deepEqual(cameraOrigin({ x: 20, y: 20 }, 10, 8, map), {
    x: 15,
    y: 16,
  });
  // Wider than the map: centred.
  assert.equal(cameraOrigin({ x: 0, y: 0 }, 60, 8, map).x, -6);
});

test("keyboard: WASD moves, Shift sneaks, the action is held", () => {
  const surface = new EventTarget();
  const keys = new Set<string>();
  const held: boolean[] = [];
  const unbind = bindRangerKeyboard({
    surface,
    windowTarget: new EventTarget(),
    documentTarget: new EventTarget(),
    keys,
    isPlaying: () => true,
    onAction: (pressed) => held.push(pressed),
  });
  const key = (type: string, value: string, repeat = false) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { key: value, repeat });
    surface.dispatchEvent(event);
  };
  key("keydown", "D");
  key("keydown", "w");
  key("keydown", "Shift");
  assert.deepEqual(keyboardMove(keys), { x: 1, y: -1, pace: 0.5 });
  key("keydown", " ");
  key("keydown", " ", true);
  key("keyup", " ");
  assert.deepEqual(held, [true, false]);
  key("keyup", "Shift");
  assert.equal(keyboardMove(keys).pace, 1);
  surface.dispatchEvent(new Event("blur"));
  assert.equal(keys.size, 0);
  unbind();
});
