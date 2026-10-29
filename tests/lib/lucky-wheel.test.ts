import assert from "node:assert/strict";
import test from "node:test";

import { LUCKY_WHEEL_PRIZES } from "@/data/lucky-wheel";
import {
  addWin,
  countWins,
  drawSpin,
  normalizeClaims,
  normalizeWins,
  pickPrize,
  remainingStock,
  SLICE_MARGIN,
  slotAt,
  SPIN_TURNS,
  spinTarget,
} from "@/lib/lucky-wheel";

const EVERYDAY = LUCKY_WHEEL_PRIZES.filter((prize) => !("stock" in prize));
const KEYCAP_GONE = { keycap: 1 };

test("the everyday prizes split 100 and the keycap is a single unit", () => {
  const total = EVERYDAY.reduce((sum, prize) => sum + prize.weight, 0);
  assert.equal(total, 100);
  const keycap = LUCKY_WHEEL_PRIZES.find(({ id }) => id === "keycap");
  assert.equal(keycap && "stock" in keycap ? keycap.stock : undefined, 1);
});

test("once the keycap is won the odds are exactly 10/35/40/15", () => {
  const winner = (roll: number) =>
    LUCKY_WHEEL_PRIZES[pickPrize(LUCKY_WHEEL_PRIZES, roll, KEYCAP_GONE)].id;
  assert.equal(winner(0), "keychain");
  assert.equal(winner(0.099), "keychain");
  assert.equal(winner(0.1), "mascotSticker");
  assert.equal(winner(0.449), "mascotSticker");
  assert.equal(winner(0.45), "envSticker");
  assert.equal(winner(0.849), "envSticker");
  assert.equal(winner(0.85), "bookmark");
  assert.equal(winner(1), "bookmark");

  const counts = LUCKY_WHEEL_PRIZES.map(() => 0);
  const steps = 10_000;
  for (let step = 0; step < steps; step++) {
    counts[pickPrize(LUCKY_WHEEL_PRIZES, (step + 0.5) / steps, KEYCAP_GONE)] +=
      1;
  }
  assert.deepEqual(counts, [1000, 3500, 4000, 1500, 0]);
});

test("while it is in stock the keycap wins about one spin in a hundred", () => {
  const steps = 101_000;
  let keycaps = 0;
  for (let step = 0; step < steps; step++) {
    const index = pickPrize(LUCKY_WHEEL_PRIZES, (step + 0.5) / steps);
    if (LUCKY_WHEEL_PRIZES[index].id === "keycap") keycaps += 1;
  }
  assert.equal(keycaps, 1000);
  assert.equal(
    LUCKY_WHEEL_PRIZES[pickPrize(LUCKY_WHEEL_PRIZES, 0.9999)].id,
    "keycap",
  );
});

test("remainingStock counts down limited prizes only", () => {
  const [keychain] = LUCKY_WHEEL_PRIZES;
  const keycap = { id: "keycap", weight: 1, stock: 1 };
  assert.equal(remainingStock(keychain, { keychain: 50 }), Infinity);
  assert.equal(remainingStock(keycap, {}), 1);
  assert.equal(remainingStock(keycap, { keycap: 1 }), 0);
  assert.equal(remainingStock(keycap, { keycap: 3 }), 0);
});

test("pickPrize rejects bad weights and an empty stock room", () => {
  assert.throws(() => pickPrize([{ id: "a", weight: 0 }], 0.5), RangeError);
  assert.throws(
    () => pickPrize([{ id: "a", weight: 1, stock: 1 }], 0.5, { a: 1 }),
    RangeError,
  );
});

test("spinTarget stops the chosen slice under the pointer", () => {
  for (const current of [0, 137.5, 2160, -45]) {
    for (let slot = 0; slot < 5; slot++) {
      for (const offset of [0.15, 0.5, 0.85]) {
        const target = spinTarget(current, slot, 5, offset);
        assert.equal(slotAt(target, 5), slot);
        assert.ok(target - current >= SPIN_TURNS * 360);
        assert.ok(target - current < (SPIN_TURNS + 1) * 360);
      }
    }
  }
});

test("drawSpin picks the prize's slice by weight and keeps off its edges", () => {
  const rolls = [0.42, 0];
  const draw = drawSpin(LUCKY_WHEEL_PRIZES, {}, () => rolls.shift() ?? 0);
  assert.deepEqual(draw, { slot: 1, offset: SLICE_MARGIN });
  const high = drawSpin(LUCKY_WHEEL_PRIZES, {}, () => 0.999999);
  assert.equal(high.slot, 4);
  assert.ok(high.offset <= 1 - SLICE_MARGIN);
  // The same roll lands on the bookmark once the keycap is gone.
  assert.equal(
    drawSpin(LUCKY_WHEEL_PRIZES, KEYCAP_GONE, () => 0.999999).slot,
    3,
  );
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
    { keychain: 2, mascotSticker: 0, envSticker: 1, bookmark: 0, keycap: 0 },
  );
});

test("normalizeClaims keeps whole positive counts for known prizes", () => {
  const ids = LUCKY_WHEEL_PRIZES.map(({ id }) => id);
  assert.deepEqual(normalizeClaims(null, ids), {});
  assert.deepEqual(
    normalizeClaims(
      { keycap: 1, keychain: 2.5, bookmark: -1, mug: 4, envSticker: 3 },
      ids,
    ),
    { keycap: 1, envSticker: 3 },
  );
});
