import assert from "node:assert/strict";
import test from "node:test";

import { LUCKY_WHEEL_PRIZES } from "@/data/lucky-wheel";
import {
  addWin,
  countWins,
  drawSpin,
  normalizeWins,
  pickSlot,
  SLICE_MARGIN,
  slotAt,
  SPIN_TURNS,
  spinTarget,
  wheelSlots,
} from "@/lib/lucky-wheel";

test("the wheel prizes add up to 100%", () => {
  const total = LUCKY_WHEEL_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  assert.equal(total, 100);
});

test("slices follow the prize weights", () => {
  const slots = wheelSlots(LUCKY_WHEEL_PRIZES);
  assert.equal(slots.length, 20);
  const counts = Object.fromEntries(
    LUCKY_WHEEL_PRIZES.map(({ id }) => [
      id,
      slots.filter((slot) => slot.id === id).length,
    ]),
  );
  assert.deepEqual(counts, {
    keychain: 2,
    mascotSticker: 7,
    envSticker: 7,
    bookmark: 4,
  });
});

test("slices of the rare prize are spread apart", () => {
  const slots = wheelSlots(LUCKY_WHEEL_PRIZES);
  const keychains = slots.flatMap((slot, index) =>
    slot.id === "keychain" ? [index] : [],
  );
  assert.equal(keychains.length, 2);
  assert.ok(keychains[1] - keychains[0] >= 5);
});

test("wheelSlots rejects weights that are not positive integers", () => {
  assert.throws(() => wheelSlots([{ id: "a", weight: 0 }]), RangeError);
  assert.throws(() => wheelSlots([{ id: "a", weight: 2.5 }]), RangeError);
  assert.deepEqual(wheelSlots([]), []);
});

test("pickSlot maps rolls onto equal slices", () => {
  assert.equal(pickSlot(20, 0), 0);
  assert.equal(pickSlot(20, 0.049), 0);
  assert.equal(pickSlot(20, 0.05), 1);
  assert.equal(pickSlot(20, 0.9999999), 19);
  assert.equal(pickSlot(20, 1), 19);
});

test("spinTarget stops the chosen slice under the pointer", () => {
  for (const current of [0, 137.5, 2160, -45]) {
    for (let slot = 0; slot < 20; slot++) {
      for (const offset of [0.15, 0.5, 0.85]) {
        const target = spinTarget(current, slot, 20, offset);
        assert.equal(slotAt(target, 20), slot);
        assert.ok(target - current >= SPIN_TURNS * 360);
        assert.ok(target - current < (SPIN_TURNS + 1) * 360);
      }
    }
  }
});

test("drawSpin picks a slice from the roll and keeps off its edges", () => {
  const rolls = [0.42, 0];
  const draw = drawSpin(20, () => rolls.shift() ?? 0);
  assert.deepEqual(draw, { slot: 8, offset: SLICE_MARGIN });
  const high = drawSpin(20, () => 0.999999);
  assert.equal(high.slot, 19);
  assert.ok(high.offset <= 1 - SLICE_MARGIN);
});

test("addWin keeps the newest first and caps the history", () => {
  const history = addWin([{ prizeId: "bookmark", at: 1 }], {
    prizeId: "keychain",
    at: 2,
  });
  assert.deepEqual(
    history.map(({ prizeId }) => prizeId),
    ["keychain", "bookmark"],
  );
  assert.equal(addWin(history, { prizeId: "keychain", at: 3 }, 2).length, 2);
});

test("normalizeWins drops malformed and retired prizes", () => {
  const ids = LUCKY_WHEEL_PRIZES.map(({ id }) => id);
  assert.deepEqual(normalizeWins("nope", ids), []);
  assert.deepEqual(
    normalizeWins(
      [
        { prizeId: "keychain", at: 5, extra: true },
        { prizeId: "mug", at: 5 },
        { prizeId: "bookmark", at: -1 },
        null,
      ],
      ids,
    ),
    [{ prizeId: "keychain", at: 5 }],
  );
});

test("countWins tallies each prize", () => {
  const ids = LUCKY_WHEEL_PRIZES.map(({ id }) => id);
  assert.deepEqual(
    countWins(
      [
        { prizeId: "keychain", at: 1 },
        { prizeId: "keychain", at: 2 },
        { prizeId: "envSticker", at: 3 },
      ],
      ids,
    ),
    { keychain: 2, mascotSticker: 0, envSticker: 1, bookmark: 0 },
  );
});
