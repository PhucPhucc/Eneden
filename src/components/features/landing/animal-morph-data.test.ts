import assert from "node:assert/strict";
import test from "node:test";

import {
  ANIMAL_MORPH_FRAMES,
  MORPH_ANIMAL_IDS,
  type MorphPieceFrame,
  type MorphTriangle,
  validateMorphFrames,
} from "./animal-morph-data";

test("defines four ordered frames with forty stable piece IDs", () => {
  assert.equal(ANIMAL_MORPH_FRAMES.length, 4);
  assert.deepEqual(
    ANIMAL_MORPH_FRAMES.map((frame) => frame.id),
    MORPH_ANIMAL_IDS,
  );

  const referenceIds = ANIMAL_MORPH_FRAMES[0].pieces.map((piece) => piece.id);

  for (const frame of ANIMAL_MORPH_FRAMES) {
    assert.equal(frame.pieces.length, 40);
    assert.deepEqual(
      frame.pieces.map((piece) => piece.id),
      referenceIds,
    );
  }
});

test("marks exactly twelve detail pieces and twenty-eight core pieces", () => {
  const expectedDetailIndexes = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];

  for (const frame of ANIMAL_MORPH_FRAMES) {
    const detailCount = frame.pieces.filter((piece) => piece.detail).length;
    assert.equal(detailCount, 12);
    assert.equal(frame.pieces.length - detailCount, 28);
    assert.deepEqual(
      frame.pieces.flatMap((piece, index) => (piece.detail ? [index] : [])),
      expectedDetailIndexes,
    );
  }
});

test("generated frames satisfy geometry and opacity validation", () => {
  assert.deepEqual(validateMorphFrames(ANIMAL_MORPH_FRAMES), []);

  for (const frame of ANIMAL_MORPH_FRAMES) {
    for (const piece of frame.pieces) {
      assert.equal(piece.points.length, 3);
      assert.ok(piece.opacity >= 0 && piece.opacity <= 1);
    }
  }
});

test("malformed frames report duplicate IDs, non-finite coordinates, count, and order", () => {
  const malformedPieces = ANIMAL_MORPH_FRAMES[0].pieces.map(
    (piece, index): MorphPieceFrame => {
      if (index === 0) {
        const points: MorphTriangle = [
          [Number.NaN, piece.points[0][1]],
          piece.points[1],
          piece.points[2],
        ];
        return { ...piece, points };
      }

      if (index === 1) {
        return { ...piece, id: "piece-00" };
      }

      if (index === 2) {
        return { ...piece, opacity: Number.NaN };
      }

      return piece;
    },
  );
  const malformedFrames = [
    { ...ANIMAL_MORPH_FRAMES[1], pieces: malformedPieces },
    ANIMAL_MORPH_FRAMES[0],
    ANIMAL_MORPH_FRAMES[2],
  ] as const;

  const errors = validateMorphFrames(malformedFrames);

  assert.ok(errors.some((error) => /frame count/i.test(error)));
  assert.ok(errors.some((error) => /unexpected frame id/i.test(error)));
  assert.ok(errors.some((error) => /duplicate piece id/i.test(error)));
  assert.ok(
    errors.some((error) => /mismatch against first frame/i.test(error)),
  );
  assert.ok(errors.some((error) => /non-finite coordinate/i.test(error)));
  assert.ok(errors.some((error) => /opacity.*outside 0\.\.1/i.test(error)));
});

test("rejects a consistent non-canonical piece ID across every frame", () => {
  const malformedFrames = ANIMAL_MORPH_FRAMES.map((frame) => ({
    ...frame,
    pieces: frame.pieces.map((piece, index) =>
      index === 7 ? { ...piece, id: "piece-99" } : piece,
    ),
  }));

  const errors = validateMorphFrames(malformedFrames);

  assert.ok(
    errors.some((error) => /piece id mismatch at index 7/i.test(error)),
  );
});
