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
  } = {},
): boolean {
  if (!image?.complete || !image.naturalWidth) return false;
  const { flip = false, lift = 0, tilt = 0, alpha = 1, shadow } = options;
  const width = (image.naturalWidth / image.naturalHeight) * height;
  if (shadow !== 0) drawShadow(ctx, x, y, shadow ?? width * 0.8, 0.25 * alpha);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y - lift);
  ctx.rotate(tilt);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -width / 2, -height, width, height);
  ctx.restore();
  return true;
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
  const size = s * 0.85;
  ctx.drawImage(
    sheet,
    (index % 3) * cell,
    Math.floor(index / 3) * cell,
    cell,
    cell,
    x - size / 2,
    cy - size / 2,
    size,
    size,
  );
}
