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

test("scatters midpoint geometry and lowers midpoint opacity", () => {
  const timeline = buildPieceTimeline("piece-02");

  assert.notEqual(timeline.points[1], timeline.points[0]);
  assert.notEqual(timeline.points[1], timeline.points[2]);
  assert.notEqual(timeline.points[3], timeline.points[2]);
  assert.notEqual(timeline.points[3], timeline.points[4]);
  assert.notEqual(timeline.points[5], timeline.points[4]);
  assert.notEqual(timeline.points[5], timeline.points[6]);
  assert.ok(timeline.opacities[1] < timeline.opacities[0]);
  assert.ok(timeline.opacities[3] < timeline.opacities[2]);
  assert.ok(timeline.opacities[5] < timeline.opacities[4]);
});

test("rejects an unknown morph piece", () => {
  assert.throws(() => buildPieceTimeline("piece-99"), {
    message: "Unknown morph piece",
  });
});
