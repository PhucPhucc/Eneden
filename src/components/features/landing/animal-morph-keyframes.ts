import { ANIMAL_MORPH_FRAMES, type MorphTriangle } from "./animal-morph-data";

export const MORPH_INPUT_RANGE = [
  0, 0.15, 0.2, 0.25, 0.4, 0.45, 0.5, 0.65, 0.7, 0.75, 1,
];

export interface PieceTimeline {
  points: string[];
  fills: string[];
  opacities: number[];
}

const HOLD_FRAME_INDEXES: readonly (number | undefined)[] = [
  0,
  0,
  undefined,
  1,
  1,
  undefined,
  2,
  2,
  undefined,
  3,
  3,
];
const MIDPOINT_TRANSITION_INDEXES: readonly (number | undefined)[] = [
  undefined,
  undefined,
  0,
  undefined,
  undefined,
  1,
  undefined,
  undefined,
  2,
  undefined,
  undefined,
];
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function triangleToPoints(triangle: MorphTriangle): string {
  return triangle.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
}

export function buildPieceTimeline(pieceId: string): PieceTimeline {
  const pieceIndex = ANIMAL_MORPH_FRAMES[0].pieces.findIndex(
    (piece) => piece.id === pieceId,
  );

  if (pieceIndex < 0) {
    throw new Error("Unknown morph piece");
  }

  const locatedPieces = ANIMAL_MORPH_FRAMES.map((frame) =>
    frame.pieces.find((piece) => piece.id === pieceId),
  );
  if (locatedPieces.every((piece) => piece === undefined)) {
    throw new Error("Unknown morph piece");
  }

  const missingFrameIndex = locatedPieces.findIndex(
    (piece) => piece === undefined,
  );
  if (missingFrameIndex >= 0) {
    throw new Error(
      `Unknown morph piece "${pieceId}" in frame ${missingFrameIndex}`,
    );
  }

  const sourcePieces = locatedPieces.map((piece) => {
    if (piece === undefined) {
      throw new Error(`Unknown morph piece "${pieceId}"`);
    }
    return piece;
  });
  const points: string[] = [];
  const fills: string[] = [];
  const opacities: number[] = [];

  for (let index = 0; index < MORPH_INPUT_RANGE.length; index += 1) {
    const holdFrameIndex = HOLD_FRAME_INDEXES[index];

    if (holdFrameIndex !== undefined) {
      const piece = sourcePieces[holdFrameIndex];
      points.push(triangleToPoints(piece.points));
      fills.push(piece.fill);
      opacities.push(piece.opacity);
      continue;
    }

    const transitionIndex = MIDPOINT_TRANSITION_INDEXES[index];
    if (transitionIndex !== undefined) {
      const source = sourcePieces[transitionIndex];
      const target = sourcePieces[transitionIndex + 1];
      points.push(
        triangleToPoints(
          midpointTriangle(
            source.points,
            target.points,
            pieceIndex,
            transitionIndex,
            source.detail,
          ),
        ),
      );
      fills.push(target.fill);
      opacities.push(source.opacity * (source.detail ? 0.48 : 0.78));
      continue;
    }

    const piece = sourcePieces[3];
    points.push(triangleToPoints(piece.points));
    fills.push(piece.fill);
    opacities.push(piece.opacity);
  }

  return { points, fills, opacities };
}

function midpointTriangle(
  source: MorphTriangle,
  target: MorphTriangle,
  pieceIndex: number,
  transitionIndex: number,
  detail: boolean,
): MorphTriangle {
  const distance = detail ? 28 : 12;
  const angle = pieceIndex * GOLDEN_ANGLE + transitionIndex * (Math.PI / 3);
  const offset: readonly [number, number] = [
    Math.cos(angle) * distance,
    Math.sin(angle) * distance,
  ];

  return [
    [
      (source[0][0] + target[0][0]) / 2 + offset[0],
      (source[0][1] + target[0][1]) / 2 + offset[1],
    ],
    [
      (source[1][0] + target[1][0]) / 2 + offset[0],
      (source[1][1] + target[1][1]) / 2 + offset[1],
    ],
    [
      (source[2][0] + target[2][0]) / 2 + offset[0],
      (source[2][1] + target[2][1]) / 2 + offset[1],
    ],
  ];
}
