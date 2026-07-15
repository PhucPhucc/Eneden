import assert from "node:assert/strict";
import test from "node:test";

import { ANIMAL_MORPH_FRAMES, type MorphTriangle } from "./animal-morph-data";
import {
  buildPieceTimeline,
  MORPH_INPUT_RANGE,
  triangleToPoints,
} from "./animal-morph-keyframes";

test("serializes triangle coordinates to two decimal places", () => {
  const triangle: MorphTriangle = [
    [1, 2],
    [3.125, 4.5],
    [6, 7],
  ];

  assert.equal(triangleToPoints(triangle), "1.00,2.00 3.13,4.50 6.00,7.00");
});

test("builds timelines with one entry for every input range point", () => {
  const timeline = buildPieceTimeline("piece-00");

  assert.equal(MORPH_INPUT_RANGE.length, 11);
  assert.equal(timeline.points.length, MORPH_INPUT_RANGE.length);
  assert.equal(timeline.fills.length, MORPH_INPUT_RANGE.length);
  assert.equal(timeline.opacities.length, MORPH_INPUT_RANGE.length);
});

test("matches the first and last frame at timeline endpoints", () => {
  const pieceId = "piece-00";
  const timeline = buildPieceTimeline(pieceId);
  const firstPiece = ANIMAL_MORPH_FRAMES[0].pieces.find(
    (piece) => piece.id === pieceId,
  );
  const lastPiece = ANIMAL_MORPH_FRAMES[3].pieces.find(
    (piece) => piece.id === pieceId,
  );

  assert.ok(firstPiece);
  assert.ok(lastPiece);
  assert.equal(timeline.points[0], triangleToPoints(firstPiece.points));
  assert.equal(timeline.fills[0], firstPiece.fill);
  assert.equal(timeline.opacities[0], firstPiece.opacity);
  assert.equal(timeline.points.at(-1), triangleToPoints(lastPiece.points));
  assert.equal(timeline.fills.at(-1), lastPiece.fill);
  assert.equal(timeline.opacities.at(-1), lastPiece.opacity);
});

test("places exact holds and scattered midpoints at the input indexes", () => {
  const timeline = buildPieceTimeline("piece-00");
  const frames = ANIMAL_MORPH_FRAMES;
  const holdIndexes = [
    [0, 1, 0],
    [3, 4, 1],
    [6, 7, 2],
    [9, 10, 3],
  ] as const;

  for (const [firstIndex, secondIndex, frameIndex] of holdIndexes) {
    const piece = frames[frameIndex].pieces[0];
    const expectedPoints = triangleToPoints(piece.points);

    assert.equal(timeline.points[firstIndex], expectedPoints);
    assert.equal(timeline.points[secondIndex], expectedPoints);
    assert.equal(timeline.fills[firstIndex], piece.fill);
    assert.equal(timeline.fills[secondIndex], piece.fill);
  }

  assert.equal(timeline.points[2], "252.50,287.00 349.81,285.26 337.25,313.94");
  assert.equal(timeline.fills[2], frames[1].pieces[0].fill);
  assert.equal(timeline.points[5], "243.50,312.89 342.72,319.80 327.15,350.53");
  assert.equal(timeline.fills[5], frames[2].pieces[0].fill);
  assert.equal(timeline.points[8], "220.50,321.89 335.23,328.76 317.61,363.50");
  assert.equal(timeline.fills[8], frames[3].pieces[0].fill);
});

test("uses the approved midpoint opacity formula for core and detail pieces", () => {
  for (const pieceId of ["piece-00", "piece-02"]) {
    const timeline = buildPieceTimeline(pieceId);
    const pieces = ANIMAL_MORPH_FRAMES.map((frame) =>
      frame.pieces.find((piece) => piece.id === pieceId),
    );
    const sourcePieces = pieces.map((piece) => {
      assert.ok(piece);
      return piece;
    });
    assert.equal(
      timeline.opacities[2],
      sourcePieces[0].opacity * (sourcePieces[0].detail ? 0.48 : 0.78),
    );
    assert.equal(
      timeline.opacities[5],
      sourcePieces[1].opacity * (sourcePieces[1].detail ? 0.48 : 0.78),
    );
    assert.equal(
      timeline.opacities[8],
      sourcePieces[2].opacity * (sourcePieces[2].detail ? 0.48 : 0.78),
    );
  }
});

test("locates a piece by ID in every frame and reports a missing frame", () => {
  const pieceId = "piece-00";
  const frame = ANIMAL_MORPH_FRAMES[1];
  const originalPieces = frame.pieces;

  Object.defineProperty(frame, "pieces", {
    configurable: true,
    value: [...originalPieces].reverse(),
  });
  try {
    const timeline = buildPieceTimeline(pieceId);
    assert.equal(
      timeline.points[3],
      triangleToPoints(
        ANIMAL_MORPH_FRAMES[1].pieces.find((piece) => piece.id === pieceId)!
          .points,
      ),
    );
  } finally {
    Object.defineProperty(frame, "pieces", {
      configurable: true,
      value: originalPieces,
    });
  }

  Object.defineProperty(frame, "pieces", {
    configurable: true,
    value: originalPieces.filter((piece) => piece.id !== pieceId),
  });
  try {
    assert.throws(
      () => buildPieceTimeline(pieceId),
      /Unknown morph piece.*frame 1/,
    );
  } finally {
    Object.defineProperty(frame, "pieces", {
      configurable: true,
      value: originalPieces,
    });
  }
});

test("builds complete finite timelines for every canonical piece", () => {
  const canonicalPieceIds = ANIMAL_MORPH_FRAMES[0].pieces.map(
    (piece) => piece.id,
  );

  assert.equal(canonicalPieceIds.length, 40);
  for (const pieceId of canonicalPieceIds) {
    const timeline = buildPieceTimeline(pieceId);
    assert.equal(timeline.points.length, 11);
    assert.equal(timeline.fills.length, 11);
    assert.equal(timeline.opacities.length, 11);
    assert.ok(timeline.opacities.every((opacity) => Number.isFinite(opacity)));
  }
});

test("returns deterministic timelines across repeated calls for every piece", () => {
  for (const piece of ANIMAL_MORPH_FRAMES[0].pieces) {
    assert.deepEqual(
      buildPieceTimeline(piece.id),
      buildPieceTimeline(piece.id),
    );
  }
});

test("rejects an unknown morph piece", () => {
  assert.throws(() => buildPieceTimeline("piece-99"), {
    message: "Unknown morph piece",
  });
});
