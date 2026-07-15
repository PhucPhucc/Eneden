export const MORPH_ANIMAL_IDS = [
  "seu-dau-do",
  "giang-sen",
  "co-oc",
  "bo-nong-chan-xam",
] as const;

export type MorphAnimalId = (typeof MORPH_ANIMAL_IDS)[number];
export type MorphPoint = readonly [number, number];
export type MorphTriangle = readonly [MorphPoint, MorphPoint, MorphPoint];

export interface MorphPieceFrame {
  id: string;
  points: MorphTriangle;
  fill: string;
  opacity: number;
  detail: boolean;
}

export interface AnimalMorphFrame {
  id: MorphAnimalId;
  pieces: readonly MorphPieceFrame[];
}

type ClusterName = "body" | "wing" | "neck" | "head" | "beak" | "legs" | "tail";

interface EllipseSpec {
  center: MorphPoint;
  radiusX: number;
  radiusY: number;
  rotation?: number;
}

interface RibbonStation {
  center: MorphPoint;
  halfWidth: number;
}

type NeckSpec = readonly [
  RibbonStation,
  RibbonStation,
  RibbonStation,
  RibbonStation,
];
type QuadSpec = readonly [MorphPoint, MorphPoint, MorphPoint, MorphPoint];
type LegsSpec = readonly [QuadSpec, QuadSpec];
type TailSpec = readonly [MorphPoint, MorphPoint, MorphPoint, MorphPoint];

interface BirdPose {
  body: EllipseSpec;
  wing: EllipseSpec;
  neck: NeckSpec;
  head: EllipseSpec;
  beak: QuadSpec;
  legs: LegsSpec;
  tailCenter: MorphPoint;
  tail: TailSpec;
}

type BirdPalette = Readonly<Record<ClusterName, readonly string[]>>;

interface GeometryCluster {
  name: ClusterName;
  triangles: readonly MorphTriangle[];
}

const DETAIL_INDEXES: readonly number[] = [
  2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35,
];

const POSES: Readonly<Record<MorphAnimalId, BirdPose>> = {
  "seu-dau-do": {
    body: { center: [245, 278], radiusX: 94, radiusY: 54, rotation: -0.08 },
    wing: { center: [238, 268], radiusX: 68, radiusY: 38, rotation: -0.15 },
    neck: [
      { center: [296, 252], halfWidth: 17 },
      { center: [308, 202], halfWidth: 13 },
      { center: [303, 143], halfWidth: 10 },
      { center: [315, 99], halfWidth: 8 },
    ],
    head: { center: [321, 78], radiusX: 25, radiusY: 21, rotation: -0.1 },
    beak: [
      [341, 70],
      [401, 76],
      [345, 86],
      [341, 80],
    ],
    legs: [
      [
        [225, 320],
        [237, 321],
        [232, 447],
        [223, 447],
      ],
      [
        [267, 320],
        [279, 318],
        [292, 444],
        [283, 445],
      ],
    ],
    tailCenter: [159, 278],
    tail: [
      [168, 251],
      [104, 258],
      [91, 282],
      [168, 305],
    ],
  },
  "giang-sen": {
    body: { center: [236, 296], radiusX: 101, radiusY: 60, rotation: 0.04 },
    wing: { center: [226, 288], radiusX: 73, radiusY: 43, rotation: 0.08 },
    neck: [
      { center: [297, 270], halfWidth: 19 },
      { center: [318, 225], halfWidth: 15 },
      { center: [313, 179], halfWidth: 11 },
      { center: [334, 143], halfWidth: 9 },
    ],
    head: { center: [344, 126], radiusX: 27, radiusY: 22, rotation: 0.08 },
    beak: [
      [365, 119],
      [437, 133],
      [366, 137],
      [362, 130],
    ],
    legs: [
      [
        [215, 345],
        [228, 347],
        [220, 449],
        [211, 449],
      ],
      [
        [258, 346],
        [271, 343],
        [285, 445],
        [276, 447],
      ],
    ],
    tailCenter: [144, 292],
    tail: [
      [153, 264],
      [87, 274],
      [74, 301],
      [154, 322],
    ],
  },
  "co-oc": {
    body: { center: [239, 309], radiusX: 98, radiusY: 67, rotation: 0.1 },
    wing: { center: [225, 306], radiusX: 70, radiusY: 48, rotation: 0.18 },
    neck: [
      { center: [296, 283], halfWidth: 22 },
      { center: [314, 255], halfWidth: 18 },
      { center: [317, 220], halfWidth: 14 },
      { center: [330, 194], halfWidth: 11 },
    ],
    head: { center: [341, 177], radiusX: 30, radiusY: 24, rotation: 0.12 },
    beak: [
      [364, 168],
      [417, 177],
      [365, 194],
      [359, 184],
    ],
    legs: [
      [
        [218, 363],
        [232, 364],
        [225, 427],
        [215, 427],
      ],
      [
        [260, 363],
        [274, 359],
        [284, 424],
        [274, 426],
      ],
    ],
    tailCenter: [148, 304],
    tail: [
      [159, 275],
      [101, 282],
      [91, 311],
      [165, 335],
    ],
  },
  "bo-nong-chan-xam": {
    body: { center: [214, 314], radiusX: 132, radiusY: 76, rotation: 0.03 },
    wing: { center: [202, 303], radiusX: 94, radiusY: 55, rotation: 0.08 },
    neck: [
      { center: [299, 278], halfWidth: 26 },
      { center: [323, 239], halfWidth: 22 },
      { center: [328, 198], halfWidth: 18 },
      { center: [348, 169], halfWidth: 15 },
    ],
    head: { center: [363, 151], radiusX: 34, radiusY: 27, rotation: 0.05 },
    beak: [
      [386, 140],
      [479, 153],
      [451, 205],
      [380, 174],
    ],
    legs: [
      [
        [190, 374],
        [209, 375],
        [205, 425],
        [190, 425],
      ],
      [
        [238, 373],
        [257, 369],
        [269, 421],
        [254, 424],
      ],
    ],
    tailCenter: [94, 308],
    tail: [
      [105, 275],
      [35, 288],
      [27, 320],
      [111, 344],
    ],
  },
};

const PALETTES: Readonly<Record<MorphAnimalId, BirdPalette>> = {
  "seu-dau-do": {
    body: ["#9b958a", "#b0aaa0", "#817c73"],
    wing: ["#716e68", "#8a857d", "#5f5d58"],
    neck: ["#aaa59c", "#c0bbb2"],
    head: ["#9f4c48", "#bc625a"],
    beak: ["#756b5d", "#938675"],
    legs: ["#806f69", "#9b817b"],
    tail: ["#696761", "#85817a"],
  },
  "giang-sen": {
    body: ["#d6d0c4", "#bbb5ab", "#e1ddd4"],
    wing: ["#8e8580", "#a89d96", "#756f6c"],
    neck: ["#d7d2c9", "#bfb9b0"],
    head: ["#c28a82", "#a96f69"],
    beak: ["#b88a5e", "#947052"],
    legs: ["#a66f67", "#bf8980"],
    tail: ["#79736f", "#938b85"],
  },
  "co-oc": {
    body: ["#80786b", "#9b9282", "#6d675d"],
    wing: ["#655e54", "#777064", "#524d46"],
    neck: ["#aaa08d", "#8f8778"],
    head: ["#5f5a52", "#777168"],
    beak: ["#87705a", "#66584b"],
    legs: ["#8c786c", "#705f58"],
    tail: ["#555149", "#6d675d"],
  },
  "bo-nong-chan-xam": {
    body: ["#a9a79f", "#c0beb6", "#8f8e88"],
    wing: ["#777a76", "#92938d", "#626560"],
    neck: ["#bab8ae", "#98978f"],
    head: ["#c5bda8", "#a69f8e"],
    beak: ["#b69a69", "#927b58"],
    legs: ["#77746e", "#92908a"],
    tail: ["#676a66", "#81837e"],
  },
};

function ellipseTriangles(
  spec: EllipseSpec,
  count: number,
): readonly MorphTriangle[] {
  const rotation = spec.rotation ?? 0;
  const boundary = Array.from({ length: count }, (_, index): MorphPoint => {
    const angle = (index / count) * Math.PI * 2;
    const localX = Math.cos(angle) * spec.radiusX;
    const localY = Math.sin(angle) * spec.radiusY;
    const x =
      spec.center[0] +
      localX * Math.cos(rotation) -
      localY * Math.sin(rotation);
    const y =
      spec.center[1] +
      localX * Math.sin(rotation) +
      localY * Math.cos(rotation);

    return [roundCoordinate(x), roundCoordinate(y)];
  });

  return boundary.map((point, index): MorphTriangle => [
    spec.center,
    point,
    boundary[(index + 1) % count],
  ]);
}

function ribbonTriangles(stations: NeckSpec): readonly MorphTriangle[] {
  const triangles: MorphTriangle[] = [];

  for (let index = 0; index < stations.length - 1; index += 1) {
    const current = stations[index];
    const next = stations[index + 1];
    const currentLeft: MorphPoint = [
      current.center[0] - current.halfWidth,
      current.center[1],
    ];
    const currentRight: MorphPoint = [
      current.center[0] + current.halfWidth,
      current.center[1],
    ];
    const nextLeft: MorphPoint = [
      next.center[0] - next.halfWidth,
      next.center[1],
    ];
    const nextRight: MorphPoint = [
      next.center[0] + next.halfWidth,
      next.center[1],
    ];

    triangles.push(
      [currentLeft, currentRight, nextLeft],
      [currentRight, nextRight, nextLeft],
    );
  }

  return triangles;
}

function quadTriangles(quad: QuadSpec): readonly MorphTriangle[] {
  return [
    [quad[0], quad[1], quad[2]],
    [quad[0], quad[2], quad[3]],
  ];
}

function tailTriangles(
  center: MorphPoint,
  boundary: TailSpec,
): readonly MorphTriangle[] {
  return boundary.map((point, index): MorphTriangle => [
    center,
    point,
    boundary[(index + 1) % boundary.length],
  ]);
}

function buildGeometry(pose: BirdPose): readonly GeometryCluster[] {
  return [
    { name: "body", triangles: ellipseTriangles(pose.body, 12) },
    { name: "wing", triangles: ellipseTriangles(pose.wing, 8) },
    { name: "neck", triangles: ribbonTriangles(pose.neck) },
    { name: "head", triangles: ellipseTriangles(pose.head, 4) },
    { name: "beak", triangles: quadTriangles(pose.beak) },
    {
      name: "legs",
      triangles: pose.legs.flatMap((leg) => quadTriangles(leg)),
    },
    { name: "tail", triangles: tailTriangles(pose.tailCenter, pose.tail) },
  ];
}

function createFrame(id: MorphAnimalId): AnimalMorphFrame {
  const palette = PALETTES[id];
  let pieceIndex = 0;
  const pieces = buildGeometry(POSES[id]).flatMap((cluster) =>
    cluster.triangles.map((points, clusterIndex): MorphPieceFrame => {
      const currentIndex = pieceIndex;
      pieceIndex += 1;

      return {
        id: getCanonicalPieceId(currentIndex),
        points,
        fill: palette[cluster.name][
          clusterIndex % palette[cluster.name].length
        ],
        opacity: DETAIL_INDEXES.includes(currentIndex) ? 0.76 : 0.96,
        detail: DETAIL_INDEXES.includes(currentIndex),
      };
    }),
  );

  return { id, pieces };
}

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

function getCanonicalPieceId(index: number): string {
  return `piece-${index.toString().padStart(2, "0")}`;
}

export const ANIMAL_MORPH_FRAMES: readonly AnimalMorphFrame[] =
  MORPH_ANIMAL_IDS.map((id) => createFrame(id));

export function validateMorphFrames(
  frames: readonly AnimalMorphFrame[],
): string[] {
  const errors: string[] = [];

  if (frames.length !== MORPH_ANIMAL_IDS.length) {
    errors.push(
      `Wrong frame count: expected ${MORPH_ANIMAL_IDS.length}, received ${frames.length}.`,
    );
  }

  const referenceIds = frames[0]?.pieces.map((piece) => piece.id) ?? [];

  frames.forEach((frame, frameIndex) => {
    const expectedFrameId = MORPH_ANIMAL_IDS[frameIndex];
    if (frame.id !== expectedFrameId) {
      errors.push(
        `Unexpected frame ID at index ${frameIndex}: expected ${expectedFrameId ?? "none"}, received ${frame.id}.`,
      );
    }

    if (frame.pieces.length !== 40) {
      errors.push(
        `Frame ${frame.id} has wrong piece count: expected 40, received ${frame.pieces.length}.`,
      );
    }

    const seenPieceIds = new Set<string>();

    frame.pieces.forEach((piece, pieceIndex) => {
      if (seenPieceIds.has(piece.id)) {
        errors.push(`Frame ${frame.id} has duplicate piece ID ${piece.id}.`);
      }
      seenPieceIds.add(piece.id);

      const canonicalPieceId = getCanonicalPieceId(pieceIndex);
      if (piece.id !== canonicalPieceId) {
        errors.push(
          `Frame ${frame.id} piece ID mismatch at index ${pieceIndex}: expected ${canonicalPieceId}, received ${piece.id}.`,
        );
      }

      const firstFramePieceId = referenceIds[pieceIndex];
      if (
        frameIndex > 0 &&
        firstFramePieceId !== undefined &&
        piece.id !== firstFramePieceId
      ) {
        errors.push(
          `Frame ${frame.id} piece ID mismatch against first frame at index ${pieceIndex}: expected ${firstFramePieceId}, received ${piece.id}.`,
        );
      }

      const runtimePoints: unknown = piece.points;
      if (!Array.isArray(runtimePoints) || runtimePoints.length !== 3) {
        errors.push(
          `Frame ${frame.id} piece ${piece.id} triangle must be an array of exactly three points.`,
        );
      }

      if (Array.isArray(runtimePoints)) {
        runtimePoints.forEach((point: unknown, pointIndex) => {
          if (!Array.isArray(point) || point.length !== 2) {
            errors.push(
              `Frame ${frame.id} piece ${piece.id} point ${pointIndex} must be an array of exactly two finite numbers.`,
            );
            return;
          }

          point.forEach((coordinate: unknown, coordinateIndex) => {
            if (
              typeof coordinate !== "number" ||
              !Number.isFinite(coordinate)
            ) {
              errors.push(
                `Frame ${frame.id} piece ${piece.id} has non-finite coordinate at point ${pointIndex}, axis ${coordinateIndex}.`,
              );
            }
          });
        });
      }

      const expectedDetail = DETAIL_INDEXES.includes(pieceIndex);
      if (piece.detail !== expectedDetail) {
        errors.push(
          `Frame ${frame.id} piece ${piece.id} detail flag mismatch at index ${pieceIndex}: expected ${expectedDetail}, received ${piece.detail}.`,
        );
      }

      if (typeof piece.fill !== "string" || piece.fill.trim().length === 0) {
        errors.push(
          `Frame ${frame.id} piece ${piece.id} fill must be a non-empty string.`,
        );
      }

      if (
        !Number.isFinite(piece.opacity) ||
        piece.opacity < 0 ||
        piece.opacity > 1
      ) {
        errors.push(
          `Frame ${frame.id} piece ${piece.id} opacity ${piece.opacity} is outside 0..1.`,
        );
      }
    });
  });

  return errors;
}
