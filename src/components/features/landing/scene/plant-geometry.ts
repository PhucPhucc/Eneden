import { BufferAttribute, BufferGeometry } from "three";

type Rgb = readonly [number, number, number];

export interface BladeOptions {
  /** Root of the blade in plant space. */
  base?: readonly [number, number, number];
  height: number;
  width: number;
  /** Heading around the vertical axis, radians. */
  yaw?: number;
  /** Lean away from vertical at the root, radians. */
  tilt?: number;
  /** Extra bend towards the tip (positive droops outward), radians. */
  droop?: number;
  /** How much of the width remains at the tip (0 = pointed). */
  tipWidth?: number;
  segments?: number;
  root: Rgb;
  tip: Rgb;
}

/**
 * Collects tapered, curved blades into one geometry. Every vertex carries
 * `aHeight` (0 at the waterline → 1 at the plant's top, which drives sway and
 * backlight) and `aTint` (its base colour).
 */
export class PlantBuilder {
  private positions: number[] = [];
  private heights: number[] = [];
  private tints: number[] = [];
  private indices: number[] = [];

  constructor(private readonly plantHeight = 1) {}

  blade({
    base = [0, 0, 0],
    height,
    width,
    yaw = 0,
    tilt = 0,
    droop = 0,
    tipWidth = 0.08,
    segments = 5,
    root,
    tip,
  }: BladeOptions) {
    const first = this.positions.length / 3;
    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);
    const step = height / segments;
    let x = 0;
    let y = 0;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      if (i > 0) {
        // March along the blade, bending further from vertical as it rises.
        const angle = tilt + droop * t * t;
        x += Math.sin(angle) * step;
        y += Math.cos(angle) * step;
      }
      const half = (width * (1 - t * (1 - tipWidth))) / 2;
      for (const side of [-1, 1]) {
        // Local blade frame: width along X, lean along Z, then turn by yaw.
        const lx = side * half;
        const lz = x;
        this.positions.push(
          base[0] + lx * cosYaw + lz * sinYaw,
          base[1] + y,
          base[2] - lx * sinYaw + lz * cosYaw,
        );
        this.heights.push(
          Math.min(Math.max((base[1] + y) / this.plantHeight, 0), 1),
        );
        this.tints.push(
          root[0] + (tip[0] - root[0]) * t,
          root[1] + (tip[1] - root[1]) * t,
          root[2] + (tip[2] - root[2]) * t,
        );
      }
      if (i > 0) {
        const a = first + (i - 1) * 2;
        this.indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    return this;
  }

  /** Flat disc lying on the water with a wedge cut out, like a lily pad. */
  pad({
    notch = 0.5,
    segments = 18,
    tint,
  }: {
    notch?: number;
    segments?: number;
    tint: Rgb;
  }) {
    const centre = this.positions.length / 3;
    this.positions.push(0, 0, 0);
    this.heights.push(0);
    this.tints.push(tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8);
    const sweep = Math.PI * 2 - notch;

    for (let i = 0; i <= segments; i++) {
      const angle = notch / 2 + (i / segments) * sweep;
      this.positions.push(Math.cos(angle), 0, Math.sin(angle));
      this.heights.push(0);
      this.tints.push(tint[0], tint[1], tint[2]);
      if (i > 0) this.indices.push(centre, centre + i, centre + i + 1);
    }
    return this;
  }

  build() {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(this.positions), 3),
    );
    geometry.setAttribute(
      "aHeight",
      new BufferAttribute(new Float32Array(this.heights), 1),
    );
    geometry.setAttribute(
      "aTint",
      new BufferAttribute(new Float32Array(this.tints), 3),
    );
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
}

/** Seeded PRNG so the marsh layout is identical on every render. */
export function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Smooth 2D value noise used to gather plants into clumps. */
export function noise(x: number, y: number) {
  const cell = (ix: number, iy: number) => {
    const h = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const top = cell(ix, iy) + (cell(ix + 1, iy) - cell(ix, iy)) * ux;
  const bottom =
    cell(ix, iy + 1) + (cell(ix + 1, iy + 1) - cell(ix, iy + 1)) * ux;
  return top + (bottom - top) * uy;
}

const OLIVE: Rgb = [0.13, 0.15, 0.05];
const OLIVE_TIP: Rgb = [0.42, 0.4, 0.14];
const GREEN: Rgb = [0.08, 0.16, 0.05];
const GREEN_TIP: Rgb = [0.3, 0.42, 0.12];
const STRAW: Rgb = [0.5, 0.36, 0.18];
const STRAW_TIP: Rgb = [0.85, 0.66, 0.4];
const CATTAIL: Rgb = [0.2, 0.1, 0.05];
const PAD: Rgb = [0.13, 0.22, 0.08];
const PETAL: Rgb = [0.85, 0.42, 0.52];
const PETAL_TIP: Rgb = [1, 0.78, 0.82];

export type PlantKind =
  "reed" | "clump" | "plume" | "cattail" | "sedge" | "tuft" | "pad" | "lotus";

/** Builds one unit-height model per wetland plant kind. */
export function buildPlant(kind: PlantKind, seed = 1): BufferGeometry {
  const rand = random(seed);
  const golden = 2.39996;

  switch (kind) {
    case "reed":
      return new PlantBuilder()
        .blade({
          height: 1,
          width: 0.045,
          tilt: 0.04,
          droop: 0.12,
          root: OLIVE,
          tip: OLIVE_TIP,
        })
        .build();

    case "clump": {
      const plant = new PlantBuilder();
      for (let i = 0; i < 9; i++) {
        const height = 0.55 + rand() * 0.45;
        plant.blade({
          height,
          width: 0.05,
          yaw: i * golden,
          tilt: 0.08 + rand() * 0.35,
          droop: 0.2 + rand() * 0.6,
          root: OLIVE,
          tip: i % 3 === 0 ? STRAW_TIP : OLIVE_TIP,
        });
      }
      return plant.build();
    }

    case "plume": {
      // Common reed (Phragmites): a straight stem, a few leaves and a
      // feathery seed head that catches the backlight.
      const plant = new PlantBuilder(1.15);
      plant.blade({
        height: 0.95,
        width: 0.018,
        tipWidth: 0.6,
        root: OLIVE,
        tip: STRAW,
      });
      for (let i = 0; i < 3; i++) {
        plant.blade({
          base: [0, 0.25 + i * 0.18, 0],
          height: 0.38,
          width: 0.05,
          yaw: i * golden,
          tilt: 0.7,
          droop: 0.6,
          root: OLIVE,
          tip: OLIVE_TIP,
        });
      }
      for (let i = 0; i < 7; i++) {
        plant.blade({
          base: [0, 0.8 + i * 0.025, 0],
          height: 0.22 + rand() * 0.08,
          width: 0.045,
          yaw: i * golden,
          tilt: 0.25 + rand() * 0.3,
          droop: 0.9,
          tipWidth: 0.3,
          segments: 3,
          root: STRAW,
          tip: STRAW_TIP,
        });
      }
      return plant.build();
    }

    case "cattail": {
      const plant = new PlantBuilder();
      plant.blade({
        height: 1,
        width: 0.016,
        tipWidth: 0.5,
        root: OLIVE,
        tip: OLIVE_TIP,
      });
      // Crossed cards make the brown spike read as round from any angle.
      for (const yaw of [0, Math.PI / 2]) {
        plant.blade({
          base: [0, 0.68, 0],
          height: 0.2,
          width: 0.055,
          yaw,
          tipWidth: 0.85,
          segments: 2,
          root: CATTAIL,
          tip: CATTAIL,
        });
      }
      for (let i = 0; i < 4; i++) {
        plant.blade({
          height: 0.75 + rand() * 0.3,
          width: 0.04,
          yaw: i * golden,
          tilt: 0.1 + rand() * 0.15,
          droop: 0.35,
          root: GREEN,
          tip: GREEN_TIP,
        });
      }
      return plant.build();
    }

    case "sedge": {
      // Broad arching leaves, mostly used close to the camera.
      const plant = new PlantBuilder(0.75);
      for (let i = 0; i < 7; i++) {
        plant.blade({
          height: 0.6 + rand() * 0.3,
          width: 0.11,
          yaw: i * golden,
          tilt: 0.25 + rand() * 0.35,
          droop: 1 + rand() * 0.6,
          tipWidth: 0.05,
          segments: 7,
          root: GREEN,
          tip: OLIVE_TIP,
        });
      }
      return plant.build();
    }

    case "tuft": {
      const plant = new PlantBuilder(0.5);
      for (let i = 0; i < 14; i++) {
        plant.blade({
          height: 0.25 + rand() * 0.25,
          width: 0.03,
          yaw: i * golden,
          tilt: 0.1 + rand() * 0.5,
          droop: 0.4 + rand() * 0.5,
          segments: 3,
          root: OLIVE,
          tip: STRAW_TIP,
        });
      }
      return plant.build();
    }

    case "pad":
      return new PlantBuilder()
        .pad({ notch: 0.35 + rand() * 0.3, tint: PAD })
        .build();

    case "lotus": {
      const plant = new PlantBuilder(0.25);
      plant.blade({ height: 0.12, width: 0.012, root: GREEN, tip: GREEN });
      for (let i = 0; i < 8; i++) {
        plant.blade({
          base: [0, 0.1, 0],
          height: 0.13,
          width: 0.07,
          yaw: i * (Math.PI / 4),
          tilt: i % 2 ? 0.35 : 0.65,
          droop: -0.3,
          tipWidth: 0.25,
          segments: 3,
          root: PETAL,
          tip: PETAL_TIP,
        });
      }
      return plant.build();
    }
  }
}
