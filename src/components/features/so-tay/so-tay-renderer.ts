import {
  drawCajuput,
  drawGroundTile,
  drawMarker,
  drawRanger,
  drawSedgeBlades,
  drawStandee,
  drawWaterGlint,
} from "@/components/features/ranger/ranger-sprites";
import {
  BIRD_ART,
  type BirdPose,
  BOAT_ART,
  BUILDING_ART,
  CRANE_DANCE,
  HAMMOCK_ART,
  PERSON_ART,
  PLANT_ART,
  PROP_ART,
  TREE_ART,
  TU_BOAT_ART,
} from "@/data/so-tay/sprites";
import { clamp, smoothstep } from "@/lib/math";
import { cameraOrigin, distance, tileAt } from "@/lib/ranger-world";
import { hashNoise } from "@/lib/seeded-random";
import type { CutsceneFrame } from "@/lib/so-tay-cutscene";
import { trailDots } from "@/lib/so-tay-guide";
import type { WorldState, WorldTarget } from "@/lib/so-tay-world";
import type { Facing, Vec, ZoneMap } from "@/types/ranger";
import type {
  AreaDefinition,
  AreaExit,
  Rect,
  WorldThing,
} from "@/types/so-tay";

import {
  drawCachedGround,
  type GroundCache,
  type GroundImages,
} from "./so-tay-ground";
import {
  drawAfternoonLight,
  drawAtticWindow,
  drawCallWaves,
  drawChest,
  drawCrates,
  drawEdi,
  drawFarmer,
  drawFigure,
  drawGuideArrow,
  drawGuideDot,
  drawHatch,
  drawHouse,
  drawHut,
  drawIndoorLight,
  drawLadder,
  drawLilyPads,
  drawMurk,
  drawNestRing,
  drawNet,
  drawPenFence,
  drawPlotStake,
  drawPowerPole,
  drawPowerWires,
  drawReleaseStake,
  drawSampan,
  drawSampanCargo,
  drawSeedlingClump,
  drawShelf,
  drawShells,
} from "./so-tay-sprites";

/**
 * Device pixels per tile: about 10 tiles tall, but never fewer than 9 or
 * more than 18 tiles across, so phones and wide screens both work.
 */
export function tileSize(width: number, height: number): number {
  return Math.round(clamp(height / 10, width / 18, width / 9));
}

export type UtView = "truoc" | "nghieng" | "sau";

export interface SoTayImages {
  /** Mascot directions sheet, for Edi. */
  deer?: HTMLImageElement;
  ut: Partial<Record<UtView, HTMLImageElement>>;
  ongHammock?: HTMLImageElement;
  /** Photos of the flocks' species by slug, shown as M1 paper standees. */
  birds: Map<string, HTMLImageElement>;
  /** World sprites by name (`data/so-tay/sprites.ts`); photos stand in. */
  sprites: Map<string, HTMLImageElement>;
  /** Painted ground textures; until they load, M1 tiles are drawn. */
  ground: GroundImages;
}

export interface SoTayScene {
  area: AreaDefinition;
  map: ZoneMap;
  state: WorldState;
  /** Things in this area. */
  things: readonly WorldThing[];
  /** Exits open right now, marked on the ground. */
  exits: readonly AreaExit[];
  /** Things with an open beat get a "!" over them. */
  questThings: ReadonlySet<string>;
  /** Things used up: the chest once open, seedlings pulled, plots planted. */
  emptied: ReadonlySet<string>;
  /** 0 murky to 1 clear: how much of the area's pond is planted. */
  pondClarity: number;
  /** 0 day to 1 late afternoon (the wait by the pond). */
  dusk: number;
  /** The way to the goal (tile centres) and the goal itself, if guided. */
  guide: { path: readonly Vec[]; at: Vec } | null;
  images: SoTayImages;
  time: number;
  target: WorldTarget | null;
  hold: number;
  withEdi: boolean;
  reducedMotion: boolean;
  /** A scripted moment: the camera and the actors are its, not Út's. */
  cutscene: CutsceneFrame | null;
}

/** Offscreen canvas for indoor lighting, reused between frames. */
export interface SoTaySceneCache {
  light?: HTMLCanvasElement;
  /** The current area's painted ground. */
  ground?: GroundCache;
}

/** Guide trail: tiles between dots, how far it shows, edge badge insets. */
const GUIDE = { step: 0.6, reach: 12, margin: 1.1, marginTop: 1.8 } as const;

/** How high over a thing's feet its "!" floats, in tiles. */
const MARKER_LIFT: Partial<Record<WorldThing["look"], number>> = {
  attic: 2.8,
  shells: 0.9,
  hatch: 1.3,
  chest: 1.3,
  crates: 2.1,
  shelf: 2.2,
  window: 1.5,
  ongHammock: 2.9,
  net: 1.75,
  boat: 1.1,
  pen: 2,
  spot: 1.4,
  cage: 1.8,
  dance: 2.3,
};

/** A steady per-bird phase, so a flock does not step and feed in unison. */
function birdOffset(id: string): number {
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);
  return hashNoise(sum) * 6;
}

interface Drawable {
  depth: number;
  draw: () => void;
}

/** The building's footprint: its "H" tiles. */
const footprints = new WeakMap<
  ZoneMap,
  { x: number; y: number; width: number; depth: number }
>();

function footprint(map: ZoneMap) {
  let found = footprints.get(map);
  if (found) return found;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  map.tiles.forEach((tile, index) => {
    if (tile !== "station") return;
    const x = index % map.width;
    const y = Math.floor(index / map.width);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  });
  found = {
    x: (minX + maxX + 1) / 2,
    y: maxY + 1,
    width: maxX - minX + 1,
    depth: maxY - minY + 1,
  };
  footprints.set(map, found);
  return found;
}

const inPond = (pond: Rect, tx: number, ty: number) =>
  tx >= pond.x &&
  tx < pond.x + pond.width &&
  ty >= pond.y &&
  ty < pond.y + pond.height;

/** Which of Út's three drawings a facing uses, and whether to mirror it. */
export function utView(facing: Facing): { view: UtView; flip: boolean } {
  if (facing === 0) return { view: "nghieng", flip: true };
  if (facing === 4) return { view: "nghieng", flip: false };
  if (facing >= 5) return { view: "sau", flip: false };
  return { view: "truoc", flip: false };
}

export function drawSoTayScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: SoTayScene,
  cache: SoTaySceneCache,
) {
  const { map, state, images, reducedMotion } = scene;
  const indoor = scene.area.indoor === true;
  const { pond } = scene.area;
  const { player } = state;
  const motion = reducedMotion ? 0 : scene.time;
  const s = tileSize(width, height);
  const origin = cameraOrigin(
    scene.cutscene?.focus ?? player,
    width / s,
    height / s,
    map,
  );
  const ox = Math.round(origin.x * s);
  const oy = Math.round(origin.y * s);
  const sx = (x: number) => x * s - ox;
  const sy = (y: number) => y * s - oy;
  // In the afternoon every figure's shadow leans away from the low sun.
  const figure: typeof drawFigure = (c, image, x, y, height, options) =>
    drawFigure(c, image, x, y, height, { sun: scene.dusk, ...options });

  ctx.fillStyle = indoor ? "#1d140c" : "#2f5a2a";
  ctx.fillRect(0, 0, width, height);

  const x0 = Math.max(0, Math.floor(origin.x) - 1);
  const y0 = Math.max(0, Math.floor(origin.y) - 1);
  const x1 = Math.min(map.width - 1, Math.ceil(origin.x + width / s) + 1);
  const y1 = Math.min(map.height - 1, Math.ceil(origin.y + height / s) + 3);
  const textured = drawCachedGround(
    ctx,
    map,
    scene.area,
    images.ground,
    { s, ox, oy, width, height },
    scene.pondClarity,
    cache,
  );
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const kind = tileAt(map, tx, ty);
      const px = sx(tx);
      const py = sy(ty);
      if (!textured) {
        drawGroundTile(
          ctx,
          kind,
          tileAt(map, tx, ty - 1),
          tx,
          ty,
          px,
          py,
          s,
          tileAt(map, tx, ty + 1),
        );
      }
      // No ripples on the pond while it is still dry mud.
      const dryPond =
        pond !== undefined && inPond(pond, tx, ty) && scene.pondClarity < 0.5;
      if (kind === "water" && !reducedMotion && !dryPond) {
        drawWaterGlint(ctx, tx, ty, px, py, s, motion);
      }
      if (!textured && kind === "water" && pond && inPond(pond, tx, ty)) {
        drawMurk(ctx, px, py, s, 1 - scene.pondClarity, hashNoise(tx, ty));
      }
    }
  }

  // Open exits: chevrons on the ground pointing out.
  for (const exit of scene.exits) {
    const { rect } = exit;
    const cx = rect.x + rect.width / 2;
    const cy = rect.y + rect.height / 2;
    const dir = cx < map.width / 2 ? -1 : 1;
    const pulse = 0.45 + 0.35 * Math.abs(Math.sin(motion * 2.5));
    ctx.strokeStyle = `rgba(255, 250, 240, ${pulse})`;
    ctx.lineWidth = Math.max(2, s * 0.08);
    ctx.lineCap = "round";
    for (const offset of [-0.25, 0.15]) {
      ctx.beginPath();
      ctx.moveTo(sx(cx + offset * dir), sy(cy - 0.3));
      ctx.lineTo(sx(cx + (offset + 0.25) * dir), sy(cy));
      ctx.lineTo(sx(cx + offset * dir), sy(cy + 0.3));
      ctx.stroke();
    }
  }

  // The nesting trees' limit ring, on the ground.
  const { nest } = scene.area;
  if (nest) {
    drawNestRing(ctx, sx(nest.at.x), sy(nest.at.y), nest.ring, s, motion);
  }

  // The guide trail: dots on the ground from Út towards the goal.
  if (scene.guide) {
    const dots = trailDots(
      player,
      scene.guide.path,
      GUIDE.step,
      GUIDE.reach,
      0.3,
    );
    dots.forEach((dot, i) => {
      // A ripple runs along the dots, away from Út.
      const wave = reducedMotion
        ? 0.5
        : 0.5 + 0.5 * Math.sin(motion * 4 - i * 0.8);
      const fade = Math.min(1, i / 2 + 0.3, (dots.length - i) / 4);
      drawGuideDot(ctx, sx(dot.x), sy(dot.y), s, wave, fade);
    });
  }

  const items: Drawable[] = [];
  const sway = Math.sin(motion * 1.3);
  for (let ty = y0; ty <= y1; ty += 1) {
    for (let tx = x0; tx <= x1; tx += 1) {
      const kind = tileAt(map, tx, ty);
      if (kind === "tree") {
        const foot = { x: tx + 0.5, y: ty + 0.85 };
        const hides =
          foot.y > player.y &&
          foot.y - player.y < 2.4 &&
          Math.abs(foot.x - player.x) < 1.1;
        // Garden areas pick a painted tree per tile; Tràm Chim keeps cajuputs.
        const { trees } = scene.area;
        const tree =
          trees?.[Math.floor(hashNoise(tx * 7, ty * 13) * trees.length)];
        const art = tree ? images.sprites.get(tree) : undefined;
        items.push({
          depth: foot.y,
          draw: () => {
            if (
              tree &&
              figure(
                ctx,
                art,
                sx(foot.x),
                sy(foot.y),
                s * TREE_ART[tree].height,
                {
                  flip: hashNoise(tx, ty * 5) > 0.5,
                  alpha: hides ? 0.45 : 1,
                  shadow: s * 0.9,
                },
              )
            ) {
              return;
            }
            drawCajuput(
              ctx,
              sx(foot.x),
              sy(foot.y),
              s,
              hashNoise(tx, ty * 3),
              hides ? 0.45 : 1,
            );
          },
        });
      } else if (
        // The painted textures already show the sedge and the rice.
        kind === "sedge" &&
        !textured
      ) {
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

  // The power line: poles stand among the sedge, wires hang over them.
  const poles = scene.area.poles ?? [];
  for (const pole of poles) {
    items.push({
      depth: pole.y,
      draw: () => drawPowerPole(ctx, sx(pole.x), sy(pole.y), s),
    });
  }
  if (poles.length > 1) {
    items.push({
      depth: Math.max(...poles.map(({ y }) => y)) + 0.01,
      draw: () => {
        for (let i = 1; i < poles.length; i += 1) {
          const from = poles[i - 1];
          const to = poles[i];
          drawPowerWires(
            ctx,
            { x: sx(from.x), y: sy(from.y) },
            { x: sx(to.x), y: sy(to.y) },
            s,
          );
        }
      },
    });
  }

  const building = footprint(map);
  const drawBuilding = scene.area.building === "house" ? drawHouse : drawHut;
  if (scene.area.building && Number.isFinite(building.x)) {
    const art = BUILDING_ART[scene.area.building];
    const image = images.sprites.get(art.sprite);
    items.push({
      depth: building.y,
      draw: () => {
        if (image?.complete && image.naturalWidth) {
          const width = (building.width + art.extra) * s;
          figure(
            ctx,
            image,
            sx(building.x),
            sy(building.y),
            (width * image.naturalHeight) / image.naturalWidth,
            { shadow: 0 },
          );
          return;
        }
        drawBuilding(
          ctx,
          sx(building.x),
          sy(building.y),
          s,
          building.width,
          building.depth,
        );
      },
    });
  }

  // Decorations: pots, fences, a moored boat, water hyacinth.
  for (const prop of scene.area.props ?? []) {
    const image = images.sprites.get(prop.sprite);
    if (!image?.complete || !image.naturalWidth) continue;
    const height = (prop.width * s * image.naturalHeight) / image.naturalWidth;
    items.push({
      depth: prop.flat ? prop.at.y - 0.6 : prop.at.y,
      draw: () =>
        figure(ctx, image, sx(prop.at.x), sy(prop.at.y), height, {
          flip: prop.flip,
          shadow: prop.flat ? 0 : prop.width * s * 0.45,
        }),
    });
  }

  for (const thing of scene.things) {
    const { drift } = thing;
    // A passing boat glides back and forth, turning at each end.
    const leg = drift ? (motion / drift.seconds) % 2 : 0;
    const driftX = drift
      ? drift.from +
        (drift.to - drift.from) * smoothstep(0, 1, leg < 1 ? leg : 2 - leg)
      : thing.at.x;
    const x = sx(driftX);
    const y = sy(thing.at.y);
    const emptied = scene.emptied.has(thing.id);
    const plant = thing.plant ?? "sung";
    // A planted plot's leaves float on the pond, under anyone near them.
    if (thing.pad && emptied) {
      const pad = thing.pad;
      items.push({
        depth: pad.y - 0.6,
        draw: () => {
          const image = images.sprites.get(PLANT_ART[plant].pads);
          if (image?.complete && image.naturalWidth) {
            const width = s * 1.5;
            figure(
              ctx,
              image,
              sx(pad.x),
              sy(pad.y) + s * 0.35,
              (width * image.naturalHeight) / image.naturalWidth,
              { shadow: 0 },
            );
            return;
          }
          drawLilyPads(ctx, sx(pad.x), sy(pad.y), s, plant, motion);
        },
      });
    }
    items.push({
      // Things lying flat sort behind whoever stands on or near them.
      depth:
        thing.look === "shells" ||
        thing.look === "hatch" ||
        thing.look === "seedling"
          ? thing.at.y - 0.6
          : thing.look === "window"
            ? -1
            : // On the water past the bank: in front of the bank's trees.
              thing.look === "boat" || thing.look === "tuBoat"
              ? thing.at.y + 1
              : thing.at.y,
      draw: () => {
        if (thing.look === "ongHammock") {
          // Up on the porch, over the hammock the house is painted with.
          const porch = images.sprites.has(BUILDING_ART.house.sprite)
            ? HAMMOCK_ART.porchLift
            : 0;
          if (
            !figure(ctx, images.ongHammock, x, y, s * HAMMOCK_ART.height, {
              tilt: Math.sin(motion * 1.1) * 0.015,
              lift: s * porch,
              shadow: porch ? 0 : undefined,
            })
          ) {
            drawFarmer(ctx, x, y, s, 0);
          }
        } else if (thing.look === "attic") {
          drawLadder(ctx, x, y, s);
        } else if (
          thing.look === "coBa" ||
          thing.look === "chiMai" ||
          thing.look === "chuTu"
        ) {
          const art = PERSON_ART[thing.look];
          if (
            !figure(ctx, images.sprites.get(art.sprite), x, y, s * art.height, {
              tilt: Math.sin(motion * 1.6 + thing.at.x) * 0.012,
              shadow: s * 0.7,
            })
          ) {
            drawFarmer(ctx, x, y, s, Math.sin(motion * 1.6));
          }
        } else if (thing.look === "net") {
          if (!emptied) {
            const caught = thing.caught
              ? BIRD_ART[thing.caught]?.poses.stand
              : undefined;
            drawNet(
              ctx,
              x,
              y,
              s,
              thing.lurk
                ? clamp((thing.lurk - distance(thing.at, player)) / 0.8, 0, 1)
                : 1,
              caught ? images.sprites.get(caught) : undefined,
              motion,
            );
          }
        } else if (thing.look === "boat") {
          const boat = images.sprites.get(BOAT_ART.sprite);
          if (boat?.complete && boat.naturalWidth) {
            // Tied at the bank, floating just below it, with chú Tư's things.
            const bob = reducedMotion ? 0 : Math.sin(motion * 1.4) * s * 0.03;
            const width = BOAT_ART.width * s;
            figure(
              ctx,
              boat,
              x,
              y + s * 1.25 + bob,
              (width * boat.naturalHeight) / boat.naturalWidth,
              { shadow: 0 },
            );
            drawSampanCargo(ctx, x, y + s * 0.85 + bob, s);
          } else {
            drawSampan(ctx, x, y, s, motion);
          }
        } else if (thing.look === "tuBoat") {
          const image = images.sprites.get(TU_BOAT_ART.sprite);
          if (image?.complete && image.naturalWidth) {
            const bob = reducedMotion ? 0 : Math.sin(motion * 1.4) * s * 0.03;
            const width = TU_BOAT_ART.width * s;
            figure(
              ctx,
              image,
              x,
              y + s * 1.25 + bob,
              (width * image.naturalHeight) / image.naturalWidth,
              { shadow: 0, flip: drift !== undefined && leg >= 1 },
            );
          }
        } else if (thing.look === "pen") {
          drawPenFence(ctx, x, y, s, true);
          figure(
            ctx,
            images.sprites.get(PROP_ART.pen.sprite),
            x,
            y,
            s * PROP_ART.pen.height,
            { shadow: s * 0.6 },
          );
          drawPenFence(ctx, x, y, s, false);
        } else if (thing.look === "spot") {
          drawReleaseStake(ctx, x, y, s, motion);
        } else if (thing.look === "cage") {
          const art = emptied ? PROP_ART.cageEmpty : PROP_ART.cage;
          figure(ctx, images.sprites.get(art.sprite), x, y, s * art.height, {
            shadow: s * 1.1,
          });
        } else if (thing.look === "dance") {
          // The cutscene draws the pair until they meet.
          if (scene.cutscene && !scene.cutscene.dancing) return;
          // The pair face each other; frames run out of step.
          const { frames, frameSeconds, height } = CRANE_DANCE;
          for (const [dx, flip, offset] of [
            [-0.75, false, 0],
            [0.75, true, 2],
          ] as const) {
            const frame = reducedMotion
              ? offset
              : Math.floor(motion / frameSeconds + offset) % frames.length;
            figure(
              ctx,
              images.sprites.get(frames[frame]),
              x + dx * s,
              y,
              s * height,
              { flip, shadow: s * 0.6 },
            );
          }
        } else if (thing.look === "hatch") {
          drawHatch(ctx, x, y, s);
        } else if (thing.look === "shelf") {
          drawShelf(ctx, x, y, s);
        } else if (thing.look === "crates") {
          drawCrates(ctx, x, y, s);
        } else if (thing.look === "chest") {
          drawChest(ctx, x, y, s, emptied);
        } else if (thing.look === "window") {
          drawAtticWindow(ctx, x, y, s, motion);
        } else if (thing.look === "seedling") {
          const clump = images.sprites.get(PLANT_ART[plant].clump);
          if (!emptied && clump?.complete && clump.naturalWidth) {
            const width = s * 1.1;
            figure(
              ctx,
              clump,
              x,
              y + s * 0.5,
              (width * clump.naturalHeight) / clump.naturalWidth,
              { shadow: 0 },
            );
          } else if (!emptied) {
            drawSeedlingClump(ctx, x, y, s, plant, motion);
          }
        } else if (thing.look === "plot") {
          if (!emptied) drawPlotStake(ctx, x, y, s, plant);
        } else {
          drawShells(ctx, x, y, s);
        }
      },
    });
  }

  for (const flock of state.flocks) {
    const image = images.birds.get(flock.config.slug);
    const art = BIRD_ART[flock.config.slug];
    const size = flock.config.size === 1 ? s * 0.7 : s * 0.75;
    const { perch } = flock.config;
    for (const bird of flock.birds) {
      const fleeing = bird.mood === "flee";
      const calm = bird.mood === "calm";
      // Flocks fly when startled; a walker on the pads dashes instead.
      const flies = fleeing && !flock.config.runs;
      // Up in the nesting trees: drawn over their canopy, with no shadow.
      const perched = !fleeing && perch?.patch === flock.patch;
      const dx = bird.target.x - bird.x;
      const walking =
        fleeing ||
        (bird.mood === "wander" &&
          Math.hypot(dx, bird.target.y - bird.y) > 0.05);
      // Steps alternate with the standing pose; a calm bird stops to feed.
      const phase = motion + birdOffset(bird.id);
      const pose: BirdPose = flies
        ? "fly"
        : walking
          ? Math.sin(phase * (fleeing ? 16 : 7)) > 0
            ? "walk"
            : "stand"
          : calm && Math.sin(phase * 0.8) > 0.2
            ? "feed"
            : "stand";
      const sprite =
        art && images.sprites.get(art.poses[pose] ?? art.poses.stand);
      items.push({
        depth: perched ? bird.y + 1.2 : bird.y,
        draw: () => {
          const flight = flies
            ? s * (0.9 + Math.abs(Math.sin(motion * 12)) * 0.15)
            : perched
              ? s * perch.height
              : 0;
          if (
            sprite &&
            figure(ctx, sprite, sx(bird.x), sy(bird.y), s * art.height, {
              flip: dx < 0,
              lift: flight,
              shadow: perched ? 0 : s * art.height * 0.45,
            })
          ) {
            // The lone crane calls with its neck up: ink waves over its bill.
            if (flock.config.calls && pose === "stand") {
              drawCallWaves(
                ctx,
                sx(bird.x) + (dx < 0 ? -1 : 1) * s * art.height * 0.12,
                sy(bird.y) - s * art.height * 0.98,
                s,
                motion,
                dx < 0 ? -1 : 1,
              );
            }
            return;
          }
          drawStandee(ctx, image, sx(bird.x), sy(bird.y), size, {
            tilt: calm
              ? Math.sin(motion * 5 + bird.x) * 0.1
              : fleeing
                ? Math.sign(dx) * 0.25
                : 0,
            lift: flies
              ? flight
              : fleeing
                ? Math.abs(Math.sin(motion * 14)) * s * 0.1
                : 0,
          });
        },
      });
    }
  }

  for (const actor of scene.cutscene?.actors ?? []) {
    items.push({
      depth: actor.at.y,
      draw: () => {
        const x = sx(actor.at.x);
        const y = sy(actor.at.y);
        figure(ctx, images.sprites.get(actor.sprite), x, y, s * actor.height, {
          flip: actor.flip,
          lift: actor.lift * s,
          shadow: s * actor.height * 0.4,
        });
        if (actor.calling) {
          const facing = actor.flip ? -1 : 1;
          drawCallWaves(
            ctx,
            x + facing * s * actor.height * 0.12,
            y - s * actor.height * 0.98,
            s,
            motion,
            facing,
          );
        }
      },
    });
  }

  const { escort } = state;
  const escortArt = escort && BIRD_ART[escort.slug];
  if (escort && escortArt) {
    const pose =
      Math.sin(escort.stride * 9) > 0 && escortArt.poses.walk
        ? escortArt.poses.walk
        : escortArt.poses.stand;
    items.push({
      depth: escort.y,
      draw: () =>
        figure(
          ctx,
          images.sprites.get(pose),
          sx(escort.x),
          sy(escort.y),
          s * escortArt.height,
          {
            flip: escort.flip,
            lift: Math.abs(Math.sin(escort.stride * 9)) * s * 0.05,
            shadow: s * 0.35,
          },
        ),
    });
  }

  if (scene.withEdi) {
    const { edi } = state;
    items.push({
      depth: edi.y,
      draw: () =>
        drawEdi(ctx, images.deer, sx(edi.x), sy(edi.y), s, edi.facing, motion),
    });
  }

  const moving = player.pace > 0;
  const step = Math.sin(player.stride * 7);
  items.push({
    depth: player.y,
    draw: () => {
      const { view, flip } = utView(player.facing);
      const drawn = figure(
        ctx,
        images.ut[view],
        sx(player.x),
        sy(player.y),
        s * 1.55,
        {
          flip,
          lift: moving ? Math.abs(step) * s * 0.06 : 0,
          tilt: moving ? step * 0.045 : 0,
          shadow: s * 0.6,
        },
      );
      if (!drawn) {
        drawRanger(
          ctx,
          images.deer,
          sx(player.x),
          sy(player.y),
          s,
          player.facing,
          player.stride,
          moving,
        );
      }
    },
  });

  items.sort((a, b) => a.depth - b.depth);
  for (const item of items) item.draw();

  drawAfternoonLight(ctx, width, height, scene.dusk);

  if (indoor) {
    const pane = scene.things.find(({ look }) => look === "window");
    drawIndoorLight(
      ctx,
      width,
      height,
      [
        { x: sx(player.x), y: sy(player.y - 0.6), radius: s * 3.2 },
        ...(pane
          ? [{ x: sx(pane.at.x + 0.4), y: sy(pane.at.y + 1.2), radius: s * 3 }]
          : []),
      ],
      cache,
    );
  }

  // "!" over whoever moves the story on; the targeted one shows hold progress.
  const targetThing =
    scene.target?.kind === "thing" ? scene.target.thing.id : null;
  for (const thing of scene.things) {
    const isTarget = thing.id === targetThing;
    if (!isTarget && !scene.questThings.has(thing.id)) continue;
    const lift = MARKER_LIFT[thing.look] ?? 2;
    // The "trap" tag is M1's yellow "!" tag.
    drawMarker(
      ctx,
      "trap",
      sx(thing.at.x),
      sy(thing.at.y - lift),
      isTarget ? s : s * 0.8,
      Math.abs(Math.sin(motion * 4)),
      isTarget ? scene.hold : 0,
    );
  }
  // A goal out of view: a badge at the screen's edge points the way.
  if (scene.guide?.path.length) {
    const x = sx(scene.guide.at.x);
    const y = sy(scene.guide.at.y - 0.6);
    // More room at the top, where the goal note and the buttons sit.
    const margin = s * GUIDE.margin;
    const top = s * GUIDE.marginTop;
    // Only once the goal has left the screen, so it never covers the goal.
    const half = s * 0.5;
    if (x < -half || y < -half || x > width + half || y > height + half) {
      const cx = width / 2;
      const cy = (height + top - margin) / 2;
      const dx = x - cx;
      const dy = y - cy;
      const k = Math.min(
        (cx - margin) / Math.max(Math.abs(dx), 1e-6),
        (cy - top) / Math.max(Math.abs(dy), 1e-6),
      );
      drawGuideArrow(
        ctx,
        cx + dx * k,
        cy + dy * k,
        Math.atan2(dy, dx),
        s,
        reducedMotion ? 0 : Math.abs(Math.sin(motion * 3)),
      );
    }
  }
  if (scene.target?.kind === "photo") {
    const { bird } = scene.target;
    drawMarker(
      ctx,
      "photo",
      sx(bird.x),
      sy(bird.y - 1.4),
      s,
      Math.abs(Math.sin(motion * 4)),
      scene.hold,
    );
  }
}
