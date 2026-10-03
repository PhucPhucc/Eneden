import {
  fishY,
  type OtterState,
  RIVER_BOTTOM,
  surfaceY,
} from "@/lib/otter-river";

export interface Bubble {
  x: number;
  y: number;
  r: number;
  life: number;
}

const hash = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

function repeatX(
  scroll: number,
  factor: number,
  spacing: number,
  viewW: number,
  draw: (x: number, index: number) => void,
) {
  const offset = scroll * factor;
  const first = Math.floor(offset / spacing) - 1;
  const last = Math.ceil((offset + viewW) / spacing) + 1;
  for (let i = first; i <= last; i++) draw(i * spacing - offset, i);
}

/** Melaleuca: pale papery trunk with drooping, airy foliage. */
function melaleuca(
  ctx: CanvasRenderingContext2D,
  /** Stable per-tree seed, so foliage never reshuffles while scrolling. */
  seed: number,
  x: number,
  base: number,
  h: number,
  burnt: boolean,
  bark: string,
  leaf: string,
) {
  ctx.fillStyle = burnt ? "#2d2622" : bark;
  ctx.beginPath();
  ctx.moveTo(x - 0.7, base);
  ctx.lineTo(x - 0.35, base - h);
  ctx.lineTo(x + 0.35, base - h);
  ctx.lineTo(x + 0.7, base);
  ctx.fill();
  if (burnt) return;
  ctx.fillStyle = leaf;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(
      x + (hash(seed * 7 + i) - 0.5) * 6,
      base - h + (hash(seed * 13 + i * 3) - 0.3) * 4,
      2.6,
      3.4,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

function drawFish(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  t: number,
) {
  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(1.35, 1.35);
  const x = 0;
  const y = 0;
  const tail = Math.sin(t * 10) * 0.8;
  ctx.fillStyle = "#c7d7cf";
  ctx.beginPath();
  ctx.ellipse(x, y, 2.2, 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#93ad9f";
  ctx.beginPath();
  ctx.moveTo(x + 1.8, y);
  ctx.lineTo(x + 3.2, y - 0.9 + tail);
  ctx.lineTo(x + 3.2, y + 0.9 + tail);
  ctx.fill();
  ctx.fillStyle = "#24302a";
  ctx.beginPath();
  ctx.arc(x - 1.4, y - 0.2, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  surface: number,
) {
  ctx.strokeStyle = "#6b6f73";
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 2, surface - 1);
  ctx.stroke();
  ctx.strokeStyle = "#9aa0a6";
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.arc(x, y, 2, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  ctx.fillStyle = "#c9ced3";
  for (let i = -1.5; i <= 1.5; i += 0.75) {
    ctx.beginPath();
    ctx.moveTo(x + i - 0.25, y - 1.6);
    ctx.lineTo(x + i, y - 0.6);
    ctx.lineTo(x + i + 0.25, y - 1.6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + i - 0.25, y + 1.6);
    ctx.lineTo(x + i, y + 0.6);
    ctx.lineTo(x + i + 0.25, y + 1.6);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(230,70,50,0.8)";
  ctx.beginPath();
  ctx.arc(x, y, 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  surface: number,
  t: number,
  lit: boolean,
) {
  const bob = Math.sin(t * 2) * 0.4;
  const cone = ctx.createLinearGradient(0, surface, 0, surface + 26);
  cone.addColorStop(
    0,
    lit ? "rgba(255,220,120,0.55)" : "rgba(255,230,150,0.35)",
  );
  cone.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(x - 1.5, surface);
  ctx.lineTo(x - 7, surface + 24);
  ctx.lineTo(x + 7, surface + 24);
  ctx.lineTo(x + 1.5, surface);
  ctx.fill();
  ctx.fillStyle = "#6b4426";
  ctx.beginPath();
  ctx.moveTo(x - 9, surface - 1.5 + bob);
  ctx.quadraticCurveTo(x, surface + 2.5 + bob, x + 9, surface - 2 + bob);
  ctx.lineTo(x + 7, surface - 0.5 + bob);
  ctx.lineTo(x - 7, surface - 0.2 + bob);
  ctx.fill();
  // A cage for live animals, and the poacher.
  ctx.strokeStyle = "#3a3a3a";
  ctx.lineWidth = 0.25;
  ctx.strokeRect(x + 2, surface - 4.5 + bob, 4, 3.5);
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 2 + i, surface - 4.5 + bob);
    ctx.lineTo(x + 2 + i, surface - 1 + bob);
    ctx.stroke();
  }
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(x - 3.2, surface - 6.5 + bob, 1.6, 5);
  ctx.beginPath();
  ctx.arc(x - 2.4, surface - 7.4 + bob, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8a24a";
  ctx.beginPath();
  ctx.moveTo(x - 4, surface - 8.1 + bob);
  ctx.lineTo(x - 0.8, surface - 8.1 + bob);
  ctx.lineTo(x - 2.4, surface - 9.4 + bob);
  ctx.fill();
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  ctx.arc(x - 0.5, surface - 2 + bob, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

/** Side-view otter; at the surface only the head and back show. */
export function drawOtter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  alpha: number,
  facing = 1,
) {
  const wave = Math.sin(t * 8);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(facing * 1.6, 1.6);
  ctx.rotate(wave * 0.05);
  // Tail.
  ctx.fillStyle = "#5a3b24";
  ctx.beginPath();
  ctx.moveTo(-3.2, -0.4);
  ctx.quadraticCurveTo(-6.5, wave * 0.8, -8.6, wave * 1.4);
  ctx.quadraticCurveTo(-6.5, 0.7 + wave * 0.6, -3.2, 0.7);
  ctx.fill();
  // Legs paddling.
  ctx.strokeStyle = "#4a301d";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-2, 0.8);
  ctx.lineTo(-2.8 + wave * 0.6, 2);
  ctx.moveTo(1.8, 0.8);
  ctx.lineTo(1.2 - wave * 0.6, 2);
  ctx.stroke();
  // Body.
  ctx.fillStyle = "#6e4a2e";
  ctx.beginPath();
  ctx.ellipse(-0.2, 0, 3.8, 1.35, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with cream chin and throat.
  ctx.beginPath();
  ctx.ellipse(3.9, -0.3, 1.5, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe2c4";
  ctx.beginPath();
  ctx.ellipse(3.8, 0.45, 1.3, 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // The hairy nose pad.
  ctx.fillStyle = "#8a6446";
  ctx.beginPath();
  ctx.arc(5.3, -0.45, 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1410";
  ctx.beginPath();
  ctx.arc(4.4, -0.75, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a3b24";
  ctx.beginPath();
  ctx.arc(3.4, -1.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDen(
  ctx: CanvasRenderingContext2D,
  x: number,
  surface: number,
  t: number,
) {
  ctx.fillStyle = "#4a3726";
  ctx.beginPath();
  ctx.ellipse(x + 6, surface - 3, 14, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#1d150e";
  ctx.beginPath();
  ctx.ellipse(x + 4, surface - 1.5, 4.5, 3.5, 0, Math.PI, 0);
  ctx.fill();
  for (let i = 0; i < 2; i++) {
    const peek = Math.sin(t * 3 + i * 2) * 0.4;
    ctx.fillStyle = "#7a5436";
    ctx.beginPath();
    ctx.arc(x + 2.8 + i * 2.4, surface - 2.6 + peek, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#efe2c4";
    ctx.beginPath();
    ctx.arc(x + 3.2 + i * 2.4, surface - 2.2 + peek, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export interface OtterFrame {
  state: OtterState;
  season: "wet" | "dry";
  bubbles: Bubble[];
  time: number;
  flash: number;
  /** Camera-trap flash, 0–1. */
  photo: number;
}

export function drawOtterScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: OtterFrame,
) {
  const { state, season, bubbles, time, flash, photo } = frame;
  const scale = height / 100;
  const viewW = width / scale;
  const surface = surfaceY(season);
  const dry = season === "dry";
  ctx.save();
  ctx.scale(scale, scale);

  const sky = ctx.createLinearGradient(0, 0, 0, surface);
  sky.addColorStop(0, dry ? "#e7b483" : "#9ccbe0");
  sky.addColorStop(1, dry ? "#f3dcb4" : "#e3f1e6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, surface);

  // Two layers of melaleuca forest; in the dry season some trunks are burnt.
  repeatX(state.scroll, 0.25, 9, viewW, (x, i) =>
    melaleuca(
      ctx,
      i,
      x + hash(i) * 5,
      surface,
      14 + hash(i + 2) * 8,
      false,
      dry ? "#cdbfa8" : "#d6dccf",
      dry ? "#a9a06a" : "#9fbf94",
    ),
  );
  repeatX(state.scroll, 0.55, 13, viewW, (x, i) =>
    melaleuca(
      ctx,
      i + 1000,
      x + hash(i + 9) * 6,
      surface,
      20 + hash(i + 4) * 10,
      dry && hash(i + 1) < 0.3,
      dry ? "#e5d8c0" : "#eef1e8",
      dry ? "#8f8a52" : "#6f9a64",
    ),
  );
  // Bank.
  ctx.fillStyle = dry ? "#6b4b30" : "#4f6b3a";
  ctx.fillRect(0, surface - 1.2, viewW, 1.4);

  // Smoke from smouldering peat.
  for (const zone of state.smokeZones) {
    const x = zone.x - state.scroll;
    if (x > viewW + 10 || x + zone.width < -10) continue;
    for (let i = 0; i < zone.width; i += 2.5) {
      ctx.fillStyle = "rgba(255,120,40,0.75)";
      ctx.fillRect(x + i, surface - 1.6 - hash(i) * 1.2, 0.8, 0.8);
    }
    for (let i = 0; i < 9; i++) {
      const rise = (time * 4 + i * 3.3) % 24;
      ctx.fillStyle = `rgba(90,85,80,${0.5 - rise * 0.018})`;
      ctx.beginPath();
      ctx.arc(
        x + (i / 9) * zone.width + Math.sin(time + i) * 2,
        surface - 1 - rise,
        2 + rise * 0.3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  // Water body.
  const water = ctx.createLinearGradient(0, surface, 0, 100);
  water.addColorStop(0, dry ? "#7c8f6a" : "#5f9fae");
  water.addColorStop(0.55, dry ? "#4e5d43" : "#2f6d7c");
  water.addColorStop(1, dry ? "#2f3424" : "#173f49");
  ctx.fillStyle = water;
  ctx.fillRect(0, surface, viewW, 100 - surface);
  // Light rays.
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  repeatX(state.scroll, 0.3, 24, viewW, (x, i) => {
    ctx.beginPath();
    ctx.moveTo(x, surface);
    ctx.lineTo(x + 4, surface);
    ctx.lineTo(x + 10 + hash(i) * 6, RIVER_BOTTOM);
    ctx.lineTo(x + 3 + hash(i) * 6, RIVER_BOTTOM);
    ctx.fill();
  });
  // Peat bed and water plants.
  ctx.fillStyle = "#2a2018";
  ctx.beginPath();
  ctx.moveTo(0, 100);
  for (let x = 0; x <= viewW + 3; x += 3) {
    const wx = x + state.scroll;
    ctx.lineTo(x, RIVER_BOTTOM - 1 + Math.sin(wx * 0.11) * 1.2);
  }
  ctx.lineTo(viewW, 100);
  ctx.fill();
  ctx.strokeStyle = dry ? "rgba(120,130,70,0.7)" : "rgba(80,150,90,0.75)";
  ctx.lineWidth = 0.4;
  repeatX(state.scroll, 1, 4, viewW, (x, i) => {
    if (hash(i) < 0.4) return;
    const h = 4 + hash(i + 3) * 8;
    const sway = Math.sin(time * 1.5 + i) * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, RIVER_BOTTOM);
    ctx.quadraticCurveTo(
      x + sway,
      RIVER_BOTTOM - h / 2,
      x + sway * 1.6,
      RIVER_BOTTOM - h,
    );
    ctx.stroke();
  });

  // Camera trap on a trunk by the bank.
  if (state.camera) {
    const x = state.camera.x - state.scroll;
    if (x > -5 && x < viewW + 5) {
      ctx.fillStyle = "#e9ecdf";
      ctx.fillRect(x - 0.6, surface - 16, 1.2, 16);
      ctx.fillStyle = "#3f4a36";
      ctx.fillRect(x - 1.4, surface - 9, 2.8, 2.6);
      ctx.fillStyle = state.camera.seen ? "#9be37a" : "#e04a3a";
      ctx.beginPath();
      ctx.arc(x + 0.7, surface - 8.4, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const denX = state.length - state.scroll + 20;
  if (denX < viewW + 30) drawDen(ctx, denX, surface, time);

  for (const trap of state.traps) {
    const x = trap.x - state.scroll;
    if (x > -4 && x < viewW + 4) drawTrap(ctx, x, trap.y, surface);
  }
  for (const fish of state.fishes) {
    if (fish.caught) continue;
    const x = fish.x - state.scroll;
    if (x > -4 && x < viewW + 4)
      drawFish(ctx, x, fishY(fish, state.scroll), time + fish.phase);
  }
  for (const b of bubbles) {
    ctx.strokeStyle = `rgba(255,255,255,${b.life * 0.7})`;
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const blink = state.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  drawOtter(ctx, state.ox, state.oy + 1, time, blink ? 0.35 : 1);

  // Surface ripples drawn over the otter so it reads as swimming in.
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  for (let x = 0; x <= viewW; x += 1.5) {
    const wx = x + state.scroll;
    const y = surface + Math.sin(wx * 0.35 + time * 3) * 0.35;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (const boat of state.boats) {
    const x = boat.x - state.scroll;
    if (x > -12 && x < viewW + 12)
      drawBoat(ctx, x, surface, time, state.spotlight > 0);
  }

  if (flash > 0) {
    ctx.fillStyle = `rgba(200,40,30,${flash * 0.3})`;
    ctx.fillRect(0, 0, viewW, 100);
  }
  if (photo > 0) {
    ctx.fillStyle = `rgba(255,255,255,${photo * 0.7})`;
    ctx.fillRect(0, 0, viewW, 100);
  }
  ctx.restore();
}

export function otterViewMetrics(width: number, height: number) {
  const scale = height / 100;
  return { scale, viewW: width / scale };
}
