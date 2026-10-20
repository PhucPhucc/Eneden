import { BUS_Y, LANE_COUNT, roadItemY, type RoadState } from "@/lib/bus-trip";
import { hashNoise, stringSeededRandom } from "@/lib/seeded-random";
import type { BusTripItemKind } from "@/types/bus-trip";

export interface Popup {
  lane: number;
  y: number;
  points: number;
  kind: BusTripItemKind;
  /** Food streak after this pick-up; 2 or more shows the combo chip. */
  streak: number;
  life: number;
}

export interface RoadSprites {
  bus?: HTMLImageElement;
  road?: HTMLImageElement;
  items: Map<string, HTMLImageElement>;
}

export interface RoadScene {
  state: RoadState;
  /** Item id → display name, drawn on placeholder tokens. */
  names: Map<string, string>;
  sprites: RoadSprites;
  popups: Popup[];
  flash: number;
  /** CSS font family for canvas text (the trip's Inter). */
  font: string;
  /** Reduced motion: no drifting leaves, sparkles or shake. */
  calm: boolean;
}

/** The trip palette, as canvas colours (see `--color-trip-*` in globals.css). */
const INK = "#49301f";
const CREAM = "#fffcf5";
const SUN = "#ffe29a";
const GOOD = "#278347";
const BAD = "#c73632";
const ASPHALT = "#354440";

/**
 * Placeholder tokens until the item art lands. Food and wrong food share a
 * look on purpose: telling them apart means reading the label.
 */
const TOKEN: Record<
  BusTripItemKind,
  { fill: string; edge: string; ink: string; badge: string }
> = {
  food: { fill: CREAM, edge: INK, ink: INK, badge: SUN },
  "wrong-food": { fill: CREAM, edge: INK, ink: INK, badge: SUN },
  trash: { fill: "#dfe6e6", edge: "#3d4b4f", ink: "#1f2a2e", badge: "#b9c6c9" },
  obstacle: { fill: "#5b4334", edge: "#2c1d13", ink: "#fff4e0", badge: SUN },
};

const ready = (image?: HTMLImageElement): image is HTMLImageElement =>
  !!image && image.complete && image.naturalWidth > 0;

export function roadMetrics(width: number, height: number) {
  // Narrower than the canvas so the verges show on a phone too; lanes are
  // counted in world units, so this only changes the picture.
  const roadWidth = Math.min(width * 0.76, height * 0.62);
  const left = (width - roadWidth) / 2;
  const lane = roadWidth / LANE_COUNT;
  return {
    left,
    roadWidth,
    lane,
    laneX: (index: number) => left + lane * (index + 0.5),
    toY: (y: number) => (y / 100) * height,
    token: Math.min(lane * 0.62, height * 0.11),
  };
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rotation = 0,
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/**
 * One screen-tall strip of roadside: bushes, ferns, palms, flowers and
 * rocks, painted once and scrolled. `x` grows away from the road. Shapes
 * near the top and bottom are drawn twice so the strip tiles seamlessly.
 */
function paintVerge(w: number, h: number, seed: string) {
  const canvas = canvasOf(w, h);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const roll = stringSeededRandom(seed);
  const u = h / 100;
  const wrap = (y: number, draw: (y: number) => void) => {
    draw(y);
    if (y < h * 0.2) draw(y + h);
    if (y > h * 0.8) draw(y - h);
  };

  const ground = ctx.createLinearGradient(0, 0, w, 0);
  ground.addColorStop(0, "#7cb366");
  ground.addColorStop(1, "#4d8a48");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, w, h);

  // Grass blades.
  ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = roll() * w;
    const y = roll() * h;
    ctx.strokeStyle = roll() < 0.5 ? "#9cc77a" : "#3f7a3f";
    ctx.lineWidth = Math.max(1, u * 0.25);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (roll() - 0.5) * u, y - u * (0.8 + roll()));
    ctx.stroke();
  }

  // Pebbles and rocks along the kerb.
  for (let i = 0; i < 4; i++) {
    const x = w * (0.08 + roll() * 0.25);
    const r = u * (0.8 + roll() * 1.2);
    wrap(roll() * h, (y) => {
      ellipse(
        ctx,
        x + r * 0.2,
        y + r * 0.3,
        r,
        r * 0.7,
        "rgb(30 50 30 / 0.25)",
      );
      ellipse(ctx, x, y, r, r * 0.72, "#a39a8c");
      ellipse(ctx, x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.25, "#c9c0b1");
    });
  }

  // Ferns: a curved rib with paired leaflets.
  for (let i = 0; i < 5; i++) {
    const x = w * (0.2 + roll() * 0.6);
    const angle = roll() * Math.PI * 2;
    const len = u * (4 + roll() * 3);
    wrap(roll() * h, (y) => {
      ctx.save();
      ctx.translate(x, y);
      for (let f = 0; f < 4; f++) {
        ctx.rotate(Math.PI / 2 + (roll() - 0.5) * 0.3);
        ctx.save();
        ctx.rotate(angle);
        ctx.strokeStyle = "#2f6b3a";
        ctx.lineWidth = Math.max(1, u * 0.2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.5, -len * 0.15, len, 0);
        ctx.stroke();
        for (let s = 1; s < 6; s++) {
          const px = (len * s) / 6;
          const size = u * 0.9 * (1 - s / 8);
          ellipse(ctx, px, -size * 0.7, size, size * 0.38, "#4f9447", -0.6);
          ellipse(ctx, px, size * 0.7, size, size * 0.38, "#4f9447", 0.6);
        }
        ctx.restore();
      }
      ctx.restore();
    });
  }

  // Bushes: clustered blobs with a sunlit top-left.
  const greens = ["#2f6b3a", "#3f8247", "#5a9a4f"];
  for (let i = 0; i < 7; i++) {
    const x = w * (0.25 + roll() * 0.75);
    const size = u * (2.2 + roll() * 2.2);
    const blobs = Array.from({ length: 4 }, () => ({
      dx: (roll() - 0.5) * size * 1.6,
      dy: (roll() - 0.5) * size * 1.4,
      r: size * (0.55 + roll() * 0.45),
      tone: greens[Math.floor(roll() * greens.length)],
    }));
    wrap(roll() * h, (y) => {
      for (const b of blobs)
        ellipse(
          ctx,
          x + b.dx + size * 0.25,
          y + b.dy + size * 0.35,
          b.r,
          b.r,
          "rgb(20 45 25 / 0.25)",
        );
      for (const b of blobs) ellipse(ctx, x + b.dx, y + b.dy, b.r, b.r, b.tone);
      for (const b of blobs)
        ellipse(
          ctx,
          x + b.dx - b.r * 0.3,
          y + b.dy - b.r * 0.3,
          b.r * 0.35,
          b.r * 0.3,
          "rgb(190 225 150 / 0.35)",
        );
    });
  }

  // Palms from above: a star of fronds, set away from the road.
  for (let i = 0; i < 3; i++) {
    const x = w * (0.55 + roll() * 0.45);
    const r = Math.min(u * (7 + roll() * 3), w * 0.9);
    const turn = roll() * Math.PI;
    wrap(((i + roll() * 0.6) / 3) * h, (y) => {
      ellipse(
        ctx,
        x + r * 0.25,
        y + r * 0.3,
        r * 0.9,
        r * 0.8,
        "rgb(20 45 25 / 0.22)",
      );
      for (let f = 0; f < 7; f++) {
        const a = turn + (f / 7) * Math.PI * 2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.fillStyle = f % 2 ? "#3c7d3e" : "#4f9a46";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.5, -r * 0.28, r, 0);
        ctx.quadraticCurveTo(r * 0.5, r * 0.18, 0, 0);
        ctx.fill();
        ctx.strokeStyle = "rgb(220 240 190 / 0.45)";
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.5, -r * 0.06, r * 0.95, 0);
        ctx.stroke();
        ctx.restore();
      }
      ellipse(ctx, x, y, r * 0.12, r * 0.12, "#8a6a46");
    });
  }

  // Wildflowers.
  const petals = ["#fffdf6", "#ffd36a", "#f4a6a0"];
  for (let i = 0; i < 16; i++) {
    const x = roll() * w;
    const r = u * (0.35 + roll() * 0.25);
    const tone = petals[Math.floor(roll() * petals.length)];
    wrap(roll() * h, (y) => {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r, r, tone);
      }
      ellipse(ctx, x, y, r * 0.6, r * 0.6, "#eba83b");
    });
  }
  return canvas;
}

/** Asphalt with a little grain and a few tar patches. */
function paintAsphalt(w: number, h: number) {
  const canvas = canvasOf(w, h);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const roll = stringSeededRandom("asphalt");
  const u = h / 100;
  ctx.fillStyle = ASPHALT;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    const x = roll() * w;
    const y = h * (0.15 + roll() * 0.7);
    ellipse(
      ctx,
      x,
      y,
      u * (3 + roll() * 4),
      u * (1.5 + roll() * 2),
      "rgb(20 30 28 / 0.22)",
      roll(),
    );
  }
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle =
      roll() < 0.5 ? "rgb(255 255 255 / 0.07)" : "rgb(0 0 0 / 0.12)";
    const size = Math.max(1, u * 0.22 * (0.5 + roll()));
    ctx.fillRect(roll() * w, roll() * h, size, size);
  }
  return canvas;
}

interface Tiles {
  key: string;
  left: HTMLCanvasElement;
  right: HTMLCanvasElement;
  asphalt: HTMLCanvasElement;
}

let tiles: Tiles | null = null;

/** Painted once per canvas size, not per frame. */
function tilesFor(verge: number, road: number, height: number) {
  const key = `${Math.round(verge)}:${Math.round(road)}:${Math.round(height)}`;
  if (tiles?.key !== key)
    tiles = {
      key,
      left: paintVerge(verge, height, "verge-left"),
      right: paintVerge(verge, height, "verge-right"),
      asphalt: paintAsphalt(road, height),
    };
  return tiles;
}

/** Draws a screen-tall tile twice so it scrolls down without a seam. */
function scrollTile(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  w: number,
  tile: number,
  scroll: number,
  height: number,
) {
  const offset = (scroll % tile) - tile;
  for (let y = offset; y < height; y += tile)
    ctx.drawImage(image, x, y, w, tile);
}

function drawToken(
  ctx: CanvasRenderingContext2D,
  kind: BusTripItemKind,
  label: string,
  cx: number,
  cy: number,
  w: number,
  h: number,
  font: string,
) {
  const tone = TOKEN[kind];
  const left = cx - w / 2;
  const top = cy - h / 2;
  ctx.fillStyle = tone.fill;
  ctx.strokeStyle = tone.edge;
  ctx.lineWidth = Math.max(1.5, h * 0.06);
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  // A sticker on the corner says what kind of thing it is, but food and
  // wrong food wear the same one.
  const r = h * 0.3;
  const bx = left + r * 0.7;
  const by = top + r * 0.2;
  ctx.fillStyle = tone.badge;
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1, h * 0.045);
  ctx.stroke();
  if (kind === "trash") {
    // A bottle.
    ctx.fillStyle = "#5d6f74";
    ctx.beginPath();
    ctx.roundRect(bx - r * 0.3, by - r * 0.25, r * 0.6, r * 0.85, r * 0.15);
    ctx.fill();
    ctx.fillRect(bx - r * 0.13, by - r * 0.6, r * 0.26, r * 0.4);
  } else if (kind === "obstacle") {
    // A rock.
    ctx.fillStyle = "#8f8578";
    ctx.beginPath();
    ctx.moveTo(bx - r * 0.65, by + r * 0.45);
    ctx.lineTo(bx - r * 0.4, by - r * 0.25);
    ctx.lineTo(bx + r * 0.05, by - r * 0.5);
    ctx.lineTo(bx + r * 0.6, by - r * 0.05);
    ctx.lineTo(bx + r * 0.6, by + r * 0.45);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, bx - r * 0.15, by - r * 0.15, r * 0.22, r * 0.12, "#c4bbae");
  } else {
    // A leaf.
    ctx.fillStyle = "#347b49";
    ctx.beginPath();
    ctx.moveTo(bx - r * 0.55, by + r * 0.5);
    ctx.quadraticCurveTo(
      bx - r * 0.6,
      by - r * 0.55,
      bx + r * 0.55,
      by - r * 0.55,
    );
    ctx.quadraticCurveTo(
      bx + r * 0.5,
      by + r * 0.45,
      bx - r * 0.55,
      by + r * 0.5,
    );
    ctx.fill();
  }

  ctx.fillStyle = tone.ink;
  ctx.font = `700 ${h * 0.36}px ${font}`;
  ctx.fillText(label, cx + h * 0.08, cy + h * 0.02, w - h * 0.6);
}

/** The Eneden bus from above, front up, when no sprite is set. */
function drawBusShape(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const x = -w / 2;
  const y = -h / 2;
  ctx.fillStyle = "#2a2522";
  for (const wy of [0.2, 0.74])
    for (const side of [-1, 1])
      ctx.fillRect(
        side < 0 ? x - w * 0.06 : x + w * 0.92,
        y + h * wy,
        w * 0.14,
        h * 0.12,
      );
  ctx.fillStyle = "#f2b630";
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2, w * 0.05);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, w * 0.22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffd36a";
  ctx.beginPath();
  ctx.roundRect(x + w * 0.12, y + h * 0.2, w * 0.76, h * 0.66, w * 0.14);
  ctx.fill();
  ctx.fillStyle = "#2f7041";
  ctx.fillRect(-w * 0.1, y + h * 0.24, w * 0.2, h * 0.58);
  ctx.fillStyle = "#bfe1ec";
  ctx.beginPath();
  ctx.roundRect(x + w * 0.12, y + h * 0.05, w * 0.76, h * 0.12, w * 0.08);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x + w * 0.22, y + h * 0.9, w * 0.56, h * 0.05, w * 0.04);
  ctx.fill();
  ctx.fillStyle = INK;
  for (const side of [-1, 1])
    ctx.fillRect(
      side < 0 ? x - w * 0.1 : x + w,
      y + h * 0.08,
      w * 0.1,
      h * 0.04,
    );
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawPopup(
  ctx: CanvasRenderingContext2D,
  popup: Popup,
  x: number,
  y: number,
  u: number,
  font: string,
  calm: boolean,
) {
  const age = 1 - popup.life;
  const good = popup.points >= 0;
  ctx.globalAlpha = Math.min(1, popup.life * 2);

  if (good && !calm)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      const dist = u * (3 + age * 9);
      ctx.fillStyle = i % 2 ? SUN : "#ffffff";
      drawSparkle(
        ctx,
        x + Math.cos(a) * dist,
        y + u * 3 + Math.sin(a) * dist,
        u * (1.1 - age * 0.6),
      );
    }

  // Pops in a little oversized, then settles.
  const scale = calm
    ? 1
    : age < 0.12
      ? 0.6 + (age / 0.12) * 0.5
      : Math.max(1, 1.1 - (age - 0.12) * 1.2);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const text = good ? `+${popup.points}` : `${popup.points}`;
  ctx.font = `800 ${u * 4.2}px ${font}`;
  const pw = ctx.measureText(text).width + u * 3.6;
  const ph = u * 6;
  ctx.fillStyle = good ? GOOD : BAD;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = u * 0.5;
  ctx.beginPath();
  ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.fillText(text, 0, u * 0.2);
  if (popup.kind === "food" && popup.streak >= 2) {
    const combo = `×${popup.streak}`;
    ctx.font = `800 ${u * 2.8}px ${font}`;
    const cw = ctx.measureText(combo).width + u * 2.2;
    const ch = u * 4;
    const cx = pw / 2 + cw * 0.3;
    const cy = -ph * 0.55;
    ctx.fillStyle = SUN;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, u * 0.3);
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, ch / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText(combo, cx, cy + u * 0.15);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawRoad(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: RoadScene,
) {
  const { state, sprites, font, calm } = scene;
  const m = roadMetrics(width, height);
  const u = height / 100;
  // Everything on the ground scrolls with the distance driven.
  const scroll = state.distance * u;
  const t = tilesFor(m.left, m.roadWidth, height);

  // Verges; the left strip is mirrored so both grow away from the road.
  if (m.left >= 2) {
    ctx.save();
    ctx.translate(m.left, 0);
    ctx.scale(-1, 1);
    scrollTile(ctx, t.left, 0, m.left, height, scroll, height);
    ctx.restore();
    scrollTile(
      ctx,
      t.right,
      m.left + m.roadWidth,
      m.left,
      height,
      scroll,
      height,
    );
  }

  // Tarmac.
  if (ready(sprites.road)) {
    const tile =
      (sprites.road.naturalHeight / sprites.road.naturalWidth) * m.roadWidth;
    scrollTile(ctx, sprites.road, m.left, m.roadWidth, tile, scroll, height);
  } else {
    scrollTile(ctx, t.asphalt, m.left, m.roadWidth, height, scroll, height);
    ctx.strokeStyle = "rgb(255 252 240 / 0.85)";
    ctx.lineWidth = Math.max(2, u * 0.7);
    ctx.lineCap = "round";
    ctx.setLineDash([u * 6, u * 5]);
    ctx.lineDashOffset = -scroll;
    for (let i = 1; i < LANE_COUNT; i++) {
      const x = m.left + m.lane * i;
      ctx.beginPath();
      ctx.moveTo(x, -u * 6);
      ctx.lineTo(x, height + u * 6);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineCap = "butt";
  }
  // Kerbs, with the trees' shade falling on the edges of the tarmac.
  const shade = m.roadWidth * 0.09;
  for (const [x, dir] of [
    [m.left, 1],
    [m.left + m.roadWidth, -1],
  ] as const) {
    const gradient = ctx.createLinearGradient(x, 0, x + shade * dir, 0);
    gradient.addColorStop(0, "rgb(12 24 18 / 0.35)");
    gradient.addColorStop(1, "rgb(12 24 18 / 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(dir > 0 ? x : x - shade, 0, shade, height);
    ctx.fillStyle = "#efe3c6";
    ctx.fillRect(dir > 0 ? x - u * 0.8 : x, 0, u * 0.8, height);
  }

  // Items on the road.
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const item of state.items) {
    if (item.taken) continue;
    const y = roadItemY(item, state);
    if (y < -12 || y > 112) continue;
    const cx = m.laneX(item.lane);
    const cy = m.toY(y);
    const size = m.token;
    const image = sprites.items.get(item.itemId);
    if (ready(image)) {
      ellipse(
        ctx,
        cx + size * 0.06,
        cy + size * 0.42,
        size * 0.38,
        size * 0.12,
        "rgb(10 20 15 / 0.3)",
      );
      ctx.drawImage(image, cx - size / 2, cy - size / 2, size, size);
      continue;
    }
    const w = m.lane * 0.86;
    const h = size * 0.7;
    ellipse(
      ctx,
      cx + h * 0.08,
      cy + h * 0.5,
      w * 0.44,
      h * 0.2,
      "rgb(10 20 15 / 0.32)",
    );
    drawToken(
      ctx,
      item.kind,
      scene.names.get(item.itemId) ?? "",
      cx,
      cy,
      w,
      h,
      font,
    );
  }

  // The bus leans into a lane change and shakes while it is stalled.
  const shake =
    state.stun > 0 && !calm ? Math.sin(state.time * 60) * u * 0.8 : 0;
  const busX = m.left + m.lane * (state.busX + 0.5) + shake;
  const busY = m.toY(BUS_Y);
  const busW = m.lane * 0.62;
  const busH = u * 16;
  const lean = calm ? 0 : (state.targetLane - state.busX) * 0.14;
  ellipse(
    ctx,
    busX + busW * 0.12,
    busY + busH * 0.08,
    busW * 0.62,
    busH * 0.54,
    "rgb(10 20 15 / 0.35)",
  );
  ctx.save();
  ctx.translate(busX, busY);
  ctx.rotate(lean);
  if (ready(sprites.bus))
    ctx.drawImage(sprites.bus, -busW / 2, -busH / 2, busW, busH);
  else drawBusShape(ctx, busW, busH);
  ctx.restore();

  // A red ring around the bus after a bad pick-up.
  if (scene.flash > 0) {
    ctx.strokeStyle = `rgb(199 54 50 / ${scene.flash})`;
    ctx.lineWidth = u * 0.8;
    ctx.beginPath();
    ctx.ellipse(
      busX,
      busY,
      busW * (1.3 - scene.flash * 0.4),
      busH * (0.85 - scene.flash * 0.2),
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  // Leaves drifting across the road.
  if (!calm)
    for (let i = 0; i < 8; i++) {
      const span = height + u * 10;
      const speed = 0.55 + hashNoise(i, 2) * 0.4;
      const y =
        ((hashNoise(i, 1) * span + scroll * speed + state.time * u * 3) %
          span) -
        u * 5;
      const x =
        hashNoise(i, 3) * width + Math.sin(state.time * 1.3 + i) * u * 2;
      ctx.globalAlpha = 0.75;
      ellipse(
        ctx,
        x,
        y,
        u * 1.1,
        u * 0.5,
        ["#8fbf6a", "#e9b949", "#6fa35a"][i % 3],
        state.time * (i % 2 ? 1.4 : -1.1) + i,
      );
      ctx.globalAlpha = 1;
    }

  // Haze up the road for depth, and a little weight at the bottom.
  const haze = ctx.createLinearGradient(0, 0, 0, height * 0.24);
  haze.addColorStop(0, "rgb(255 248 233 / 0.32)");
  haze.addColorStop(1, "rgb(255 248 233 / 0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, width, height * 0.24);
  const floor = ctx.createLinearGradient(0, height * 0.86, 0, height);
  floor.addColorStop(0, "rgb(12 24 18 / 0)");
  floor.addColorStop(1, "rgb(12 24 18 / 0.2)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, height * 0.86, width, height * 0.14);

  // Score popups float up from the bus.
  for (const popup of scene.popups)
    drawPopup(ctx, popup, m.laneX(popup.lane), m.toY(popup.y), u, font, calm);

  if (scene.flash > 0) {
    const r = Math.max(width, height) * 0.75;
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      r * 0.45,
      width / 2,
      height / 2,
      r,
    );
    vignette.addColorStop(0, "rgb(199 54 50 / 0)");
    vignette.addColorStop(1, `rgb(199 54 50 / ${scene.flash * 0.45})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }
}
