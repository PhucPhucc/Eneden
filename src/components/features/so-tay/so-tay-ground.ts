import { drawGroundTile } from "@/components/features/ranger/ranger-sprites";
import { GROUND_TEXTURES, type GroundTexture } from "@/data/so-tay/sprites";
import { tileAt } from "@/lib/ranger-world";
import { hashNoise } from "@/lib/seeded-random";
import type { TileKind, ZoneMap } from "@/types/ranger";
import type { AreaDefinition, Rect } from "@/types/so-tay";

/**
 * The painted ground of "Sổ Tay Của Ngoại": each tile filled with its
 * texture (anchored to the world, so it does not slide with the camera),
 * softened where two kinds of ground meet, with a dark bank along water.
 * Tiles without a texture (attic walls) keep the M1 drawing.
 */

export type GroundImages = Partial<Record<GroundTexture, HTMLImageElement>>;

/** The texture of a tile kind in this area, or null to draw it in code. */
export function groundTextureOf(
  kind: TileKind,
  area: AreaDefinition,
): GroundTexture | null {
  switch (kind) {
    case "grass":
    case "tree":
    case "meadow":
      return area.indoor ? "san-van" : "co";
    case "path":
    case "station":
      return "duong-dat";
    case "sedge":
      return area.field ?? "dong-nang";
    case "water":
      return "nuoc-kenh";
    case "bridge":
    case "floor":
      return "san-van";
    default:
      return null;
  }
}

/**
 * Which ground spills softly over which at a border: a path over grass,
 * grass over the paddy, everything over water's edge. Planks never spill.
 */
const SPILL_RANK: Partial<Record<GroundTexture, number>> = {
  "nuoc-kenh": 0,
  "ruong-lua": 1,
  "dong-nang": 1,
  co: 2,
  "duong-dat": 3,
};

/** Bands of a soft border, from the edge in: width (tiles) and opacity. */
const SPILL_BANDS = [
  [0.09, 0.5],
  [0.09, 0.28],
  [0.09, 0.12],
] as const;

const patternCache = new WeakMap<
  CanvasRenderingContext2D,
  Map<HTMLImageElement, CanvasPattern>
>();

function patternFor(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
): CanvasPattern | null {
  let byImage = patternCache.get(ctx);
  if (!byImage) {
    byImage = new Map();
    patternCache.set(ctx, byImage);
  }
  let pattern = byImage.get(image);
  if (!pattern) {
    pattern = ctx.createPattern(image, "repeat") ?? undefined;
    if (!pattern) return null;
    byImage.set(image, pattern);
  }
  return pattern;
}

const ready = (image: HTMLImageElement | undefined) =>
  image !== undefined && image.complete && image.naturalWidth > 0;

interface View {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Tile size in pixels and the camera offset, as the renderer uses them. */
  s: number;
  ox: number;
  oy: number;
}

const inRect = (rect: Rect, x: number, y: number) =>
  x >= rect.x &&
  x < rect.x + rect.width &&
  y >= rect.y &&
  y < rect.y + rect.height;

const SIDES = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
] as const;

/**
 * Draws the visible ground. Returns false (drawing nothing) until every
 * texture it needs has loaded, so the caller can fall back to M1 tiles.
 * `pondClarity` fades the dry pond bed (0) into water (1).
 */
export function drawTexturedGround(
  ctx: CanvasRenderingContext2D,
  map: ZoneMap,
  area: AreaDefinition,
  images: GroundImages,
  view: View,
  pondClarity: number,
): boolean {
  const { x0, y0, x1, y1, s, ox, oy } = view;
  const { pond } = area;

  // Every texture needed in view, set to its world-anchored scale.
  const patterns = new Map<GroundTexture, CanvasPattern>();
  const need = (texture: GroundTexture) => {
    if (patterns.has(texture)) return true;
    const image = images[texture];
    if (!ready(image)) return false;
    const pattern = patternFor(ctx, image!);
    if (!pattern) return false;
    const k = (GROUND_TEXTURES[texture].span * s) / image!.naturalWidth;
    pattern.setTransform(new DOMMatrix([k, 0, 0, k, -ox, -oy]));
    patterns.set(texture, pattern);
    return true;
  };
  const textureAt = (x: number, y: number) =>
    groundTextureOf(tileAt(map, x, y), area);
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const texture = textureAt(tx, ty);
      if (texture && !need(texture)) return false;
    }
  }
  if (pond && !need("ao-duc")) return false;

  const px = (tx: number) => tx * s - ox;
  const py = (ty: number) => ty * s - oy;

  // 1. Each tile's own ground.
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const kind = tileAt(map, tx, ty);
      const texture = groundTextureOf(kind, area);
      if (!texture) {
        drawGroundTile(
          ctx,
          kind,
          tileAt(map, tx, ty - 1),
          tx,
          ty,
          px(tx),
          py(ty),
          s,
          tileAt(map, tx, ty + 1),
        );
        continue;
      }
      ctx.fillStyle = patterns.get(texture)!;
      // A hair of overlap hides hairline gaps between tiles.
      ctx.fillRect(px(tx), py(ty), s + 0.5, s + 0.5);
    }
  }

  // 2. The pond: dry cracked mud that water fills in as it is planted.
  if (pond && pondClarity < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - pondClarity;
    ctx.fillStyle = patterns.get("ao-duc")!;
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        if (tileAt(map, tx, ty) === "water" && inRect(pond, tx, ty)) {
          ctx.fillRect(px(tx), py(ty), s + 0.5, s + 0.5);
        }
      }
    }
    ctx.restore();
  }

  // 3. Soft borders: the higher-ranked ground spills a little way over.
  ctx.save();
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const own = textureAt(tx, ty);
      const ownRank = own ? SPILL_RANK[own] : undefined;
      if (ownRank === undefined) continue;
      for (const { dx, dy } of SIDES) {
        const other = textureAt(tx + dx, ty + dy);
        const otherRank = other ? SPILL_RANK[other] : undefined;
        if (otherRank === undefined || otherRank <= ownRank) continue;
        ctx.fillStyle = patterns.get(other!)!;
        // A little wobble per border, so edges do not run ruler-straight.
        const wobble = 0.75 + hashNoise(tx * 5 + dx, ty * 3 + dy) * 0.5;
        let inset = 0;
        for (const [band, alpha] of SPILL_BANDS) {
          const width = band * wobble * s;
          ctx.globalAlpha = alpha;
          if (dy === -1) ctx.fillRect(px(tx), py(ty) + inset, s, width);
          if (dy === 1) {
            ctx.fillRect(px(tx), py(ty) + s - inset - width, s, width);
          }
          if (dx === -1) ctx.fillRect(px(tx) + inset, py(ty), width, s);
          if (dx === 1) {
            ctx.fillRect(px(tx) + s - inset - width, py(ty), width, s);
          }
          inset += width;
        }
      }
    }
  }
  ctx.restore();

  // 4. A shaded bank where land meets water (strongest on the far side).
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      if (tileAt(map, tx, ty) !== "water") continue;
      const top = py(ty);
      const left = px(tx);
      const above = tileAt(map, tx, ty - 1);
      if (above !== "water" && above !== "bridge") {
        const bank = ctx.createLinearGradient(0, top, 0, top + s * 0.28);
        bank.addColorStop(0, "rgba(74, 50, 26, 0.75)");
        bank.addColorStop(0.35, "rgba(74, 50, 26, 0.35)");
        bank.addColorStop(1, "rgba(74, 50, 26, 0)");
        ctx.fillStyle = bank;
        ctx.fillRect(left, top, s + 0.5, s * 0.28);
      }
      for (const dx of [-1, 1] as const) {
        const side = tileAt(map, tx + dx, ty);
        if (side === "water" || side === "bridge") continue;
        const edge = dx === -1 ? left : left + s;
        const shade = ctx.createLinearGradient(
          edge,
          0,
          edge - dx * s * 0.16,
          0,
        );
        shade.addColorStop(0, "rgba(74, 50, 26, 0.45)");
        shade.addColorStop(1, "rgba(74, 50, 26, 0)");
        ctx.fillStyle = shade;
        ctx.fillRect(
          dx === -1 ? left : left + s - s * 0.16,
          top,
          s * 0.16,
          s + 0.5,
        );
      }
    }
  }
  return true;
}

/** The whole area's ground, painted once and copied each frame. */
export interface GroundCache {
  key: string;
  canvas: HTMLCanvasElement;
  /** Cache pixels per screen pixel: below 1 when the area is too big. */
  scale: number;
}

/**
 * Safari refuses canvases over 16,777,216 pixels (4096²), and a big one
 * costs memory on phones: past this, the cache is painted smaller and
 * stretched (soft watercolor textures hide it).
 */
const MAX_CACHE_PIXELS = 16_000_000;

/**
 * Draws the ground from a cache of the whole area, repainting it only when
 * the area, the tile size or the pond changes. Per frame that is one
 * `drawImage` instead of hundreds of pattern fills. Returns false while
 * textures are still loading (nothing drawn; fall back to M1 tiles).
 */
export function drawCachedGround(
  ctx: CanvasRenderingContext2D,
  map: ZoneMap,
  area: AreaDefinition,
  images: GroundImages,
  view: { s: number; ox: number; oy: number; width: number; height: number },
  pondClarity: number,
  holder: { ground?: GroundCache },
): boolean {
  const { s, ox, oy, width, height } = view;
  const fullWidth = map.width * s;
  const fullHeight = map.height * s;
  const key = `${area.id}|${s}|${pondClarity}`;
  let cache = holder.ground;
  if (cache?.key !== key) {
    const scale = Math.min(
      1,
      Math.sqrt(MAX_CACHE_PIXELS / (fullWidth * fullHeight)),
    );
    const canvas = cache?.canvas ?? document.createElement("canvas");
    canvas.width = Math.ceil(fullWidth * scale);
    canvas.height = Math.ceil(fullHeight * scale);
    const painter = canvas.getContext("2d");
    if (!painter) return false;
    painter.setTransform(scale, 0, 0, scale, 0, 0);
    const painted = drawTexturedGround(
      painter,
      map,
      area,
      images,
      { x0: 0, y0: 0, x1: map.width - 1, y1: map.height - 1, s, ox: 0, oy: 0 },
      pondClarity,
    );
    if (!painted) {
      holder.ground = undefined;
      return false;
    }
    cache = { key, canvas, scale };
    holder.ground = cache;
  }

  // Copy only the part on screen, clipped to the area: Safari draws
  // nothing for a source rectangle that runs past the image.
  let left = ox;
  let top = oy;
  let destX = 0;
  let destY = 0;
  if (left < 0) {
    destX = -left;
    left = 0;
  }
  if (top < 0) {
    destY = -top;
    top = 0;
  }
  const copyWidth = Math.min(width - destX, fullWidth - left);
  const copyHeight = Math.min(height - destY, fullHeight - top);
  if (copyWidth <= 0 || copyHeight <= 0) return true;
  const { scale } = cache;
  ctx.drawImage(
    cache.canvas,
    left * scale,
    top * scale,
    copyWidth * scale,
    copyHeight * scale,
    destX,
    destY,
    copyWidth,
    copyHeight,
  );
  return true;
}
