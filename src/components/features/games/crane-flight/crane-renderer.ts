import { type CraneState, GROUND_Y } from "@/lib/crane-flight";
import type { CraneScenery } from "@/types/game";

/** Leader's horizontal position, as a share of the view width. */
export const LEADER_VIEW_X = 0.3;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface Palette {
  skyTop: string;
  skyBottom: string;
  far: string;
  mid: string;
  ground: string;
  groundDark: string;
}

const palettes: Record<CraneScenery, Palette> = {
  forest: {
    skyTop: "#8fc7e8",
    skyBottom: "#f6e7c4",
    far: "#8aa98a",
    mid: "#5d7f4f",
    ground: "#b9a463",
    groundDark: "#8c7a45",
  },
  floodplain: {
    skyTop: "#7fbfe6",
    skyBottom: "#e9f1d9",
    far: "#9cb89a",
    mid: "#6f9461",
    ground: "#9fbf72",
    groundDark: "#6f9150",
  },
  river: {
    skyTop: "#86b6dc",
    skyBottom: "#f5dcb8",
    far: "#a2ad9c",
    mid: "#6c8a63",
    ground: "#a8b874",
    groundDark: "#7b8c4f",
  },
  grassland: {
    skyTop: "#f2a974",
    skyBottom: "#fde3b0",
    far: "#9b8f9c",
    mid: "#6d7f5a",
    ground: "#c4b46a",
    groundDark: "#958545",
  },
};

/** Cheap deterministic hash so scenery never flickers between frames. */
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

function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, 7 * s, 2.6 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 4 * s, y + 0.6 * s, 4 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 3 * s, y - 1.6 * s, 4.5 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function sugarPalm(
  ctx: CanvasRenderingContext2D,
  x: number,
  base: number,
  h: number,
) {
  ctx.strokeStyle = ctx.fillStyle as string;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x + 0.4, base - h);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      x + 0.4 + Math.cos(a) * 2,
      base - h + Math.sin(a) * 1.4,
      2.6,
      0.8,
      a,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

function roundTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  base: number,
  h: number,
) {
  ctx.fillRect(x - 0.4, base - h * 0.5, 0.8, h * 0.5);
  ctx.beginPath();
  ctx.ellipse(x, base - h * 0.62, h * 0.35, h * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(
    x - h * 0.22,
    base - h * 0.48,
    h * 0.24,
    h * 0.2,
    0,
    0,
    Math.PI * 2,
  );
  ctx.ellipse(
    x + h * 0.22,
    base - h * 0.5,
    h * 0.26,
    h * 0.22,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  scenery: CraneScenery,
  palette: Palette,
  scroll: number,
  viewW: number,
  progress: number,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, GROUND_Y);
  // The sun sinks slowly as the stage goes on.
  const sunX = viewW * (0.78 - progress * 0.2);
  const sunY = 18 + progress * 22;
  const glow = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, 22);
  glow.addColorStop(0, "rgba(255,244,214,0.95)");
  glow.addColorStop(0.25, "rgba(255,226,160,0.5)");
  glow.addColorStop(1, "rgba(255,226,160,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 22, sunY - 22, 44, 44);
  ctx.fillStyle = "#fff6dc";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  repeatX(scroll, 0.08, 46, viewW, (x, i) =>
    cloud(ctx, x + hash(i) * 20, 8 + hash(i + 3) * 22, 0.7 + hash(i + 7) * 0.7),
  );

  // Far layer.
  ctx.fillStyle = palette.far;
  if (scenery === "grassland") {
    // Limestone karst hills near Kiên Lương.
    repeatX(scroll, 0.2, 38, viewW, (x, i) => {
      const h = 14 + hash(i) * 14;
      ctx.beginPath();
      ctx.moveTo(x - 10, GROUND_Y - 6);
      ctx.bezierCurveTo(
        x - 7,
        GROUND_Y - 6 - h,
        x - 2,
        GROUND_Y - 8 - h,
        x + 1,
        GROUND_Y - 6 - h * 0.9,
      );
      ctx.bezierCurveTo(
        x + 5,
        GROUND_Y - 4 - h,
        x + 9,
        GROUND_Y - 6 - h * 0.4,
        x + 12,
        GROUND_Y - 6,
      );
      ctx.fill();
    });
  } else {
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 4);
    for (let x = 0; x <= viewW + 4; x += 4) {
      const wx = x + scroll * 0.2;
      ctx.lineTo(
        x,
        GROUND_Y - 8 - Math.sin(wx * 0.05) * 3 - Math.sin(wx * 0.13) * 1.5,
      );
    }
    ctx.lineTo(viewW, GROUND_Y);
    ctx.lineTo(0, GROUND_Y);
    ctx.fill();
  }
  if (scenery === "river") {
    // The Mekong glints behind the fields.
    const water = ctx.createLinearGradient(0, GROUND_Y - 7, 0, GROUND_Y);
    water.addColorStop(0, "#7fb6c9");
    water.addColorStop(1, "#5f9bb0");
    ctx.fillStyle = water;
    ctx.fillRect(0, GROUND_Y - 6, viewW, 6);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 0.3;
    repeatX(scroll, 0.4, 9, viewW, (x, i) => {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 4 + hash(i) * 3);
      ctx.lineTo(x + 3, GROUND_Y - 4 + hash(i) * 3);
      ctx.stroke();
    });
  }

  // Mid layer: sugar palms in Cambodia, trees elsewhere.
  ctx.fillStyle = palette.mid;
  repeatX(scroll, 0.5, 21, viewW, (x, i) => {
    if (hash(i + 11) < 0.35) return;
    const px = x + hash(i) * 10;
    const h = 9 + hash(i + 5) * 8;
    if (scenery === "forest" || scenery === "floodplain")
      sugarPalm(ctx, px, GROUND_Y, h);
    else roundTree(ctx, px, GROUND_Y, h * 0.8);
  });
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  state: CraneState,
  viewW: number,
  originX: number,
  time: number,
) {
  ctx.fillStyle = palette.ground;
  ctx.fillRect(0, GROUND_Y, viewW, 100 - GROUND_Y);
  ctx.fillStyle = palette.groundDark;
  repeatX(state.x, 1, 3.2, viewW, (x, i) => {
    const h = 1.4 + hash(i) * 2.2;
    ctx.fillRect(x, GROUND_Y + 1 + hash(i + 2) * 12, 0.35, h);
  });
  for (const o of state.obstacles) {
    if (o.kind === "power-line") continue;
    const x = o.x - state.x + originX;
    if (x > viewW + 5 || x + o.width < -5) continue;
    if (o.kind === "sedge") {
      ctx.fillStyle = "#6aa7b8";
      ctx.beginPath();
      ctx.ellipse(
        x + o.width / 2,
        GROUND_Y + 3.5,
        o.width / 2,
        2.4,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.strokeStyle = "#3f7d3a";
      ctx.lineWidth = 0.45;
      for (let i = 0; i < o.width; i += 1.3) {
        const sway = Math.sin(time * 2 + i) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x + i, GROUND_Y + 2);
        ctx.quadraticCurveTo(
          x + i + sway,
          GROUND_Y - 1.5,
          x + i + sway * 2,
          GROUND_Y - 3 - hash(i) * 2,
        );
        ctx.stroke();
      }
      if (!o.used) {
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.beginPath();
        ctx.arc(
          x + o.width / 2,
          GROUND_Y - 7 + Math.sin(time * 3) * 0.6,
          1.1,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    } else if (o.kind === "poison-field") {
      ctx.fillStyle = "#d9c45a";
      ctx.fillRect(x, GROUND_Y, o.width, 6);
      ctx.strokeStyle = "#a99130";
      ctx.lineWidth = 0.35;
      for (let i = 0; i < o.width; i += 1.6) {
        ctx.beginPath();
        ctx.moveTo(x + i, GROUND_Y + 1);
        ctx.lineTo(x + i, GROUND_Y - 2);
        ctx.stroke();
      }
      // A sprayer and drifting mist.
      const px = x + o.width * 0.35;
      ctx.fillStyle = "#3d3a33";
      ctx.fillRect(px, GROUND_Y - 6, 1.2, 4.5);
      ctx.beginPath();
      ctx.arc(px + 0.6, GROUND_Y - 7, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c24b3a";
      ctx.fillRect(px - 1.3, GROUND_Y - 5.6, 1.3, 2.6);
      for (let i = 0; i < 5; i++) {
        const drift = (time * 3 + i * 2.3) % 10;
        ctx.fillStyle = `rgba(150,190,90,${0.45 - drift * 0.04})`;
        ctx.beginPath();
        ctx.arc(
          px + 3 + drift * 1.4,
          GROUND_Y - 4 - drift * 0.4,
          1.2 + drift * 0.35,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#b08a5a";
      ctx.fillRect(x, GROUND_Y, o.width, 5);
      ctx.strokeStyle = "#7b5b35";
      ctx.lineWidth = 0.3;
      for (let i = 2; i < o.width; i += 4) {
        ctx.beginPath();
        ctx.moveTo(x + i, GROUND_Y + 0.5);
        ctx.lineTo(x + i + 1.2, GROUND_Y + 2.2);
        ctx.lineTo(x + i + 0.4, GROUND_Y + 4.5);
        ctx.stroke();
      }
    }
  }
}

function pylon(ctx: CanvasRenderingContext2D, x: number, top: number) {
  ctx.strokeStyle = "#5d6066";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x - 2.4, GROUND_Y);
  ctx.lineTo(x, top - 4);
  ctx.lineTo(x + 2.4, GROUND_Y);
  for (let y = GROUND_Y; y > top; y -= 4) {
    const w = 2.4 * ((y - top + 4) / (GROUND_Y - top + 4));
    ctx.moveTo(x - w, y);
    ctx.lineTo(x + w * 0.8, y - 4);
  }
  ctx.moveTo(x - 3.5, top);
  ctx.lineTo(x + 3.5, top);
  ctx.stroke();
}

function drawPowerLines(
  ctx: CanvasRenderingContext2D,
  state: CraneState,
  viewW: number,
  originX: number,
  time: number,
) {
  for (const o of state.obstacles) {
    if (o.kind !== "power-line") continue;
    const x = o.x - state.x + originX;
    if (x > viewW + 8 || x + o.width < -8) continue;
    const near = state.x > o.x - 25 && state.x < o.x + o.width;
    pylon(ctx, x, o.top);
    pylon(ctx, x + o.width, o.top);
    const wires = 3;
    for (let i = 0; i < wires; i++) {
      const y = o.top + ((o.bottom - o.top) * i) / (wires - 1);
      ctx.strokeStyle = near
        ? `rgba(220,60,40,${0.75 + Math.sin(time * 8) * 0.2})`
        : "#2f3237";
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + o.width / 2, y + 3, x + o.width, y);
      ctx.stroke();
    }
    if (near) {
      ctx.fillStyle = "rgba(220,60,40,0.08)";
      ctx.fillRect(x, o.top - 2, o.width, o.bottom - o.top + 5);
    }
  }
}

/** Side-view sarus crane; `flap` in radians drives the wing stroke. */
export function drawCrane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flap: number,
  mode: "fly" | "feed",
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (mode === "feed") {
    ctx.strokeStyle = "#c98a8a";
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(-0.5, 0);
    ctx.lineTo(-0.8, 4);
    ctx.moveTo(0.6, 0);
    ctx.lineTo(0.9, 4);
    ctx.stroke();
    ctx.fillStyle = "#9aa3ab";
    ctx.beginPath();
    ctx.ellipse(0, -0.8, 3, 1.6, -0.15, 0, Math.PI * 2);
    ctx.fill();
    const peck = Math.sin(flap * 2) * 0.6;
    ctx.strokeStyle = "#a9b1b8";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(2.4, -1.4);
    ctx.quadraticCurveTo(4.4, -1.6, 4.6, 2.2 + peck);
    ctx.stroke();
    ctx.fillStyle = "#d8352a";
    ctx.beginPath();
    ctx.arc(4.6, 2.4 + peck, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a3a3a";
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(4.8, 2.9 + peck);
    ctx.lineTo(5.1, 4.2 + peck);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const wing = Math.sin(flap);
  // Far wing.
  ctx.fillStyle = "#7f8890";
  ctx.beginPath();
  ctx.moveTo(-0.5, -0.4);
  ctx.quadraticCurveTo(-1.5, -3 - wing * 3.5, -4.5, -1.5 - wing * 5);
  ctx.quadraticCurveTo(-2, -0.6, 0.8, -0.2);
  ctx.fill();
  // Legs trail behind.
  ctx.strokeStyle = "#c98a8a";
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(-2.4, 0.2);
  ctx.lineTo(-7, 0.6);
  ctx.moveTo(-2.4, 0.5);
  ctx.lineTo(-6.8, 1.1);
  ctx.stroke();
  // Body.
  ctx.fillStyle = "#a7b0b8";
  ctx.beginPath();
  ctx.ellipse(-0.4, 0, 3, 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.strokeStyle = "#b3bbc2";
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(2.2, -0.3);
  ctx.lineTo(5.6, -0.8);
  ctx.stroke();
  ctx.fillStyle = "#d8352a";
  ctx.beginPath();
  ctx.ellipse(6, -0.85, 0.85, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3a3a3a";
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(6.7, -0.8);
  ctx.lineTo(8.1, -0.55);
  ctx.stroke();
  // Near wing with dark flight feathers.
  ctx.fillStyle = "#c5ccd2";
  ctx.beginPath();
  ctx.moveTo(-0.8, -0.3);
  ctx.quadraticCurveTo(0.4, -2.5 - wing * 4, -2.6, -2.2 - wing * 6.5);
  ctx.quadraticCurveTo(-1.6, -0.8, 1.2, 0);
  ctx.fill();
  ctx.fillStyle = "#4f565c";
  ctx.beginPath();
  ctx.moveTo(-2.6, -2.2 - wing * 6.5);
  ctx.lineTo(-1.6, -1.6 - wing * 5);
  ctx.lineTo(-3.4, -1.6 - wing * 5.2);
  ctx.fill();
  ctx.restore();
}

export interface CraneFrame {
  state: CraneState;
  scenery: CraneScenery;
  /** Recent leader heights; followers replay them with a delay. */
  trail: number[];
  particles: Particle[];
  time: number;
  flash: number;
}

export function drawCraneScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: CraneFrame,
) {
  const { state, scenery, trail, particles, time, flash } = frame;
  const scale = height / 100;
  const viewW = width / scale;
  const originX = viewW * LEADER_VIEW_X;
  const palette = palettes[scenery];
  ctx.save();
  ctx.scale(scale, scale);
  drawBackdrop(
    ctx,
    scenery,
    palette,
    state.x,
    viewW,
    Math.min(1, state.x / state.length),
  );
  drawGround(ctx, palette, state, viewW, originX, time);
  drawPowerLines(ctx, state, viewW, originX, time);

  const feeding = state.status === "feeding";
  // Followers fly in a loose echelon behind and below the leader.
  for (let i = state.flock - 1; i >= 1; i--) {
    const delay = Math.min(trail.length - 1, i * 5);
    const ty = trail[trail.length - 1 - delay] ?? state.y;
    const fx = originX - i * 7;
    const fy = feeding
      ? GROUND_Y - 0.5
      : Math.min(
          GROUND_Y - 2,
          ty + (i % 2 ? 2.5 : -1.5) + Math.sin(time * 2 + i) * 0.6,
        );
    drawCrane(ctx, fx, fy, 1.1, time * 9 + i * 0.8, feeding ? "feed" : "fly");
  }
  const blink = state.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  drawCrane(
    ctx,
    originX,
    feeding ? GROUND_Y - 0.5 : state.y,
    1.4,
    time * 9,
    feeding ? "feed" : "fly",
    blink ? 0.35 : 1,
  );

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.45, p.vx, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (flash > 0) {
    ctx.fillStyle = `rgba(200,40,30,${flash * 0.3})`;
    ctx.fillRect(0, 0, viewW, 100);
  }
  ctx.restore();
}

export function viewMetrics(width: number, height: number) {
  const scale = height / 100;
  const viewW = width / scale;
  return { scale, viewW, originX: viewW * LEADER_VIEW_X };
}
