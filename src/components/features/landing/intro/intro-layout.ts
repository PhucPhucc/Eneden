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

/**
 * Bob and tilt for a letter floating on water at `time` seconds. Letters
 * ride one travelling swell, so neighbours lag slightly behind each other.
 * `strength` (0–1) fades the motion out so the word can settle.
 */
export function floatPose(
  time: number,
  index: number,
  strength: number,
  amplitude = 8,
) {
  const phase = time * 1.7 - index * 0.65;

  return {
    y: strength * amplitude * Math.sin(phase),
    rotate: strength * 3 * Math.cos(phase),
  };
}
