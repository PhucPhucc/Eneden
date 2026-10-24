import { clamp } from "@/lib/math";
import {
  type ActionTarget,
  darkness,
  type Expedition,
  gameHour,
} from "@/lib/ranger-expedition";
import { cameraOrigin, tileAt } from "@/lib/ranger-world";
import { hashNoise } from "@/lib/seeded-random";
import type { ZoneMap } from "@/types/ranger";

import {
  drawCajuput,
  drawGroundTile,
  drawMarker,
  drawRanger,
  drawSedgeBlades,
  drawStandee,
  drawStation,
  drawTrap,
  drawWaterGlint,
  type MarkerIcon,
} from "./ranger-sprites";

export interface RangerImages {
  deer?: HTMLImageElement;
  species: Map<string, HTMLImageElement>;
}

export interface RangerScene {
  expedition: Expedition;
  map: ZoneMap;
  images: RangerImages;
  /** Seconds, for idle animation. */
  time: number;
  target: ActionTarget | null;
  /** 0–1 while the action button is held. */
  hold: number;
  reducedMotion: boolean;
}

/** Offscreen canvas for the night lighting, reused between frames. */
export interface SceneCache {
  light?: HTMLCanvasElement;
}

/**
 * Device pixels per tile: about 10 tiles tall, but never fewer than 9 or
 * more than 18 tiles across, so phones and wide screens both work.
 */
export function tileSize(width: number, height: number): number {
  return Math.round(clamp(height / 10, width / 18, width / 9));
}

const stationAnchors = new WeakMap<ZoneMap, { x: number; y: number }>();

/** Middle of the station's front edge, in tiles. */
function stationAnchor(map: ZoneMap) {
  let anchor = stationAnchors.get(map);
  if (anchor) return anchor;
  let minX = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  map.tiles.forEach((tile, index) => {
    if (tile !== "station") return;
    const x = index % map.width;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, Math.floor(index / map.width));
  });
  anchor = { x: (minX + maxX + 1) / 2, y: maxY + 1 };
  stationAnchors.set(map, anchor);
  return anchor;
}

interface Drawable {
  depth: number;
  draw: () => void;
}

const MARKER_ICON: Record<ActionTarget["kind"], MarkerIcon> = {
  trap: "trap",
  photo: "photo",
  station: "station",
};

export function drawRangerScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: RangerScene,
  cache: SceneCache,
) {
  const { expedition, map, images, time, reducedMotion } = scene;
  const { player } = expedition;
  const s = tileSize(width, height);
  const origin = cameraOrigin(player, width / s, height / s, map);
  const ox = Math.round(origin.x * s);
  const oy = Math.round(origin.y * s);
  const sx = (x: number) => x * s - ox;
  const sy = (y: number) => y * s - oy;
  const motion = reducedMotion ? 0 : time;

  ctx.fillStyle = "#2f5a2a";
  ctx.fillRect(0, 0, width, height);

  // Ground, one tile beyond the view so edges never flicker.
  const x0 = Math.max(0, Math.floor(origin.x) - 1);
  const y0 = Math.max(0, Math.floor(origin.y) - 1);
  const x1 = Math.min(map.width - 1, Math.ceil(origin.x + width / s) + 1);
  const y1 = Math.min(map.height - 1, Math.ceil(origin.y + height / s) + 3);
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const kind = tileAt(map, tx, ty);
      const px = sx(tx);
      const py = sy(ty);
      drawGroundTile(ctx, kind, tileAt(map, tx, ty - 1), tx, ty, px, py, s);
      if (kind === "water" && !reducedMotion) {
        drawWaterGlint(ctx, tx, ty, px, py, s, motion);
      }
    }
  }

  // Everything with height, sorted by where it touches the ground.
  const items: Drawable[] = [];
  const sway = Math.sin(motion * 1.3);
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const kind = tileAt(map, tx, ty);
      if (kind === "tree") {
        const foot = { x: tx + 0.5, y: ty + 0.85 };
        // Trees in front of the ranger fade so the ranger stays visible.
        const hides =
          foot.y > player.y &&
          foot.y - player.y < 2.4 &&
          Math.abs(foot.x - player.x) < 1.1;
        items.push({
          depth: foot.y,
          draw: () =>
            drawCajuput(
              ctx,
              sx(foot.x),
              sy(foot.y),
              s,
              hashNoise(tx, ty * 3),
              hides ? 0.45 : 1,
            ),
        });
      } else if (kind === "sedge") {
        items.push({
          depth: ty + 1,
          draw: () =>
            drawSedgeBlades(
              ctx,
              tx,
              ty,
              sx(tx),
              sy(ty + 1),
              s,
              sway + hashNoise(tx, ty),
            ),
        });
      }
    }
  }

  const station = stationAnchor(map);
  const glow = darkness(gameHour(expedition.elapsed));
  items.push({
    depth: station.y,
    draw: () => drawStation(ctx, sx(station.x), sy(station.y), s, glow),
  });

  for (const trap of expedition.traps) {
    if (!trap.revealed) continue;
    items.push({
      depth: trap.y,
      draw: () => {
        drawTrap(ctx, trap.kind, sx(trap.x), sy(trap.y), s, trap.cleared);
        if (trap.caughtSlug && !trap.cleared) {
          drawStandee(
            ctx,
            images.species.get(trap.caughtSlug),
            sx(trap.x),
            sy(trap.y + 0.05),
            s * 0.85,
            {
              tilt: Math.sin(motion * 9) * 0.05,
            },
          );
        }
      },
    });
  }

  for (const critter of expedition.critters) {
    const fleeing = critter.mood === "flee";
    items.push({
      depth: critter.y,
      draw: () =>
        drawStandee(
          ctx,
          images.species.get(critter.slug),
          sx(critter.x),
          sy(critter.y),
          s * 0.95,
          {
            alpha: critter.fade,
            tilt: fleeing ? Math.sign(critter.target.x - critter.x) * 0.2 : 0,
            lift: fleeing
              ? Math.abs(Math.sin(motion * 14)) * s * 0.12
              : Math.abs(Math.sin(motion * 2 + hashNoise(critter.x, 1) * 6)) *
                s *
                0.03,
          },
        ),
    });
  }

  for (const follower of expedition.followers) {
    items.push({
      depth: follower.y,
      draw: () =>
        drawStandee(
          ctx,
          images.species.get(follower.slug),
          sx(follower.x),
          sy(follower.y),
          s * 0.7,
          {
            lift:
              player.pace > 0
                ? Math.abs(Math.sin(player.stride * 7)) * s * 0.06
                : 0,
            badge: "+",
          },
        ),
    });
  }

  items.push({
    depth: player.y,
    draw: () =>
      drawRanger(
        ctx,
        images.deer,
        sx(player.x),
        sy(player.y),
        s,
        player.facing,
        player.stride,
        player.pace > 0,
      ),
  });

  items.sort((a, b) => a.depth - b.depth);
  for (const item of items) item.draw();

  if (scene.target) {
    const at =
      scene.target.kind === "trap"
        ? { x: scene.target.trap.x, y: scene.target.trap.y - 1.3 }
        : scene.target.kind === "photo"
          ? { x: scene.target.critter.x, y: scene.target.critter.y - 1.6 }
          : { x: station.x, y: station.y - 3.7 };
    drawMarker(
      ctx,
      MARKER_ICON[scene.target.kind],
      sx(at.x),
      sy(at.y),
      s,
      Math.abs(Math.sin(motion * 4)),
      scene.hold,
    );
  }

  drawLighting(ctx, width, height, scene, cache, {
    player: { x: sx(player.x), y: sy(player.y - 0.4) },
    station: { x: sx(station.x), y: sy(station.y - 1.4) },
    s,
  });
}

/** Dawn and dusk tints, then night with the ranger's torch and the station lamp. */
function drawLighting(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: RangerScene,
  cache: SceneCache,
  at: {
    player: { x: number; y: number };
    station: { x: number; y: number };
    s: number;
  },
) {
  const hour = gameHour(scene.expedition.elapsed);
  const warm = Math.max(
    0,
    1 - Math.abs(hour - 18) / 1.5,
    1 - Math.abs(hour - 6) / 1.2,
  );
  if (warm > 0) {
    ctx.fillStyle = `rgba(255, 150, 70, ${warm * 0.16})`;
    ctx.fillRect(0, 0, width, height);
  }

  const dark = darkness(hour);
  if (dark < 0.02) return;
  const light = (cache.light ??= document.createElement("canvas"));
  if (light.width !== width || light.height !== height) {
    light.width = width;
    light.height = height;
  }
  const lctx = light.getContext("2d");
  if (!lctx) return;
  lctx.globalCompositeOperation = "source-over";
  lctx.clearRect(0, 0, width, height);
  lctx.fillStyle = `rgba(14, 22, 52, ${dark})`;
  lctx.fillRect(0, 0, width, height);
  lctx.globalCompositeOperation = "destination-out";
  for (const [point, radius] of [
    [at.player, at.s * 3.4],
    [at.station, at.s * 2.4],
  ] as const) {
    const gradient = lctx.createRadialGradient(
      point.x,
      point.y,
      0,
      point.x,
      point.y,
      radius,
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
    gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.75)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    lctx.fillStyle = gradient;
    lctx.fillRect(point.x - radius, point.y - radius, radius * 2, radius * 2);
  }
  ctx.drawImage(light, 0, 0);
}
