export interface LetterBox {
  left: number;
  width: number;
}

export interface RingSlot {
  /** Horizontal distance from the letter's home centre to the word centre. */
  toCentre: number;
  /** Where the letter sits on the ring, in degrees (-90 is the top). */
  baseAngle: number;
}

/** Spread the letters evenly around a ring centred on the word. */
export function computeRingSlots(boxes: readonly LetterBox[]): RingSlot[] {
  if (boxes.length === 0) return [];

  const first = boxes[0];
  const last = boxes[boxes.length - 1];
  const centre = (first.left + last.left + last.width) / 2;

  return boxes.map((box, index) => ({
    toCentre: centre - (box.left + box.width / 2),
    baseAngle: -90 + (index * 360) / boxes.length,
  }));
}

/** Wrap an angle into (-180, 180]. */
function wrapDegrees(angle: number) {
  const wrapped = ((angle % 360) + 360) % 360;
  return wrapped > 180 ? wrapped - 360 : wrapped;
}

/**
 * Letter offset and tilt for a ring of `radius` turned by `spin` degrees.
 * `blend` eases between the single line (0) and the ring (1); letters face
 * along the ring like an emblem.
 */
export function ringPose(
  slot: RingSlot,
  radius: number,
  spin: number,
  blend: number,
) {
  const angle = ((slot.baseAngle + spin) * Math.PI) / 180;

  return {
    x: blend * (slot.toCentre + radius * Math.cos(angle)),
    y: blend * radius * Math.sin(angle),
    rotate: blend * (wrapDegrees(slot.baseAngle + 90) + spin),
  };
}

export interface IntroSignals {
  fontsReady: boolean;
  windowLoaded: boolean;
  sceneStarted: boolean;
  /** Asset loading progress inside the 3D scene, 0–1. */
  sceneProgress: number;
  sceneReady: boolean;
}

/** Weighted loading progress (0–1) from the readiness signals. */
export function introProgress(signals: IntroSignals) {
  const assets = signals.sceneReady
    ? 1
    : Math.min(Math.max(signals.sceneProgress, 0), 1);

  return (
    0.05 +
    (signals.fontsReady ? 0.1 : 0) +
    (signals.windowLoaded ? 0.1 : 0) +
    (signals.sceneStarted || signals.sceneReady ? 0.1 : 0) +
    assets * 0.5 +
    (signals.sceneReady ? 0.15 : 0)
  );
}

/**
 * `clip-path` polygon for water filling a letter up to `level` (0–1), with a
 * surface wave that is calm when the letter is empty or full.
 */
export function wavePolygon(
  level: number,
  time: number,
  phase: number,
  amplitude = 5,
) {
  const clamped = Math.min(Math.max(level, 0), 1);
  const surface = (1 - clamped) * 100;
  const amp = amplitude * Math.min(1, clamped * 5, (1 - clamped) * 5);
  const points: string[] = [];

  // Overshoot the box sideways so the clip edge never slices a glyph.
  for (let x = -10; x <= 110; x += 10) {
    const y = surface + amp * Math.sin(time * 2.6 + x * 0.09 + phase);
    points.push(`${x}% ${Math.min(Math.max(y, -10), 110).toFixed(2)}%`);
  }
  points.push("110% 110%", "-10% 110%");

  return `polygon(${points.join(", ")})`;
}
