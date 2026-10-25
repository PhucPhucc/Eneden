import {
  DEER_FACING_CELL,
  drawShadow,
  INK,
} from "@/components/features/ranger/ranger-sprites";
import type { Facing } from "@/types/ranger";

/**
 * Canvas art for the "Sổ Tay Của Ngoại" world, in the same hand-drawn style
 * as M1 (ranger-sprites.ts). `x, y` is always the point on the ground where
 * a thing stands and `s` is the tile size in device pixels.
 */

const PAPER = "#fffaf0";

/**
 * An image sprite standing on its bottom centre, `height` pixels tall.
 * Side views are drawn facing left; `flip` turns them right.
 */
export function drawFigure(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | undefined,
  x: number,
  y: number,
  height: number,
  options: {
    flip?: boolean;
    lift?: number;
    tilt?: number;
    alpha?: number;
    shadow?: number;
    /** 0 midday to 1 a low sun off the left edge: the shadow stretches right. */
    sun?: number;
  } = {},
): boolean {
  if (!image?.complete || !image.naturalWidth) return false;
  const {
    flip = false,
    lift = 0,
    tilt = 0,
    alpha = 1,
    shadow,
    sun = 0,
  } = options;
  const width = (image.naturalWidth / image.naturalHeight) * height;
  if (shadow !== 0) {
    const size = shadow ?? width * 0.8;
    if (sun > 0) drawLongShadow(ctx, x, y, size, sun, 0.25 * alpha);
    else drawShadow(ctx, x, y, size, 0.25 * alpha);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y - lift);
  ctx.rotate(tilt);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -width / 2, -height, width, height);
  ctx.restore();
  return true;
}

/** A ground shadow cast away from a low sun, longer as `sun` goes to 1. */
function drawLongShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  sun: number,
  alpha: number,
) {
  ctx.fillStyle = `rgba(30, 40, 20, ${alpha * (1 - 0.15 * sun)})`;
  ctx.beginPath();
  ctx.ellipse(
    x + width * 0.85 * sun,
    y + width * 0.05 * sun,
    (width / 2) * (1 + 1.7 * sun),
    (width / 5) * (1 - 0.15 * sun),
    0.08 * sun,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

/**
 * Ông ngoại's house: a wooden Mekong house with a palm-thatch roof that
 * covers its whole footprint. `x, y` is the middle of its front edge;
 * `width` and `depth` are in tiles.
 */
export function drawHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  width: number,
  depth: number,
) {
  const w = width * s;
  const left = x - w / 2;
  const wallTop = y - s * 1.45;
  // Shade along the front edge (a round shadow this wide covers the yard).
  ctx.fillStyle = "rgba(30, 40, 20, 0.22)";
  ctx.beginPath();
  ctx.roundRect(left - s * 0.2, y - s * 0.15, w + s * 0.4, s * 0.4, s * 0.2);
  ctx.fill();

  // Front wall of planks.
  ctx.fillStyle = "#9a6438";
  ctx.fillRect(left + s * 0.1, wallTop, w - s * 0.2, y - wallTop);
  ctx.strokeStyle = "rgba(70, 40, 18, 0.45)";
  ctx.lineWidth = Math.max(1, s * 0.03);
  for (let i = 1; i < width * 3; i += 1) {
    const px = left + s * 0.1 + (i * (w - s * 0.2)) / (width * 3);
    ctx.beginPath();
    ctx.moveTo(px, wallTop);
    ctx.lineTo(px, y);
    ctx.stroke();
  }
  // Double door and two shuttered windows.
  ctx.fillStyle = "#4e3016";
  ctx.fillRect(x - s * 0.55, y - s * 1.1, s * 1.1, s * 1.1);
  ctx.strokeStyle = "#7a4e26";
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.1);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = "#e9d9ab";
  for (const wx of [left + s * 0.7, left + w - s * 1.5]) {
    ctx.fillRect(wx, y - s * 1.12, s * 0.8, s * 0.5);
    ctx.fillStyle = "#5f8a4a";
    ctx.fillRect(wx - s * 0.18, y - s * 1.16, s * 0.18, s * 0.58);
    ctx.fillRect(wx + s * 0.8, y - s * 1.16, s * 0.18, s * 0.58);
    ctx.fillStyle = "#e9d9ab";
  }
  // Porch posts.
  ctx.fillStyle = "#6b4423";
  for (let i = 0; i <= width; i += 2) {
    ctx.fillRect(left + i * s - s * 0.06, y - s * 1.45, s * 0.12, s * 1.45);
  }

  // Thatch roof over the footprint, eaves past the walls.
  const eave = y - s * 1.3;
  const ridge = y - depth * s - s * 0.9;
  ctx.fillStyle = "#b98d4a";
  ctx.beginPath();
  ctx.moveTo(left - s * 0.45, eave);
  ctx.lineTo(left + s * 0.5, ridge);
  ctx.lineTo(left + w - s * 0.5, ridge);
  ctx.lineTo(left + w + s * 0.45, eave);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(110, 75, 30, 0.55)";
  ctx.lineWidth = Math.max(1, s * 0.035);
  for (let row = eave; row > ridge; row -= s * 0.32) {
    ctx.beginPath();
    for (let px = left - s * 0.5; px < left + w + s * 0.5; px += s * 0.22) {
      ctx.moveTo(px, row);
      ctx.lineTo(px - s * 0.05, row - s * 0.26);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.045);
  ctx.beginPath();
  ctx.moveTo(left - s * 0.45, eave);
  ctx.lineTo(left + s * 0.5, ridge);
  ctx.lineTo(left + w - s * 0.5, ridge);
  ctx.lineTo(left + w + s * 0.45, eave);
  ctx.closePath();
  ctx.stroke();
  // Little attic window under the ridge.
  ctx.fillStyle = "#4e3016";
  ctx.fillRect(left + s * 0.75, ridge + s * 0.45, s * 0.6, s * 0.42);
}

/** Cô Ba's field hut: a thatch roof on four posts. */
export function drawHut(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  width: number,
  depth: number,
) {
  const w = width * s;
  const left = x - w / 2;
  ctx.fillStyle = "rgba(30, 40, 20, 0.2)";
  ctx.fillRect(left, y - s * 0.12, w, s * 0.3);
  ctx.fillStyle = "#6b4423";
  for (const px of [left + s * 0.15, left + w - s * 0.27]) {
    ctx.fillRect(px, y - s * 1.5, s * 0.12, s * 1.5);
  }
  // Raised bamboo floor.
  ctx.fillStyle = "#c7a05f";
  ctx.fillRect(left + s * 0.1, y - s * 0.65, w - s * 0.2, s * 0.14);
  const eave = y - s * 1.4;
  const ridge = y - depth * s - s * 0.7;
  ctx.fillStyle = "#c9a35c";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.04);
  ctx.beginPath();
  ctx.moveTo(left - s * 0.35, eave);
  ctx.lineTo(x, ridge);
  ctx.lineTo(left + w + s * 0.35, eave);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** A bamboo ladder up to the attic window, leaning on the house. */
export function drawLadder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const top = y - s * 2.4;
  ctx.strokeStyle = "#a88a3e";
  ctx.lineWidth = Math.max(2, s * 0.08);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.28, y);
  ctx.lineTo(x + s * 0.05, top);
  ctx.moveTo(x + s * 0.18, y);
  ctx.lineTo(x + s * 0.45, top);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, s * 0.05);
  for (let i = 1; i < 7; i += 1) {
    const t = i / 7;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.28 + t * s * 0.33, y - t * s * 2.4);
    ctx.lineTo(x + s * 0.18 + t * s * 0.27, y - t * s * 2.4);
    ctx.stroke();
  }
}

/** Empty apple-snail shells on the dike: the clue of quest 1. */
export function drawShells(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const spots = [
    [-0.35, -0.05, 0.13],
    [0.05, 0.08, 0.16],
    [0.32, -0.1, 0.12],
    [-0.1, -0.22, 0.1],
    [0.25, 0.16, 0.1],
  ] as const;
  for (const [dx, dy, r] of spots) {
    const cx = x + dx * s;
    const cy = y + dy * s;
    ctx.fillStyle = "#e8cf8a";
    ctx.strokeStyle = "#7a5a2a";
    ctx.lineWidth = Math.max(1, s * 0.025);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * s, r * s * 0.8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spiral and the empty opening.
    ctx.beginPath();
    ctx.arc(
      cx - r * s * 0.15,
      cy - r * s * 0.1,
      r * s * 0.45,
      0,
      Math.PI * 1.5,
    );
    ctx.stroke();
    ctx.fillStyle = "#5a3e1c";
    ctx.beginPath();
    ctx.ellipse(
      cx + r * s * 0.45,
      cy + r * s * 0.25,
      r * s * 0.32,
      r * s * 0.22,
      0.5,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/**
 * Cô Ba until her art lands: a farmer in a conical hat with the pesticide
 * sprayer on her back, drawn in code.
 */
export function drawFarmer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  sway: number,
) {
  drawShadow(ctx, x, y, s * 0.8, 0.3);
  const top = y - s * 1.25;
  ctx.lineWidth = Math.max(1, s * 0.035);
  ctx.strokeStyle = INK;
  // Legs and rolled-up trousers.
  ctx.fillStyle = "#3d3a46";
  ctx.fillRect(x - s * 0.17, y - s * 0.5, s * 0.14, s * 0.42);
  ctx.fillRect(x + s * 0.03, y - s * 0.5, s * 0.14, s * 0.42);
  ctx.fillStyle = "#d9a77a";
  ctx.fillRect(x - s * 0.16, y - s * 0.1, s * 0.12, s * 0.1);
  ctx.fillRect(x + s * 0.04, y - s * 0.1, s * 0.12, s * 0.1);
  // Sprayer tank behind her.
  ctx.fillStyle = "#c94b3a";
  ctx.beginPath();
  ctx.roundRect(x + s * 0.12, top + s * 0.28, s * 0.26, s * 0.5, s * 0.08);
  ctx.fill();
  ctx.stroke();
  // Shirt.
  ctx.fillStyle = "#5b86b8";
  ctx.beginPath();
  ctx.roundRect(x - s * 0.24, top + s * 0.3, s * 0.48, s * 0.48, s * 0.1);
  ctx.fill();
  ctx.stroke();
  // Head.
  ctx.fillStyle = "#e3b48a";
  ctx.beginPath();
  ctx.arc(x, top + s * 0.18, s * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Conical hat.
  ctx.save();
  ctx.translate(x, top + s * 0.06);
  ctx.rotate(sway * 0.04);
  ctx.fillStyle = "#e6cf8f";
  ctx.beginPath();
  ctx.moveTo(-s * 0.4, 0);
  ctx.lineTo(0, -s * 0.34);
  ctx.lineTo(s * 0.4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Edi: the deer's head from the mascot sheet, floating in a soft ink glow.
 * Spirits do not touch the ground, so there is no shadow.
 */
export function drawEdi(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement | undefined,
  x: number,
  y: number,
  s: number,
  facing: Facing,
  time: number,
) {
  const float = Math.sin(time * 2.2) * s * 0.08;
  const cy = y - s * 0.95 + float;
  const glow = ctx.createRadialGradient(x, cy, 0, x, cy, s * 0.7);
  glow.addColorStop(0, "rgba(198, 232, 190, 0.55)");
  glow.addColorStop(1, "rgba(198, 232, 190, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - s * 0.7, cy - s * 0.7, s * 1.4, s * 1.4);
  // Ink motes drifting up.
  ctx.fillStyle = "rgba(58, 42, 26, 0.45)";
  for (let i = 0; i < 3; i += 1) {
    const phase = (time * 0.6 + i / 3) % 1;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath();
    ctx.arc(
      x + Math.sin(i * 2.1 + time) * s * 0.3,
      cy + s * 0.3 - phase * s * 0.9,
      s * 0.035,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!sheet?.complete || !sheet.naturalWidth) {
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(x, cy, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const cell = sheet.naturalWidth / 3;
  const index = DEER_FACING_CELL[facing];
  // A small inset keeps neighbouring cells from bleeding in at the edges.
  const inset = cell * 0.03;
  const size = s * 0.85 * (1 - 0.06);
  ctx.drawImage(
    sheet,
    (index % 3) * cell + inset,
    Math.floor(index / 3) * cell + inset,
    cell - inset * 2,
    cell - inset * 2,
    x - size / 2,
    cy - size / 2,
    size,
    size,
  );
}

/** The square hole in the attic floor with the ladder's top rungs. */
export function drawHatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const w = s * 0.95;
  const top = y - s * 0.55;
  ctx.fillStyle = "#1c120a";
  ctx.fillRect(x - w / 2, top, w, s * 0.8);
  ctx.strokeStyle = "#6b4423";
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.strokeRect(x - w / 2, top, w, s * 0.8);
  ctx.strokeStyle = "#a88a3e";
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.22, top + s * 0.8);
  ctx.lineTo(x - s * 0.22, top - s * 0.35);
  ctx.moveTo(x + s * 0.22, top + s * 0.8);
  ctx.lineTo(x + s * 0.22, top - s * 0.35);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, s * 0.05);
  for (let i = 0; i < 3; i += 1) {
    const ry = top - s * 0.2 + i * s * 0.3;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.22, ry);
    ctx.lineTo(x + s * 0.22, ry);
    ctx.stroke();
  }
}

/** A small window in the back wall, with light falling on the floor. */
export function drawAtticWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
) {
  const top = y - s * 1.05;
  // Light shaft down to the floor.
  ctx.fillStyle = "rgba(255, 236, 170, 0.16)";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.4, top + s * 0.5);
  ctx.lineTo(x + s * 0.4, top + s * 0.5);
  ctx.lineTo(x + s * 1.3, y + s * 2.6);
  ctx.lineTo(x - s * 0.1, y + s * 2.6);
  ctx.closePath();
  ctx.fill();
  // Dust motes drifting in the light.
  ctx.fillStyle = "rgba(255, 245, 210, 0.7)";
  for (let i = 0; i < 6; i += 1) {
    const phase = (time * 0.08 + i / 6) % 1;
    ctx.fillRect(
      x + (hashLike(i) - 0.2) * s * 1.1 + phase * s * 0.6,
      top + s * 0.6 + phase * s * 2.6,
      s * 0.03,
      s * 0.03,
    );
  }
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(x - s * 0.4, top, s * 0.8, s * 0.55);
  ctx.strokeStyle = "#3a2614";
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.strokeRect(x - s * 0.4, top, s * 0.8, s * 0.55);
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, top + s * 0.55);
  ctx.moveTo(x - s * 0.4, top + s * 0.27);
  ctx.lineTo(x + s * 0.4, top + s * 0.27);
  ctx.stroke();
}

const hashLike = (i: number) => (Math.sin(i * 91.7) + 1) / 2;

/** ông's old shelf: the green ranger cap and binoculars, under dust. */
export function drawShelf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const w = s * 1.4;
  const h = s * 1.7;
  const left = x - w / 2;
  ctx.fillStyle = "rgba(20, 12, 6, 0.3)";
  ctx.fillRect(left, y - s * 0.1, w, s * 0.2);
  ctx.fillStyle = "#6b4423";
  ctx.fillRect(left, y - h, s * 0.1, h);
  ctx.fillRect(left + w - s * 0.1, y - h, s * 0.1, h);
  for (const shelfY of [y - s * 0.1, y - s * 0.75, y - s * 1.4]) {
    ctx.fillRect(left, shelfY, w, s * 0.08);
  }
  // Cap.
  ctx.fillStyle = "#5c7a3a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.ellipse(x - s * 0.25, y - s * 1.47, s * 0.25, s * 0.17, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(x - s * 0.25, y - s * 1.5, s * 0.42, s * 0.06);
  // Binoculars.
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(x + s * 0.12, y - s * 1.05, s * 0.14, s * 0.28);
  ctx.fillRect(x + s * 0.3, y - s * 1.05, s * 0.14, s * 0.28);
  // Old papers on the bottom shelf.
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(left + s * 0.2, y - s * 0.32, s * 0.6, s * 0.22);
  ctx.fillStyle = "rgba(240, 230, 210, 0.3)";
  ctx.fillRect(left, y - h, w, s * 0.05);
}

/** Two stacked wooden crates of old newspapers and fishing net. */
export function drawCrates(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const box = (bx: number, by: number, size: number) => {
    ctx.fillStyle = "#a07444";
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.fillRect(bx - size / 2, by - size, size, size);
    ctx.strokeRect(bx - size / 2, by - size, size, size);
    ctx.strokeStyle = "rgba(70, 40, 18, 0.6)";
    for (let i = 1; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(bx - size / 2, by - (size * i) / 3);
      ctx.lineTo(bx + size / 2, by - (size * i) / 3);
      ctx.stroke();
    }
  };
  ctx.fillStyle = "rgba(20, 12, 6, 0.3)";
  ctx.fillRect(x - s * 0.8, y - s * 0.1, s * 1.6, s * 0.2);
  box(x - s * 0.3, y, s * 0.9);
  box(x + s * 0.45, y, s * 0.7);
  box(x - s * 0.15, y - s * 0.9, s * 0.65);
}

/** The wooden chest the notebook sits in; open once it has been found. */
export function drawChest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  open: boolean,
) {
  const w = s * 1.05;
  const h = s * 0.55;
  const left = x - w / 2;
  ctx.fillStyle = "rgba(20, 12, 6, 0.3)";
  ctx.fillRect(left - s * 0.05, y - s * 0.08, w + s * 0.1, s * 0.18);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.035);
  if (open) {
    // Lid tipped back against the wall side, dark inside.
    ctx.fillStyle = "#7a4e26";
    ctx.fillRect(left, y - h - s * 0.45, w, s * 0.45);
    ctx.strokeRect(left, y - h - s * 0.45, w, s * 0.45);
    ctx.fillStyle = "#2a1a0c";
    ctx.fillRect(left + s * 0.06, y - h - s * 0.02, w - s * 0.12, s * 0.12);
  }
  ctx.fillStyle = "#8a5a2e";
  ctx.fillRect(left, y - h, w, h);
  ctx.strokeRect(left, y - h, w, h);
  if (!open) {
    ctx.fillStyle = "#9a6638";
    ctx.beginPath();
    ctx.roundRect(left - s * 0.03, y - h - s * 0.22, w + s * 0.06, s * 0.26, [
      s * 0.12,
      s * 0.12,
      0,
      0,
    ]);
    ctx.fill();
    ctx.stroke();
  }
  // Iron bands and the latch.
  ctx.fillStyle = "#4a4038";
  ctx.fillRect(left + s * 0.15, y - h, s * 0.07, h);
  ctx.fillRect(left + w - s * 0.22, y - h, s * 0.07, h);
  ctx.fillStyle = "#c9a54a";
  ctx.fillRect(x - s * 0.06, y - h - s * 0.04, s * 0.12, s * 0.14);
}

/** Indoors: the room is dim except near the window and around Út. */
export function drawIndoorLight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lights: readonly { x: number; y: number; radius: number }[],
  cache: { light?: HTMLCanvasElement },
) {
  const light = (cache.light ??= document.createElement("canvas"));
  if (light.width !== width || light.height !== height) {
    light.width = width;
    light.height = height;
  }
  const lctx = light.getContext("2d");
  if (!lctx) return;
  lctx.globalCompositeOperation = "source-over";
  lctx.clearRect(0, 0, width, height);
  lctx.fillStyle = "rgba(24, 14, 6, 0.5)";
  lctx.fillRect(0, 0, width, height);
  lctx.globalCompositeOperation = "destination-out";
  for (const { x, y, radius } of lights) {
    const gradient = lctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.85)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    lctx.fillStyle = gradient;
    lctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.drawImage(light, 0, 0);
}

/**
 * One dot of the guide trail on the ground. `wave` (0–1) is the ripple
 * running along the trail; `fade` (0–1) dims its two ends.
 */
export function drawGuideDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  wave: number,
  fade: number,
) {
  const r = s * 0.075 * (1 + 0.35 * wave);
  ctx.fillStyle = `rgba(255, 246, 220, ${(0.55 + 0.4 * wave) * fade})`;
  ctx.strokeStyle = `rgba(58, 42, 26, ${0.6 * fade})`;
  ctx.lineWidth = Math.max(1, s * 0.022);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * A paper badge at the screen's edge pointing (`angle`) to a goal out of
 * view; `pulse` (0–1) nudges it outwards.
 */
export function drawGuideArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  s: number,
  pulse: number,
) {
  const r = s * 0.44;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(pulse * s * 0.08, 0);
  ctx.fillStyle = "rgba(30, 20, 10, 0.25)";
  ctx.beginPath();
  ctx.arc(s * 0.03, s * 0.05, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.5, s * 0.045);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(r * 0.55, 0);
  ctx.lineTo(-r * 0.35, -r * 0.42);
  ctx.lineTo(-r * 0.15, 0);
  ctx.lineTo(-r * 0.35, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Late-afternoon light, `amount` 0 (day) to 1: a low sun off the left edge
 * warms that side while the far side sinks into a cool, dusky shade.
 */
export function drawAfternoonLight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number,
) {
  if (amount <= 0) return;
  const reach = Math.max(width, height);
  ctx.save();
  ctx.globalAlpha = amount;
  // Multiply keeps the contrast: highlights barely move and the shade side
  // darkens towards violet, instead of everything washing out in orange.
  ctx.globalCompositeOperation = "multiply";
  const grade = ctx.createLinearGradient(0, 0, width, height * 0.6);
  grade.addColorStop(0, "#fff4e2");
  grade.addColorStop(0.55, "#efe0d2");
  grade.addColorStop(1, "#9c94c2");
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, width, height);
  // The sun's glow on the near side.
  ctx.globalCompositeOperation = "screen";
  const sunX = -reach * 0.05;
  const sunY = height * 0.1;
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, reach);
  glow.addColorStop(0, "rgba(255, 196, 120, 0.6)");
  glow.addColorStop(0.4, "rgba(255, 170, 100, 0.2)");
  glow.addColorStop(1, "rgba(255, 160, 100, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  // Slanting shafts of sun from the same side.
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(0.5);
  for (const [offset, span] of [
    [0.12, 0.05],
    [0.3, 0.09],
    [0.52, 0.04],
  ]) {
    const ray = ctx.createLinearGradient(0, 0, reach * 1.3, 0);
    ray.addColorStop(0, "rgba(255, 214, 150, 0.2)");
    ray.addColorStop(1, "rgba(255, 214, 150, 0)");
    ctx.fillStyle = ray;
    ctx.fillRect(0, reach * offset, reach * 1.3, reach * span);
  }
  ctx.restore();
  // The edges dim as the day goes.
  ctx.globalCompositeOperation = "source-over";
  const edge = ctx.createRadialGradient(
    width / 2,
    height / 2,
    reach * 0.35,
    width / 2,
    height / 2,
    reach * 0.75,
  );
  edge.addColorStop(0, "rgba(40, 22, 44, 0)");
  edge.addColorStop(1, "rgba(40, 22, 44, 0.3)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

const PLANT_FLOWER = { sung: "#9b6fd1", sen: "#f08fb0" } as const;

/** One floating leaf: a round pad with its notch. */
function drawPad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  turn: number,
) {
  ctx.fillStyle = "#4f9a46";
  ctx.strokeStyle = "#2f6a2c";
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.55, 0, turn + 0.25, turn + Math.PI * 2 - 0.25);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/**
 * Water lily or lotus leaves on the pond, with a flower: súng opens flat
 * on the water, sen holds a bud up on its stalk.
 */
export function drawLilyPads(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  plant: "sung" | "sen",
  time: number,
) {
  const bob = Math.sin(time * 1.4 + x) * s * 0.015;
  drawPad(ctx, x - s * 0.35, y + bob, s * 0.3, 0.4);
  drawPad(ctx, x + s * 0.3, y - s * 0.12 - bob, s * 0.26, 2.1);
  drawPad(ctx, x + s * 0.05, y + s * 0.28 + bob, s * 0.22, 4);
  ctx.fillStyle = PLANT_FLOWER[plant];
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.025);
  if (plant === "sung") {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        x + Math.cos(a) * s * 0.08,
        y - s * 0.02 + Math.sin(a) * s * 0.05,
        s * 0.08,
        s * 0.04,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = "#f2d14a";
    ctx.beginPath();
    ctx.arc(x, y - s * 0.02, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#3f7a34";
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.05, y);
    ctx.lineTo(x + s * 0.08, y - s * 0.55);
    ctx.stroke();
    ctx.fillStyle = PLANT_FLOWER.sen;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, s * 0.025);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.08, y - s * 0.82);
    ctx.quadraticCurveTo(x + s * 0.24, y - s * 0.6, x + s * 0.08, y - s * 0.52);
    ctx.quadraticCurveTo(x - s * 0.08, y - s * 0.6, x + s * 0.08, y - s * 0.82);
    ctx.fill();
    ctx.stroke();
  }
}

/** A bamboo stake with a paper tag: an empty plot waiting for a seedling. */
export function drawPlotStake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  plant: "sung" | "sen",
) {
  ctx.fillStyle = "rgba(90, 60, 30, 0.35)";
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.3, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b99a4e";
  ctx.fillRect(x - s * 0.03, y - s * 0.6, s * 0.06, s * 0.6);
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.fillRect(x + s * 0.03, y - s * 0.58, s * 0.22, s * 0.16);
  ctx.strokeRect(x + s * 0.03, y - s * 0.58, s * 0.22, s * 0.16);
  ctx.fillStyle = PLANT_FLOWER[plant];
  ctx.beginPath();
  ctx.arc(x + s * 0.14, y - s * 0.5, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
}

/** A clump of water lily or lotus at the canal's edge, to pull a seedling from. */
export function drawSeedlingClump(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  plant: "sung" | "sen",
  time: number,
) {
  // Leaves out on the water just past the bank.
  drawLilyPads(ctx, x, y + s * 0.45, s * 0.9, plant, time);
  // Young leaves standing up out of the mud.
  ctx.strokeStyle = "#3f7a34";
  ctx.lineWidth = Math.max(1, s * 0.035);
  for (const dx of [-0.25, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y);
    ctx.lineTo(x + dx * s * 1.2, y - s * 0.35);
    ctx.stroke();
    drawPad(ctx, x + dx * s * 1.2, y - s * 0.38, s * 0.13, 1);
  }
}

/** Murky water over the pond until its plots are planted. */
export function drawMurk(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  s: number,
  murk: number,
  noise: number,
) {
  if (murk <= 0) return;
  ctx.fillStyle = `rgba(122, 104, 58, ${0.65 * murk})`;
  ctx.fillRect(px, py, s + 1, s + 1);
  ctx.fillStyle = `rgba(84, 92, 40, ${0.6 * murk})`;
  ctx.beginPath();
  ctx.ellipse(
    px + s * (0.25 + noise * 0.5),
    py + s * (0.3 + noise * 0.3),
    s * 0.14,
    s * 0.07,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

/**
 * A fine nylon bird net strung between two bamboo poles, 2 tiles wide.
 * Faint by design: `alpha` fades it in as Út comes near. `caught` is drawn
 * tangled in the mesh (the swamphen), mesh over it.
 */
export function drawNet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  alpha: number,
  caught?: HTMLImageElement,
  time = 0,
) {
  if (alpha <= 0) return;
  const half = s;
  const top = y - s * 1.35;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (caught?.complete && caught.naturalWidth) {
    const height = s * 0.62;
    const width = (caught.naturalWidth / caught.naturalHeight) * height;
    ctx.save();
    ctx.translate(x + s * 0.1, y - s * 0.3);
    ctx.rotate(-0.35 + Math.sin(time * 6) * 0.05);
    ctx.drawImage(caught, -width / 2, -height, width, height);
    ctx.restore();
  }
  // Poles.
  ctx.strokeStyle = "#8a6a32";
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  ctx.lineCap = "round";
  for (const dx of [-half, half]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.lineTo(x + dx, top - s * 0.1);
    ctx.stroke();
  }
  // Mesh: a sagging diamond grid that catches the light.
  ctx.strokeStyle = "rgba(235, 240, 245, 0.75)";
  ctx.lineWidth = Math.max(0.6, s * 0.012);
  const cells = 9;
  const sag = (u: number) => Math.sin(u * Math.PI) * s * 0.12;
  for (let i = -cells; i <= cells; i += 1) {
    ctx.beginPath();
    for (let step = 0; step <= cells; step += 1) {
      const v = step / cells;
      const u = Math.min(1, Math.max(0, (i + step) / cells));
      const px = x - half + u * half * 2;
      const py = top + v * (y - s * 0.15 - top) + sag(u);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let step = 0; step <= cells; step += 1) {
      const v = step / cells;
      const u = Math.min(1, Math.max(0, (i - step + cells) / cells));
      const px = x - half + u * half * 2;
      const py = top + v * (y - s * 0.15 - top) + sag(u);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // Top and bottom cords.
  ctx.strokeStyle = "rgba(245, 245, 240, 0.9)";
  ctx.lineWidth = Math.max(1, s * 0.02);
  for (const py of [top, y - s * 0.15]) {
    ctx.beginPath();
    ctx.moveTo(x - half, py);
    ctx.quadraticCurveTo(x, py + s * 0.12, x + half, py);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A sampan tied at the bank, bow to the right, with a roll of net, a
 * bamboo basket and a school exercise book on the thwart.
 */
export function drawSampan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
) {
  const bob = Math.sin(time * 1.4) * s * 0.03;
  const w = s * 1.5;
  // `y` is the bank; the hull floats on the water just below it.
  const base = y + s * 1.05 + bob;
  ctx.save();
  // Ripples.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.beginPath();
  ctx.ellipse(x, base + s * 0.08, w * 1.05, s * 0.16, 0, 0, Math.PI);
  ctx.stroke();
  // Hull.
  ctx.fillStyle = "#7a5230";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.035);
  ctx.beginPath();
  ctx.moveTo(x - w, base - s * 0.42);
  ctx.quadraticCurveTo(x - w * 0.6, base + s * 0.05, x, base + s * 0.05);
  ctx.quadraticCurveTo(
    x + w * 0.65,
    base + s * 0.05,
    x + w * 1.08,
    base - s * 0.5,
  );
  ctx.lineTo(x + w * 0.85, base - s * 0.34);
  ctx.lineTo(x - w * 0.82, base - s * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inside of the hull.
  ctx.fillStyle = "#4e321c";
  ctx.beginPath();
  ctx.ellipse(x, base - s * 0.33, w * 0.82, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Roll of net, basket and the exercise book.
  ctx.fillStyle = "rgba(225, 228, 232, 0.9)";
  ctx.beginPath();
  ctx.ellipse(
    x - w * 0.4,
    base - s * 0.42,
    s * 0.3,
    s * 0.14,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.strokeStyle = "rgba(120, 120, 120, 0.6)";
  ctx.lineWidth = Math.max(0.6, s * 0.012);
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.4 + i * s * 0.1, base - s * 0.54);
    ctx.lineTo(x - w * 0.4 + i * s * 0.1 + s * 0.08, base - s * 0.3);
    ctx.stroke();
  }
  ctx.fillStyle = "#c9a35c";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.beginPath();
  ctx.roundRect(x + w * 0.15, base - s * 0.62, s * 0.3, s * 0.26, s * 0.06);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.fillRect(x - w * 0.05, base - s * 0.45, s * 0.2, s * 0.12);
  ctx.strokeRect(x - w * 0.05, base - s * 0.45, s * 0.2, s * 0.12);
  // Mooring rope to the bank.
  ctx.strokeStyle = "#b99a4e";
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.95, base - s * 0.42);
  ctx.quadraticCurveTo(x - w * 1.1, y - s * 0.1, x - w * 0.9, y - s * 0.55);
  ctx.stroke();
  ctx.restore();
}

/**
 * The nesting trees' limit ring: a dashed ink ellipse on the ground with
 * small flags, `radius` tiles around the trees.
 */
export function drawNestRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  s: number,
  time: number,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(184, 67, 47, 0.75)";
  ctx.lineWidth = Math.max(1.5, s * 0.05);
  ctx.setLineDash([s * 0.28, s * 0.2]);
  ctx.lineDashOffset = -time * s * 0.3;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * s, radius * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.2;
    const fx = x + Math.cos(angle) * radius * s;
    const fy = y + Math.sin(angle) * radius * s;
    ctx.strokeStyle = "#8a6a32";
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - s * 0.45);
    ctx.stroke();
    ctx.fillStyle = "#c4362e";
    ctx.beginPath();
    ctx.moveTo(fx, fy - s * 0.45);
    ctx.lineTo(fx + s * 0.22, fy - s * 0.37);
    ctx.lineTo(fx, fy - s * 0.29);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A wooden electricity pole with a crossarm; `top` is where wires hang. */
export function drawPowerPole(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  drawShadow(ctx, x, y, s * 0.35, 0.25);
  const top = y - s * 3.1;
  ctx.fillStyle = "#6e5233";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.rect(x - s * 0.07, top, s * 0.14, y - top);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(x - s * 0.55, top + s * 0.18, s * 1.1, s * 0.1);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e8e2d2";
  for (const dx of [-0.45, 0.45]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, top + s * 0.14, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The two wires from one pole to the next, sagging. */
export function drawPowerWires(
  ctx: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  s: number,
) {
  ctx.strokeStyle = "rgba(40, 32, 24, 0.75)";
  ctx.lineWidth = Math.max(1, s * 0.022);
  for (const dx of [-0.45, 0.45]) {
    const ax = from.x + dx * s;
    const bx = to.x + dx * s;
    const ay = from.y - s * 2.96;
    const by = to.y - s * 2.96;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + s * 0.45, bx, by);
    ctx.stroke();
  }
}

/** A release-site stake with a strip of red cloth fluttering. */
export function drawReleaseStake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
) {
  drawShadow(ctx, x, y, s * 0.3, 0.25);
  ctx.strokeStyle = "#8a6a32";
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - s * 1.1);
  ctx.stroke();
  const wave = Math.sin(time * 4 + x) * s * 0.05;
  ctx.fillStyle = "#c4362e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.02);
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.08);
  ctx.quadraticCurveTo(
    x + s * 0.2,
    y - s * 1.0 + wave,
    x + s * 0.42,
    y - s * 0.98,
  );
  ctx.lineTo(x + s * 0.4, y - s * 0.84 + wave);
  ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.86, x, y - s * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** A low bamboo pen around the injured crane: `back` behind it, else in front. */
export function drawPenFence(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  back: boolean,
) {
  const w = s * 0.95;
  const rail = back ? y - s * 0.55 : y + s * 0.25;
  const height = s * 0.75;
  ctx.strokeStyle = "#9a7a3c";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.5, s * 0.05);
  for (let i = 0; i <= 6; i += 1) {
    const px = x - w + (i / 6) * w * 2;
    ctx.beginPath();
    ctx.moveTo(px, rail);
    ctx.lineTo(px, rail - height);
    ctx.stroke();
  }
  ctx.lineWidth = Math.max(1, s * 0.035);
  for (const dy of [0.25, 0.65]) {
    ctx.beginPath();
    ctx.moveTo(x - w, rail - height * dy);
    ctx.lineTo(x + w, rail - height * dy);
    ctx.stroke();
  }
}

/**
 * A crane's call drawn as ink waves rising from its bill: arcs that grow
 * and fade (docs: "tiếng gọi vẽ thành sóng mực trên trời").
 */
export function drawCallWaves(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
  facing: 1 | -1 = 1,
) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i += 1) {
    const phase = (time * 0.7 + i / 3) % 1;
    const radius = s * (0.3 + phase * 1.4);
    ctx.strokeStyle = `rgba(58, 42, 26, ${0.55 * (1 - phase)})`;
    ctx.lineWidth = Math.max(1, s * 0.05 * (1 - phase * 0.6));
    ctx.beginPath();
    const mid = facing === 1 ? -Math.PI / 4 : (-Math.PI * 3) / 4;
    ctx.arc(x, y, radius, mid - 0.6, mid + 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * What lies in chú Tư's sampan, over the boat sprite: a roll of new nylon
 * net, a bamboo basket and a school exercise book (the clue).
 */
export function drawSampanCargo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  ctx.save();
  ctx.fillStyle = "rgba(232, 234, 236, 0.92)";
  ctx.strokeStyle = "rgba(120, 120, 120, 0.7)";
  ctx.lineWidth = Math.max(0.6, s * 0.015);
  ctx.beginPath();
  ctx.ellipse(x - s * 0.45, y, s * 0.28, s * 0.12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.45 + i * s * 0.09, y - s * 0.1);
    ctx.lineTo(x - s * 0.4 + i * s * 0.09, y + s * 0.1);
    ctx.stroke();
  }
  ctx.fillStyle = "#c9a35c";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.02);
  ctx.beginPath();
  ctx.roundRect(x + s * 0.05, y - s * 0.2, s * 0.24, s * 0.2, s * 0.05);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.save();
  ctx.translate(x + s * 0.48, y - s * 0.02);
  ctx.rotate(-0.25);
  ctx.fillRect(-s * 0.1, -s * 0.06, s * 0.2, s * 0.12);
  ctx.strokeRect(-s * 0.1, -s * 0.06, s * 0.2, s * 0.12);
  ctx.restore();
  ctx.restore();
}
