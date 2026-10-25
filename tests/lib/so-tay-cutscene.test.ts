import assert from "node:assert/strict";
import { test } from "node:test";

import { RELEASE_CUTSCENE, releaseFrame } from "@/lib/so-tay-cutscene";

const player = { x: 15, y: 13 };

test("the camera starts on Út, goes to the cage and comes back", () => {
  assert.deepEqual(releaseFrame(0, player).focus, player);
  const middle = releaseFrame(3, player).focus;
  assert.ok(
    middle.x > RELEASE_CUTSCENE.cage.x,
    "between the cage and the pair",
  );
  const end = releaseFrame(RELEASE_CUTSCENE.duration, player);
  assert.ok(Math.abs(end.focus.x - player.x) < 1e-9);
  assert.equal(end.done, true);
});

test("the crane leaves the cage, its mate flies in, then they dance", () => {
  const start = releaseFrame(0, player);
  assert.equal(start.actors.length, 1, "the mate is not here yet");
  assert.deepEqual(start.actors[0].at, RELEASE_CUTSCENE.cage);

  const flying = releaseFrame(3.5, player);
  const mate = flying.actors[1];
  assert.equal(mate.sprite, "seu-dau-do_vo-canh");
  assert.ok(mate.lift > 0);
  assert.equal(mate.flip, true, "faces its mate");

  const met = releaseFrame(4.7, player);
  assert.ok(
    met.actors.every(({ lift }) => lift === 0),
    "both landed",
  );
  assert.ok(
    met.actors.every(({ calling }) => calling),
    "and calling",
  );
  const [a, b] = met.actors;
  assert.ok(Math.abs(b.at.x - a.at.x - 1.5) < 1e-9);

  const dance = releaseFrame(RELEASE_CUTSCENE.dancing, player);
  assert.equal(dance.dancing, true);
  assert.deepEqual(dance.actors, []);
});
