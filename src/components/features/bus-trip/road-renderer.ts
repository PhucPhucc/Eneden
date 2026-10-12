import { BUS_Y, LANE_COUNT, roadItemY, type RoadState } from "@/lib/bus-trip";
import type { BusTripItemKind } from "@/types/bus-trip";

export interface Popup {
  lane: number;
  y: number;
  points: number;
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
}

/**
 * Placeholder tokens until the AI art lands. Food and wrong food share a
 * colour on purpose: telling them apart means reading the label.
 */
const TOKEN: Record<BusTripItemKind, { fill: string; ink: string }> = {
  food: { fill: "#f6d77a", ink: "#3b2a07" },
  "wrong-food": { fill: "#f6d77a", ink: "#3b2a07" },
  trash: { fill: "#c9d3d6", ink: "#1f2a2e" },
  obstacle: { fill: "#4a3f3a", ink: "#fff4e0" },
};

const ready = (image?: HTMLImageElement): image is HTMLImageElement =>
  !!image && image.complete && image.naturalWidth > 0;

export function roadMetrics(width: number, height: number) {
  const roadWidth = Math.min(width * 0.92, height * 0.78);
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

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawRoad(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: RoadScene,
) {
  const { state, sprites } = scene;
  const m = roadMetrics(width, height);
  const unit = height / 100;

  // Verges and tarmac; the road texture scrolls with the distance driven.
  ctx.fillStyle = "#7fb069";
  ctx.fillRect(0, 0, width, height);
  if (ready(sprites.road)) {
    const tile =
      (sprites.road.naturalHeight / sprites.road.naturalWidth) * m.roadWidth;
    const offset = ((state.distance * unit) % tile) - tile;
    for (let y = offset; y < height; y += tile)
      ctx.drawImage(sprites.road, m.left, y, m.roadWidth, tile);
  } else {
    ctx.fillStyle = "#5b5f63";
    ctx.fillRect(m.left, 0, m.roadWidth, height);
    ctx.strokeStyle = "#f4ead5";
    ctx.lineWidth = Math.max(2, unit * 0.6);
    ctx.setLineDash([unit * 6, unit * 6]);
    ctx.lineDashOffset = -state.distance * unit;
    for (let i = 1; i < LANE_COUNT; i++) {
      const x = m.left + m.lane * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = "#e8dcc0";
    ctx.fillRect(m.left - unit, 0, unit, height);
    ctx.fillRect(m.left + m.roadWidth, 0, unit, height);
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
      ctx.drawImage(image, cx - size / 2, cy - size / 2, size, size);
      continue;
    }
    const tone = TOKEN[item.kind];
    ctx.fillStyle = tone.fill;
    ctx.strokeStyle = "#1d1a16";
    ctx.lineWidth = 2;
    const w = m.lane * 0.86;
    const h = size * 0.7;
    roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tone.ink;
    ctx.font = `600 ${Math.max(11, Math.min(h * 0.38, w / 7))}px system-ui, sans-serif`;
    ctx.fillText(scene.names.get(item.itemId) ?? "", cx, cy, w - 8);
  }

  // The bus, with a shake while it is stalled.
  const shake = state.stun > 0 ? Math.sin(state.time * 60) * unit * 0.8 : 0;
  const busX = m.left + m.lane * (state.busX + 0.5) + shake;
  const busY = m.toY(BUS_Y);
  const busW = m.lane * 0.62;
  const busH = unit * 16;
  if (ready(sprites.bus)) {
    ctx.drawImage(sprites.bus, busX - busW / 2, busY - busH / 2, busW, busH);
  } else {
    ctx.fillStyle = "#f2b630";
    ctx.strokeStyle = "#1d1a16";
    ctx.lineWidth = 3;
    roundRect(ctx, busX - busW / 2, busY - busH / 2, busW, busH, busW * 0.18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#cfe8f3";
    roundRect(
      ctx,
      busX - busW * 0.36,
      busY - busH * 0.4,
      busW * 0.72,
      busH * 0.2,
      4,
    );
    ctx.fill();
    ctx.fillStyle = "#1d1a16";
    for (const side of [-1, 1])
      ctx.fillRect(
        busX + side * busW * 0.5 - (side > 0 ? 0 : unit),
        busY - busH * 0.3,
        unit,
        busH * 0.18,
      );
  }

  // Score popups float up from the bus.
  for (const popup of scene.popups) {
    ctx.globalAlpha = Math.max(0, popup.life);
    ctx.font = `800 ${unit * 5}px system-ui, sans-serif`;
    ctx.fillStyle = popup.points >= 0 ? "#14532d" : "#991b1b";
    ctx.strokeStyle = "#fffaf0";
    ctx.lineWidth = 4;
    const text = popup.points >= 0 ? `+${popup.points}` : `${popup.points}`;
    const x = m.laneX(popup.lane);
    const y = m.toY(popup.y);
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }
  ctx.globalAlpha = 1;

  if (scene.flash > 0) {
    ctx.fillStyle = `rgba(185, 28, 28, ${scene.flash * 0.25})`;
    ctx.fillRect(0, 0, width, height);
  }
}
