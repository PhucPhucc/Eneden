import { hashNoise } from "@/lib/seeded-random";
import type { Facing, TileKind, TrapKind } from "@/types/ranger";

/**
 * Hand-drawn canvas art for "Kiểm Lâm Mê Kông". Everything is drawn from
 * code at the current tile size `s` (device pixels); `x, y` is always the
 * point on the ground where a thing stands.
 */

export const INK = "#3a2a1a";
const PAPER = "#fffaf0";

const GROUND: Record<TileKind, string[]> = {
  grass: ["#9cc46a", "#99c167", "#9fc66d"],
  sedge: ["#80ad50", "#7daa4d", "#83b053"],
  tree: ["#6f9a48", "#6d9846", "#729c4a"],
  path: ["#cfa96d", "#cca66a", "#d2ac70"],
  bridge: ["#4f9fb8", "#4f9fb8", "#4f9fb8"],
  water: ["#4f9fb8", "#4b9ab3", "#549fba"],
  station: ["#cfa96d", "#cca66a", "#d2ac70"],
  meadow: ["#a3cc72", "#a0c96f", "#a6cf75"],
  floor: ["#b98b57", "#b48653", "#bd8f5b"],
  wall: ["#4a3220", "#47301f", "#4d3522"],
};

const isWaterLike = (kind: TileKind) => kind === "water" || kind === "bridge";

/**
 * One ground tile at (px, py). `above` is the tile to the north: water
 * under land gets an earth bank, which is what gives the map its depth.
 * `below` lets a wall above a floor show its plank face.
 */
export function drawGroundTile(
  ctx: CanvasRenderingContext2D,
  kind: TileKind,
  above: TileKind,
  tx: number,
  ty: number,
  px: number,
  py: number,
  s: number,
  below?: TileKind,
) {
  const noise = hashNoise(tx * 3.1, ty * 7.7);
  const palette = GROUND[kind];
  ctx.fillStyle = palette[Math.floor(noise * palette.length)];
  ctx.fillRect(px, py, s + 1, s + 1);

  if (kind === "wall") {
    if (below === "floor") drawWallFace(ctx, tx, px, py, s);
    return;
  }
  if (kind === "floor") {
    drawPlanks(ctx, tx, ty, px, py, s, above === "wall");
    return;
  }

  if (isWaterLike(kind)) {
    if (!isWaterLike(above)) {
      ctx.fillStyle = "#7a5a36";
      ctx.fillRect(px, py, s + 1, s * 0.22);
      ctx.fillStyle = "#5e4428";
      ctx.fillRect(px, py + s * 0.22, s + 1, s * 0.05);
    }
    if (kind === "bridge") {
      ctx.fillStyle = "#a0703f";
      for (let i = 0; i < 4; i += 1) {
        ctx.fillRect(px + 1, py + s * (0.06 + i * 0.24), s - 1, s * 0.19);
      }
      ctx.fillStyle = "#6b4423";
      ctx.fillRect(px, py, s * 0.08, s + 1);
      ctx.fillRect(px + s * 0.92, py, s * 0.08, s + 1);
    }
    return;
  }

  // Speckles so the meadow does not read as flat colour.
  for (let i = 0; i < 4; i += 1) {
    const a = hashNoise(tx * 13 + i, ty * 5 - i);
    const b = hashNoise(tx * 7 - i, ty * 11 + i);
    ctx.fillStyle =
      kind === "path" || kind === "station"
        ? "rgba(120, 86, 46, 0.35)"
        : "rgba(52, 92, 30, 0.22)";
    ctx.fillRect(px + a * s * 0.9, py + b * s * 0.9, s * 0.07, s * 0.05);
  }

  if (kind === "meadow") {
    const colors = ["#f29ab0", "#ffffff", "#f5d061"];
    for (let i = 0; i < 3; i += 1) {
      const a = hashNoise(tx * 17 + i * 3, ty * 19);
      const b = hashNoise(tx * 23, ty * 29 + i * 5);
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(px + a * s, py + b * s, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Floor boards running across, seams staggered row by row. */
function drawPlanks(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  px: number,
  py: number,
  s: number,
  underWall: boolean,
) {
  ctx.fillStyle = "rgba(90, 58, 28, 0.45)";
  for (let i = 1; i < 3; i += 1) {
    ctx.fillRect(px, py + (i * s) / 3, s + 1, Math.max(1, s * 0.025));
  }
  for (let i = 0; i < 3; i += 1) {
    const seam = hashNoise(tx * 5 + i, ty * 3) * s;
    ctx.fillRect(px + seam, py + (i * s) / 3, Math.max(1, s * 0.025), s / 3);
  }
  // Dust, and the wall's shadow along the back of the room.
  ctx.fillStyle = "rgba(240, 225, 190, 0.25)";
  for (let i = 0; i < 3; i += 1) {
    const a = hashNoise(tx * 11 + i, ty * 7);
    const b = hashNoise(tx * 3, ty * 13 + i);
    ctx.fillRect(px + a * s * 0.9, py + b * s * 0.9, s * 0.05, s * 0.04);
  }
  if (underWall) {
    ctx.fillStyle = "rgba(30, 18, 8, 0.35)";
    ctx.fillRect(px, py, s + 1, s * 0.22);
  }
}

/** Upright planks: the face of a wall seen from inside the room. */
function drawWallFace(
  ctx: CanvasRenderingContext2D,
  tx: number,
  px: number,
  py: number,
  s: number,
) {
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(px, py + s * 0.12, s + 1, s * 0.88);
  ctx.fillStyle = "rgba(50, 30, 12, 0.5)";
  for (let i = 0; i < 3; i += 1) {
    const x = px + ((i + hashNoise(tx, i) * 0.3) * s) / 3;
    ctx.fillRect(x, py + s * 0.12, Math.max(1, s * 0.03), s * 0.88);
  }
  ctx.fillStyle = "#3a2614";
  ctx.fillRect(px, py + s * 0.08, s + 1, s * 0.06);
}

/** Ripples on visible water; skipped when motion is reduced. */
export function drawWaterGlint(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  px: number,
  py: number,
  s: number,
  time: number,
) {
  const phase = hashNoise(tx, ty) * Math.PI * 2;
  const wave = (Math.sin(time * 1.6 + phase) + 1) / 2;
  ctx.strokeStyle = `rgba(220, 244, 250, ${0.25 + wave * 0.35})`;
  ctx.lineWidth = Math.max(1, s * 0.035);
  ctx.beginPath();
  const y = py + s * (0.45 + hashNoise(ty, tx) * 0.35);
  const x = px + s * (0.15 + wave * 0.2);
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + s * 0.15, y - s * 0.06, x + s * 0.3, y);
  ctx.stroke();
}

export function drawShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  alpha = 0.22,
) {
  ctx.fillStyle = `rgba(30, 40, 20, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, width / 2, width / 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Front blades of tall sedge, drawn over the feet of whoever stands in it. */
export function drawSedgeBlades(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  px: number,
  bottom: number,
  s: number,
  sway: number,
) {
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1, s * 0.045);
  for (let i = 0; i < 6; i += 1) {
    const n = hashNoise(tx * 31 + i, ty * 17 - i);
    const x = px + s * (0.08 + i * 0.16);
    const height = s * (0.32 + n * 0.25);
    ctx.strokeStyle = i % 2 ? "#5f8f3a" : "#6e9e43";
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.quadraticCurveTo(
      x + sway * s * 0.05,
      bottom - height * 0.6,
      x + (n - 0.5) * s * 0.2 + sway * s * 0.08,
      bottom - height,
    );
    ctx.stroke();
  }
}

/**
 * Cajuput (tràm): a slim pale trunk with peeling bark and a soft drooping
 * crown. `seed` varies height and lean between trees.
 */
export function drawCajuput(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  seed: number,
  alpha: number,
) {
  const height = s * (1.7 + seed * 0.6);
  const lean = (seed - 0.5) * s * 0.25;
  ctx.globalAlpha = alpha;
  drawShadow(ctx, x + s * 0.15, y, s * 1.1, 0.25);

  ctx.strokeStyle = "#e9e1d0";
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(
    x + lean * 0.3,
    y - height * 0.5,
    x + lean,
    y - height * 0.75,
  );
  ctx.stroke();
  ctx.strokeStyle = "rgba(120, 100, 80, 0.55)";
  ctx.lineWidth = Math.max(1, s * 0.025);
  for (let i = 1; i < 4; i += 1) {
    const by = y - height * 0.16 * i;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.05 + lean * 0.1 * i, by);
    ctx.lineTo(x + s * 0.04 + lean * 0.1 * i, by - s * 0.05);
    ctx.stroke();
  }

  const crownX = x + lean;
  const crownY = y - height * 0.8;
  const blobs: [number, number, number, string][] = [
    [-0.32, 0.05, 0.42, "#4c7a35"],
    [0.3, 0.08, 0.4, "#4c7a35"],
    [0, -0.18, 0.48, "#5b8a3c"],
    [-0.12, 0.12, 0.38, "#6a9a45"],
    [0.18, -0.05, 0.3, "#79a94f"],
  ];
  for (const [ox, oy, r, color] of blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(
      crownX + ox * s,
      crownY + oy * s,
      r * s,
      r * s * 0.82,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * The rescue station: a stilt house with a thatched nipa roof, four tiles
 * wide. `x, y` is the middle of its front edge.
 */
export function drawStation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  glow: number,
) {
  const w = s * 4;
  const left = x - w / 2;
  drawShadow(ctx, x, y, w * 1.05, 0.28);

  // Stilts.
  ctx.fillStyle = "#6b4423";
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(
      left + s * 0.2 + (i * (w - s * 0.5)) / 4,
      y - s * 0.75,
      s * 0.12,
      s * 0.75,
    );
  }
  // Floor and walls.
  ctx.fillStyle = "#8a5a2e";
  ctx.fillRect(left, y - s * 0.85, w, s * 0.14);
  ctx.fillStyle = "#b07a45";
  ctx.fillRect(left + s * 0.15, y - s * 2.05, w - s * 0.3, s * 1.2);
  ctx.strokeStyle = "rgba(90, 55, 25, 0.45)";
  ctx.lineWidth = Math.max(1, s * 0.03);
  for (let i = 1; i < 10; i += 1) {
    const px = left + s * 0.15 + (i * (w - s * 0.3)) / 10;
    ctx.beginPath();
    ctx.moveTo(px, y - s * 2.05);
    ctx.lineTo(px, y - s * 0.85);
    ctx.stroke();
  }
  // Door and a lit window.
  ctx.fillStyle = "#5a3a1c";
  ctx.fillRect(x - s * 0.3, y - s * 1.7, s * 0.6, s * 0.85);
  ctx.fillStyle =
    glow > 0.1 ? `rgba(255, 214, 120, ${0.6 + glow * 0.4})` : "#e8d7a8";
  ctx.fillRect(left + s * 0.55, y - s * 1.75, s * 0.6, s * 0.45);
  ctx.fillRect(left + w - s * 1.15, y - s * 1.75, s * 0.6, s * 0.45);
  // Steps.
  ctx.fillStyle = "#8a5a2e";
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(x - s * 0.35, y - s * (0.6 - i * 0.22), s * 0.7, s * 0.08);
  }
  // Thatched roof.
  ctx.fillStyle = "#c9a35c";
  ctx.beginPath();
  ctx.moveTo(left - s * 0.3, y - s * 1.95);
  ctx.lineTo(x, y - s * 3.25);
  ctx.lineTo(left + w + s * 0.3, y - s * 1.95);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120, 85, 40, 0.6)";
  for (let i = 1; i < 8; i += 1) {
    const t = i / 8;
    ctx.beginPath();
    ctx.moveTo(
      left - s * 0.3 + t * (w / 2 + s * 0.3),
      y - s * 1.95 - t * s * 1.3,
    );
    ctx.lineTo(left - s * 0.3 + t * (w / 2 + s * 0.3) - s * 0.1, y - s * 1.95);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.04);
  ctx.stroke();
  // Sign: green cross for the rescue station.
  ctx.fillStyle = PAPER;
  ctx.fillRect(x - s * 0.35, y - s * 2.75, s * 0.7, s * 0.5);
  ctx.fillStyle = "#2f7d4f";
  ctx.fillRect(x - s * 0.06, y - s * 2.68, s * 0.12, s * 0.36);
  ctx.fillRect(x - s * 0.18, y - s * 2.56, s * 0.36, s * 0.12);
}

/** Traps and hazards. Cleared ones leave a green sprout behind. */
export function drawTrap(
  ctx: CanvasRenderingContext2D,
  kind: TrapKind,
  x: number,
  y: number,
  s: number,
  cleared: boolean,
) {
  if (cleared) {
    ctx.strokeStyle = "#3f8f3a";
    ctx.lineWidth = Math.max(1, s * 0.05);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - s * 0.25);
    ctx.stroke();
    ctx.fillStyle = "#5fb84f";
    ctx.beginPath();
    ctx.ellipse(
      x - s * 0.08,
      y - s * 0.25,
      s * 0.09,
      s * 0.05,
      -0.6,
      0,
      Math.PI * 2,
    );
    ctx.ellipse(
      x + s * 0.08,
      y - s * 0.28,
      s * 0.09,
      s * 0.05,
      0.6,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    return;
  }
  drawShadow(ctx, x, y, s * 0.8);
  ctx.lineWidth = Math.max(1, s * 0.04);
  ctx.strokeStyle = INK;
  if (kind === "snare") {
    ctx.strokeStyle = "#8a8f96";
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.08, s * 0.32, s * 0.12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(x + s * 0.28, y - s * 0.45, s * 0.07, s * 0.42);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.31, y - s * 0.4);
    ctx.lineTo(x + s * 0.2, y - s * 0.12);
    ctx.stroke();
  } else if (kind === "net") {
    ctx.strokeStyle = "rgba(240, 240, 240, 0.85)";
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.4 + i * s * 0.2, y - s * 0.55);
      ctx.lineTo(x - s * 0.4 + i * s * 0.2, y);
      ctx.moveTo(x - s * 0.4, y - s * 0.55 + i * s * 0.14);
      ctx.lineTo(x + s * 0.4, y - s * 0.55 + i * s * 0.14);
      ctx.stroke();
    }
  } else if (kind === "cage") {
    ctx.fillStyle = "rgba(200, 160, 90, 0.35)";
    ctx.fillRect(x - s * 0.38, y - s * 0.6, s * 0.76, s * 0.6);
    ctx.strokeStyle = "#a3783f";
    for (let i = 0; i <= 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.38 + i * s * 0.152, y - s * 0.6);
      ctx.lineTo(x - s * 0.38 + i * s * 0.152, y);
      ctx.stroke();
    }
    ctx.strokeRect(x - s * 0.38, y - s * 0.6, s * 0.76, s * 0.6);
  } else {
    // Dumped pesticide sack with hazard stripes.
    ctx.fillStyle = "#d9d2bf";
    ctx.beginPath();
    ctx.roundRect(x - s * 0.25, y - s * 0.5, s * 0.5, s * 0.5, s * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e0a526";
    ctx.fillRect(x - s * 0.25, y - s * 0.32, s * 0.5, s * 0.12);
    ctx.fillStyle = INK;
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(
        x - s * 0.2 + i * s * 0.16,
        y - s * 0.32,
        s * 0.06,
        s * 0.12,
      );
    }
  }
}

/**
 * A paper cut-out of the species' real photo, standing on a little stake:
 * the field-journal stand-in for a sprite. `tilt` leans it while running.
 */
export function drawStandee(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | undefined,
  x: number,
  y: number,
  size: number,
  options: {
    alpha?: number;
    tilt?: number;
    lift?: number;
    badge?: string;
  } = {},
) {
  const { alpha = 1, tilt = 0, lift = 0, badge } = options;
  const w = size;
  const h = size * 1.12;
  ctx.globalAlpha = alpha;
  drawShadow(ctx, x, y, w * 0.9, 0.25 * alpha);
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.rotate(tilt);
  // Stake.
  ctx.fillStyle = "#8a5a2e";
  ctx.fillRect(-w * 0.04, -h * 0.22, w * 0.08, h * 0.22);
  // Card.
  const top = -h - h * 0.18;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, w * 0.035);
  ctx.beginPath();
  ctx.roundRect(-w / 2, top, w, h, w * 0.08);
  ctx.fill();
  ctx.stroke();
  const inset = w * 0.08;
  const photoW = w - inset * 2;
  const photoH = h - inset * 2.6;
  if (image?.complete && image.naturalWidth) {
    const scale = Math.max(
      photoW / image.naturalWidth,
      photoH / image.naturalHeight,
    );
    const sw = photoW / scale;
    const sh = photoH / scale;
    ctx.drawImage(
      image,
      (image.naturalWidth - sw) / 2,
      (image.naturalHeight - sh) / 2,
      sw,
      sh,
      -w / 2 + inset,
      top + inset,
      photoW,
      photoH,
    );
  } else {
    ctx.fillStyle = "#c8d9b0";
    ctx.fillRect(-w / 2 + inset, top + inset, photoW, photoH);
  }
  if (badge) {
    ctx.fillStyle = "#2f7d4f";
    ctx.beginPath();
    ctx.arc(w * 0.38, top + w * 0.1, w * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = `bold ${Math.round(w * 0.22)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, w * 0.38, top + w * 0.11);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Sheet cell for each facing: the sheet has no back view, so north looks up. */
export const DEER_FACING_CELL: Readonly<Record<Facing, number>> = {
  0: 5,
  1: 8,
  2: 4,
  3: 6,
  4: 3,
  5: 0,
  6: 1,
  7: 2,
};

/**
 * The ranger: the Eneden deer's head from the mascot sheet on a small
 * khaki-uniformed body whose legs swing with `stride`.
 */
export function drawRanger(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement | undefined,
  x: number,
  y: number,
  s: number,
  facing: Facing,
  stride: number,
  moving: boolean,
) {
  drawShadow(ctx, x, y, s * 0.75, 0.3);
  const swing = moving ? Math.sin(stride * 7) : 0;
  const bob = moving ? Math.abs(Math.cos(stride * 7)) * s * 0.04 : 0;
  ctx.lineCap = "round";

  // Legs.
  ctx.strokeStyle = "#4a5a3a";
  ctx.lineWidth = s * 0.12;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.1, y - s * 0.38);
  ctx.lineTo(x - s * 0.1 + swing * s * 0.1, y - s * 0.04);
  ctx.moveTo(x + s * 0.1, y - s * 0.38);
  ctx.lineTo(x + s * 0.1 - swing * s * 0.1, y - s * 0.04);
  ctx.stroke();
  ctx.fillStyle = "#3a2a1a";
  ctx.fillRect(
    x - s * 0.18 + swing * s * 0.1,
    y - s * 0.07,
    s * 0.14,
    s * 0.07,
  );
  ctx.fillRect(
    x + s * 0.04 - swing * s * 0.1,
    y - s * 0.07,
    s * 0.14,
    s * 0.07,
  );

  // Body: khaki ranger shirt with a green armband.
  const top = y - s * 0.78 - bob;
  ctx.fillStyle = "#b9a26a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.roundRect(x - s * 0.22, top, s * 0.44, s * 0.44, s * 0.1);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#b9a26a";
  ctx.lineWidth = s * 0.1;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.22, top + s * 0.1);
  ctx.lineTo(x - s * 0.3 - swing * s * 0.06, top + s * 0.36);
  ctx.moveTo(x + s * 0.22, top + s * 0.1);
  ctx.lineTo(x + s * 0.3 + swing * s * 0.06, top + s * 0.36);
  ctx.stroke();
  ctx.fillStyle = "#2f7d4f";
  ctx.fillRect(x + s * 0.2, top + s * 0.12, s * 0.09, s * 0.08);

  // Head from the mascot sheet (3×3 cells of 360px; art spans y 20–300).
  if (sheet?.complete && sheet.naturalWidth) {
    const cell = sheet.naturalWidth / 3;
    const index = DEER_FACING_CELL[facing];
    const sx = (index % 3) * cell;
    const sy = Math.floor(index / 3) * cell + cell * 0.055;
    const sh = cell * 0.78;
    const dw = s * 1.15;
    const dh = dw * (sh / cell);
    ctx.drawImage(sheet, sx, sy, cell, sh, x - dw / 2, top - dh * 0.86, dw, dh);
  } else {
    ctx.fillStyle = "#9fbf9a";
    ctx.beginPath();
    ctx.arc(x, top - s * 0.3, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
}

export type MarkerIcon = "trap" | "photo" | "station";

/** Bouncing paper tag over the current action target, ringed by hold progress. */
export function drawMarker(
  ctx: CanvasRenderingContext2D,
  icon: MarkerIcon,
  x: number,
  y: number,
  s: number,
  bounce: number,
  progress: number,
) {
  const cy = y - bounce * s * 0.12;
  const r = s * 0.26;
  ctx.fillStyle = icon === "trap" ? "#e0a526" : PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.04);
  ctx.beginPath();
  ctx.arc(x, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  if (icon === "trap") {
    ctx.fillRect(x - s * 0.03, cy - r * 0.6, s * 0.06, r * 0.75);
    ctx.fillRect(x - s * 0.03, cy + r * 0.3, s * 0.06, s * 0.06);
  } else if (icon === "photo") {
    ctx.beginPath();
    ctx.roundRect(x - r * 0.6, cy - r * 0.35, r * 1.2, r * 0.8, r * 0.12);
    ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(x, cy + r * 0.05, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.6, cy);
    ctx.lineTo(x, cy - r * 0.6);
    ctx.lineTo(x + r * 0.6, cy);
    ctx.lineTo(x + r * 0.42, cy);
    ctx.lineTo(x + r * 0.42, cy + r * 0.55);
    ctx.lineTo(x - r * 0.42, cy + r * 0.55);
    ctx.lineTo(x - r * 0.42, cy);
    ctx.closePath();
    ctx.fill();
  }

  if (progress > 0) {
    ctx.strokeStyle = "#2f7d4f";
    ctx.lineWidth = s * 0.08;
    ctx.beginPath();
    ctx.arc(
      x,
      cy,
      r + s * 0.08,
      -Math.PI / 2,
      -Math.PI / 2 + progress * Math.PI * 2,
    );
    ctx.stroke();
  }
}
