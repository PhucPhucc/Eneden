/**
 * Pure image logic for `scripts/sprite-sheet.ts`: turns an AI-made sheet of
 * poses into clean, separate sprites. Works on raw RGBA bytes so it can be
 * tested without an image library.
 */

export interface RgbaImage {
  width: number;
  height: number;
  /** RGBA, 4 bytes per pixel, row by row. */
  data: Uint8ClampedArray;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const minChannel = (data: Uint8ClampedArray, i: number) =>
  Math.min(data[i], data[i + 1], data[i + 2]);

/**
 * Makes a white sheet background transparent. Only white reachable from
 * the border is removed, so white inside an inked outline (a crane's neck
 * band, a shirt) stays. Pixels at the edge fade with how white they are,
 * and their white fringe is taken out of the colour.
 */
export function keyWhiteBackground(image: RgbaImage, threshold = 238): void {
  const { width, height, data } = image;
  const background = new Uint8Array(width * height);
  const stack: number[] = [];
  const visit = (p: number) => {
    if (background[p] || minChannel(data, p * 4) < threshold) return;
    background[p] = 1;
    stack.push(p);
  };
  for (let x = 0; x < width; x += 1) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  while (stack.length) {
    const p = stack.pop()!;
    const x = p % width;
    if (x > 0) visit(p - 1);
    if (x < width - 1) visit(p + 1);
    if (p >= width) visit(p - width);
    if (p < width * (height - 1)) visit(p + width);
  }
  keyEnclosedPaper(image, background, threshold);

  const soft = 48;
  for (let p = 0; p < width * height; p += 1) {
    const i = p * 4;
    if (background[p]) {
      data[i + 3] = 0;
      continue;
    }
    const x = p % width;
    const touches =
      (x > 0 && background[p - 1]) ||
      (x < width - 1 && background[p + 1]) ||
      (p >= width && background[p - width]) ||
      (p < width * (height - 1) && background[p + width]);
    if (!touches) continue;
    // Light edge pixels are part paper: fade them and remove the white.
    const lightness = minChannel(data, i);
    const alpha = Math.min(1, Math.max(0, (threshold - lightness) / soft));
    if (alpha <= 0) {
      data[i + 3] = 0;
      continue;
    }
    for (let c = 0; c < 3; c += 1) {
      data[i + c] = Math.round((data[i + c] - 255 * (1 - alpha)) / alpha);
    }
    data[i + 3] = Math.round(data[i + 3] * alpha);
  }
}

/** Untouched paper is this white in every channel. */
const PAPER = 244;

/**
 * White pockets the border fill cannot reach, such as the gap between a
 * crane's legs, are background too when they are bare paper. Painted white
 * (a neck band, a shirt) carries shading, so most of it is below `PAPER`.
 */
function keyEnclosedPaper(
  image: RgbaImage,
  background: Uint8Array,
  threshold: number,
  { minArea = 64, paperShare = 0.9 } = {},
): void {
  const { width, height, data } = image;
  const seen = new Uint8Array(width * height);
  for (let start = 0; start < width * height; start += 1) {
    if (
      background[start] ||
      seen[start] ||
      minChannel(data, start * 4) < threshold
    ) {
      continue;
    }
    const region: number[] = [];
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const p = stack.pop()!;
      region.push(p);
      const x = p % width;
      for (const n of [
        x > 0 ? p - 1 : -1,
        x < width - 1 ? p + 1 : -1,
        p >= width ? p - width : -1,
        p < width * (height - 1) ? p + width : -1,
      ]) {
        if (
          n >= 0 &&
          !seen[n] &&
          !background[n] &&
          minChannel(data, n * 4) >= threshold
        ) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (region.length < minArea) continue;
    const paper = region.filter((p) => minChannel(data, p * 4) >= PAPER);
    if (paper.length / region.length >= paperShare) {
      for (const p of region) background[p] = 1;
    }
  }
}

/** Drops the faint haze AI tools leave around figures. */
export function clearHaze(image: RgbaImage, below = 24): void {
  const { data } = image;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < below) data[i] = 0;
  }
}

export interface Component {
  /** Tight box around the component's own pixels. */
  box: Box;
  /** Opaque pixels in the component. */
  area: number;
  /** Coarse-cell label used to mask neighbours out of the crop. */
  label: number;
}

/**
 * Finds separate figures on a transparent sheet. Pixels are grouped on a
 * coarse grid and nearby groups within `gap` cells merge, so a strand of
 * hair or a ripple stays with its figure.
 */
export function findComponents(
  image: RgbaImage,
  { cell = 4, gap = 3 }: { cell?: number; gap?: number } = {},
): { components: Component[]; labels: Int32Array; cols: number } {
  const { width, height, data } = image;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const filled = new Uint32Array(cols * rows);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        filled[Math.floor(y / cell) * cols + Math.floor(x / cell)] += 1;
      }
    }
  }

  const labels = new Int32Array(cols * rows).fill(-1);
  const components: Component[] = [];
  for (let start = 0; start < filled.length; start += 1) {
    if (!filled[start] || labels[start] >= 0) continue;
    const label = components.length;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let area = 0;
    const stack = [start];
    labels[start] = label;
    while (stack.length) {
      const c = stack.pop()!;
      const cx = c % cols;
      const cy = Math.floor(c / cols);
      area += filled[c];
      minX = Math.min(minX, cx);
      maxX = Math.max(maxX, cx);
      minY = Math.min(minY, cy);
      maxY = Math.max(maxY, cy);
      for (let dy = -gap; dy <= gap; dy += 1) {
        for (let dx = -gap; dx <= gap; dx += 1) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const n = ny * cols + nx;
          if (filled[n] && labels[n] < 0) {
            labels[n] = label;
            stack.push(n);
          }
        }
      }
    }
    components.push({
      label,
      area,
      box: {
        x: minX * cell,
        y: minY * cell,
        width: Math.min(width, (maxX + 1) * cell) - minX * cell,
        height: Math.min(height, (maxY + 1) * cell) - minY * cell,
      },
    });
  }
  return { components, labels, cols };
}

/** Rows top to bottom (boxes overlapping by half their height share a row), then left to right. */
export function readingOrder<T extends { box: Box }>(items: readonly T[]): T[] {
  const sorted = [...items].sort((a, b) => a.box.y - b.box.y);
  const rows: T[][] = [];
  for (const item of sorted) {
    const row = rows.find((candidate) =>
      candidate.some((other) => {
        const top = Math.max(item.box.y, other.box.y);
        const bottom = Math.min(
          item.box.y + item.box.height,
          other.box.y + other.box.height,
        );
        return bottom - top >= Math.min(item.box.height, other.box.height) / 2;
      }),
    );
    if (row) row.push(item);
    else rows.push([item]);
  }
  return rows.flatMap((row) => row.sort((a, b) => a.box.x - b.box.x));
}

/**
 * Copies one component out of the sheet with `padding` transparent pixels
 * around it, masking out any neighbour that intrudes into its box.
 */
export function cropComponent(
  image: RgbaImage,
  component: Component,
  labels: Int32Array,
  cols: number,
  { cell = 4, padding = 8 }: { cell?: number; padding?: number } = {},
): RgbaImage {
  const { box } = component;
  const width = box.width + padding * 2;
  const height = box.height + padding * 2;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < box.height; y += 1) {
    for (let x = 0; x < box.width; x += 1) {
      const sx = box.x + x;
      const sy = box.y + y;
      const label =
        labels[Math.floor(sy / cell) * cols + Math.floor(sx / cell)];
      if (label !== component.label) continue;
      const from = (sy * image.width + sx) * 4;
      const to = ((y + padding) * width + x + padding) * 4;
      data.set(image.data.subarray(from, from + 4), to);
    }
  }
  return { width, height, data };
}

/**
 * Cuts a fixed box that keeps only the components centred inside it: a
 * figure's detached shadow or a tossed tuft of grass comes along, a
 * neighbour's wing reaching in does not. Areas past the sheet edge stay
 * transparent, so every frame of an animation gets the same size.
 */
export function cropBoxByComponents(
  image: RgbaImage,
  box: Box,
  found: { components: Component[]; labels: Int32Array; cols: number },
  { cell = 4 }: { cell?: number } = {},
): RgbaImage {
  const inside = new Set(
    found.components
      .filter(({ box: c }) => {
        const cx = c.x + c.width / 2;
        const cy = c.y + c.height / 2;
        return (
          cx >= box.x &&
          cx < box.x + box.width &&
          cy >= box.y &&
          cy < box.y + box.height
        );
      })
      .map(({ label }) => label),
  );
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  const left = Math.round(box.x);
  const top = Math.round(box.y);
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const sy = top + y;
    if (sy < 0 || sy >= image.height) continue;
    for (let x = 0; x < width; x += 1) {
      const sx = left + x;
      if (sx < 0 || sx >= image.width) continue;
      const label =
        found.labels[
          Math.floor(sy / cell) * found.cols + Math.floor(sx / cell)
        ];
      if (!inside.has(label)) continue;
      const from = (sy * image.width + sx) * 4;
      data.set(image.data.subarray(from, from + 4), (y * width + x) * 4);
    }
  }
  return { width, height, data };
}

/** Whether a sheet already carries real transparency. */
export function hasTransparency(image: RgbaImage): boolean {
  for (let i = 3; i < image.data.length; i += 4) {
    if (image.data[i] < 250) return true;
  }
  return false;
}

/** 0 at the image edge, 1 at `feather` pixels in, eased in between. */
function edgeWeight(position: number, size: number, feather: number) {
  const t = Math.min(1, Math.min(position, size - 1 - position) / feather);
  return t * t * (3 - 2 * t);
}

/**
 * Makes a ground texture tile seamlessly: near each edge it fades into a
 * copy of itself shifted by half the size, whose edges are interior pixels
 * that already continue across the wrap. Done one axis at a time, so the
 * shifted copy's own seam (down its middle) is never used.
 */
export function makeTileable(image: RgbaImage, featherRatio = 0.2): RgbaImage {
  const { width, height } = image;
  let data = image.data;
  for (const axis of ["x", "y"] as const) {
    const size = axis === "x" ? width : height;
    const feather = Math.max(1, size * featherRatio);
    const out = new Uint8ClampedArray(data.length);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const sx = axis === "x" ? (x + width / 2) % width : x;
        const sy = axis === "y" ? (y + height / 2) % height : y;
        const w = edgeWeight(axis === "x" ? x : y, size, feather);
        const i = (y * width + x) * 4;
        const j = (Math.floor(sy) * width + Math.floor(sx)) * 4;
        for (let c = 0; c < 4; c += 1) {
          out[i + c] = data[i + c] * w + data[j + c] * (1 - w);
        }
      }
    }
    data = out;
  }
  return { width, height, data };
}
