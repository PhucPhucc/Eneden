import { contains } from "@/lib/animal-games";
import type { PhotoSafariConfig, Point, Rect, SafariBird } from "@/types/game";

export interface Camera extends Point {
  zoom: number;
}
export interface Viewport {
  width: number;
  height: number;
}
export interface BirdState extends Point {
  id: string;
  target: number;
  angle: number;
  mode: "calm" | "fleeing";
  scareTime: number;
  calmTime: number;
  restTime: number;
  fleeTarget: Point | null;
  photographed: boolean;
}
export type ShotStatus =
  "search" | "far" | "close" | "framing" | "scared" | "already" | "ready";
export interface Shot {
  status: ShotStatus;
  bird?: BirdState;
}
export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export function fitScale(config: Viewport, viewport: Viewport) {
  return Math.min(
    viewport.width / config.width,
    viewport.height / config.height,
  );
}
export function worldToScreen(
  p: Point,
  camera: Camera,
  viewport: Viewport,
  world: Viewport,
): Point {
  const scale = fitScale(world, viewport) * camera.zoom;
  return {
    x: (p.x - camera.x) * scale + viewport.width / 2,
    y: (p.y - camera.y) * scale + viewport.height / 2,
  };
}
export function screenToWorld(
  p: Point,
  camera: Camera,
  viewport: Viewport,
  world: Viewport,
): Point {
  const scale = fitScale(world, viewport) * camera.zoom;
  return {
    x: (p.x - viewport.width / 2) / scale + camera.x,
    y: (p.y - viewport.height / 2) / scale + camera.y,
  };
}
export function boundCamera(
  camera: Camera,
  viewport: Viewport,
  world: Viewport,
): Camera {
  const zoom = clamp(camera.zoom, 1, 24);
  const scale = fitScale(world, viewport) * zoom;
  // Permit centering edge subjects on touch devices. At least the camera center
  // remains on the map; axes that still fit entirely remain centered.
  return {
    zoom,
    x:
      world.width * scale <= viewport.width
        ? world.width / 2
        : clamp(camera.x, 0, world.width),
    y:
      world.height * scale <= viewport.height
        ? world.height / 2
        : clamp(camera.y, 0, world.height),
  };
}
export function zoomCamera(
  camera: Camera,
  factor: number,
  anchor: Point,
  viewport: Viewport,
  world: Viewport,
): Camera {
  const before = screenToWorld(anchor, camera, viewport, world);
  const next = { ...camera, zoom: clamp(camera.zoom * factor, 1, 24) };
  const after = screenToWorld(anchor, next, viewport, world);
  return boundCamera(
    { ...next, x: next.x + before.x - after.x, y: next.y + before.y - after.y },
    viewport,
    world,
  );
}
export function frameRect(center: Point, viewport: Viewport): Rect {
  const width = Math.min(280, viewport.width * 0.65, viewport.height * 1.05);
  const height = (width * 2) / 3;
  return {
    x: clamp(center.x, width / 2, viewport.width - width / 2) - width / 2,
    y: clamp(center.y, height / 2, viewport.height - height / 2) - height / 2,
    width,
    height,
  };
}
export function birdRect(
  bird: BirdState,
  config: PhotoSafariConfig,
  camera: Camera,
  viewport: Viewport,
): Rect {
  const p = worldToScreen(bird, camera, viewport, config);
  const scale = fitScale(config, viewport) * camera.zoom;
  const sine = Math.abs(Math.sin(bird.angle)),
    cosine = Math.abs(Math.cos(bird.angle));
  const width = (config.birdWidth * cosine + config.birdHeight * sine) * scale;
  const height = (config.birdWidth * sine + config.birdHeight * cosine) * scale;
  return { x: p.x - width / 2, y: p.y - height / 2, width, height };
}
export function intersects(a: Rect, b: Rect): boolean {
  return (
    a.x <= b.x + b.width &&
    a.x + a.width >= b.x &&
    a.y <= b.y + b.height &&
    a.y + a.height >= b.y
  );
}
export function birdShot(
  bird: BirdState,
  config: PhotoSafariConfig,
  camera: Camera,
  viewport: Viewport,
  frame: Rect,
): ShotStatus {
  const bounds = birdRect(bird, config, camera, viewport);
  if (!intersects(bounds, frame)) return "search";
  const ratio =
    (config.birdHeight * fitScale(config, viewport) * camera.zoom) /
    frame.height;
  if (ratio > config.maxRatio) return "close";
  if (bird.mode !== "calm") return "scared";
  if (bird.photographed) return "already";
  if (ratio < config.minRatio) return "far";
  if (
    !contains(frame, bounds) ||
    !contains(frame, {
      x: bounds.x + bounds.width,
      y: bounds.y + bounds.height,
    })
  )
    return "framing";
  return "ready";
}
export function evaluateShot(
  birds: BirdState[],
  config: PhotoSafariConfig,
  camera: Camera,
  viewport: Viewport,
  frame: Rect,
): Shot {
  const center = {
    x: frame.x + frame.width / 2,
    y: frame.y + frame.height / 2,
  };
  const candidates = birds
    .map((bird) => ({
      bird,
      status: birdShot(bird, config, camera, viewport, frame),
    }))
    .filter((s) => s.status !== "search")
    .sort(
      (a, b) =>
        distance(worldToScreen(a.bird, camera, viewport, config), center) -
        distance(worldToScreen(b.bird, camera, viewport, config), center),
    );
  return (
    candidates.find((s) => s.status === "ready") ??
    candidates.find((s) => !s.bird.photographed) ??
    candidates[0] ?? { status: "search" }
  );
}
export function createBirds(
  config: PhotoSafariConfig,
  random: () => number = Math.random,
): BirdState[] {
  return config.birds.map((definition) => {
    const start = Math.floor(
      clamp(random(), 0, 0.99999) * definition.path.length,
    );
    const a = definition.path[start],
      target = (start + 1) % definition.path.length,
      b = definition.path[target];
    const t = random();
    return {
      id: definition.id,
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      target,
      angle: Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2,
      mode: "calm",
      scareTime: 0,
      calmTime: 0,
      restTime: random() * 2,
      fleeTarget: null,
      photographed: false,
    };
  });
}
function move(
  bird: BirdState,
  target: Point,
  speed: number,
  dt: number,
): boolean {
  const d = distance(bird, target);
  if (d < 0.01) return true;
  bird.angle = Math.atan2(target.y - bird.y, target.x - bird.x) + Math.PI / 2;
  const step = Math.min(d, speed * dt);
  bird.x += ((target.x - bird.x) / d) * step;
  bird.y += ((target.y - bird.y) / d) * step;
  return step === d;
}
function fleePoint(
  bird: BirdState,
  definition: SafariBird,
  config: PhotoSafariConfig,
  center: Point,
): Point {
  const zone = config.zones.find((z) => z.id === definition.zoneId)!;
  const padding = Math.hypot(config.birdWidth, config.birdHeight) / 2;
  const d = distance(bird, center);
  const dx = d > 1 ? (bird.x - center.x) / d : Math.cos(bird.angle);
  const dy = d > 1 ? (bird.y - center.y) / d : Math.sin(bird.angle);
  const target = {
    x: clamp(
      bird.x + dx * 140,
      zone.x + padding,
      zone.x + zone.width - padding,
    ),
    y: clamp(
      bird.y + dy * 140,
      zone.y + padding,
      zone.y + zone.height - padding,
    ),
  };
  // At a habitat edge, retreat along a valid path instead of getting stuck.
  return distance(bird, target) > 20
    ? target
    : [...definition.path].sort(
        (a, b) => distance(b, center) - distance(a, center),
      )[0];
}
/** Mutates only the ephemeral simulation, never persisted user progress. dt is active seconds. */
export function tickBirds(
  birds: BirdState[],
  config: PhotoSafariConfig,
  camera: Camera,
  viewport: Viewport,
  frame: Rect,
  dt: number,
  paused = false,
): void {
  if (paused) return;
  const center = screenToWorld(
    { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 },
    camera,
    viewport,
    config,
  );
  for (const bird of birds) {
    const definition = config.birds.find((b) => b.id === bird.id)!;
    const close = birdShot(bird, config, camera, viewport, frame) === "close";
    bird.scareTime = close ? bird.scareTime + dt : 0;
    if (bird.mode === "calm" && bird.scareTime >= config.scareDelay) {
      bird.mode = "fleeing";
      bird.calmTime = 0;
      bird.fleeTarget = fleePoint(bird, definition, config, center);
    }
    if (bird.mode === "fleeing") {
      bird.calmTime = close ? 0 : bird.calmTime + dt;
      if (bird.fleeTarget) move(bird, bird.fleeTarget, config.fleeSpeed, dt);
      if (bird.calmTime >= config.calmDelay) {
        bird.mode = "calm";
        bird.scareTime = 0;
        bird.fleeTarget = null;
        bird.restTime = 1;
      }
    } else if (bird.restTime > 0) {
      bird.restTime = Math.max(0, bird.restTime - dt);
    } else if (move(bird, definition.path[bird.target], config.walkSpeed, dt)) {
      bird.target = (bird.target + 1) % definition.path.length;
      bird.restTime = 2;
    }
  }
}
export function recordShot(birds: BirdState[], shot: Shot): boolean {
  if (shot.status !== "ready" || !shot.bird) return false;
  const bird = birds.find((b) => b.id === shot.bird?.id);
  if (!bird || bird.photographed) return false;
  bird.photographed = true;
  return true;
}
export const isSafariComplete = (birds: BirdState[]) =>
  birds.length > 0 && birds.every((bird) => bird.photographed);
