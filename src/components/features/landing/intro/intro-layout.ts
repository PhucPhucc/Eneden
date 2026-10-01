export interface LetterBox {
  left: number;
  width: number;
}

export interface LetterOffset {
  dx: number;
  dy: number;
}

/**
 * Offsets that move letters from their single-line positions into stacked,
 * centred rows. `rows[0]` sits above the line and `rows[1]` below it.
 */
export function computeSplitOffsets(
  boxes: readonly LetterBox[],
  rows: readonly (readonly number[])[],
  { gap, rowOffset }: { gap: number; rowOffset: number },
): LetterOffset[] {
  const offsets: LetterOffset[] = boxes.map(() => ({ dx: 0, dy: 0 }));
  if (boxes.length === 0) return offsets;

  const first = boxes[0];
  const last = boxes[boxes.length - 1];
  const centre = (first.left + last.left + last.width) / 2;

  rows.forEach((row, rowIndex) => {
    const rowWidth =
      row.reduce((sum, index) => sum + (boxes[index]?.width ?? 0), 0) +
      gap * Math.max(row.length - 1, 0);
    const dy = (rowIndex === 0 ? -1 : 1) * rowOffset;
    let cursor = centre - rowWidth / 2;

    for (const index of row) {
      const box = boxes[index];
      if (!box) continue;
      offsets[index] = { dx: cursor - box.left, dy };
      cursor += box.width + gap;
    }
  });

  return offsets;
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
