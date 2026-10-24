"use client";

import {
  BookOpen,
  ChevronDown,
  MapPin,
  Menu,
  NotebookPen,
  Sprout,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { type RefObject, useEffect, useRef, useState } from "react";

import { useGameCanvas } from "@/components/features/games/adventure/use-game-canvas";
import {
  ActionButton,
  TouchJoystick,
} from "@/components/features/ranger/TouchControls";
import { StickerButton, STICKY_NOTE } from "@/components/ui/journal";
import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import {
  AREA_TILES,
  AREAS,
  CHAPTER_1_BEATS,
  EDI_JOINS_AFTER,
  ESCORT,
  FLOCKS,
  HOLD_SECONDS,
  PLANTING_BEAT,
  THINGS,
  WAIT_CALLS_FLOCK,
} from "@/data/so-tay/world";
import {
  COARSE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  useMediaQuery,
} from "@/hooks/use-media-query";
import { bindRangerKeyboard, keyboardMove } from "@/lib/ranger-input";
import { clampInput, distance, parseZoneMap } from "@/lib/ranger-world";
import { randomSeed, seededRoller } from "@/lib/seeded-random";
import { type DialogueCursor, startScene, viewOf } from "@/lib/so-tay-dialogue";
import { isNotebookFound, newlyMet, notebookSize } from "@/lib/so-tay-notebook";
import {
  addFlag,
  autoBeat,
  beatForThing,
  completeBeat,
  completeTask,
  enterArea,
  exitOpen,
  isDone,
  isPresent,
  isTaskDone,
  nearBeat,
  nextBeat,
  photoBeat,
  plantPlot,
  plotsPlanted,
  seedlingsCarried,
  waitBeat,
} from "@/lib/so-tay-quest";
import { reachedEndings } from "@/lib/so-tay-settings";
import {
  addFlocks,
  callFlockHome,
  createWorldState,
  exitAt,
  scareFlock,
  setEscort,
  stepEdi,
  stepEscort,
  stepFlock,
  stepWait,
  stepWalker,
  type WorldState,
  type WorldTarget,
  worldTarget,
} from "@/lib/so-tay-world";
import { cn } from "@/lib/utils";
import type {
  AreaId,
  Beat,
  ChapterProgress,
  FlockConfig,
  StoryFlag,
  ThingVerb,
  WorldThing,
} from "@/types/so-tay";

import { DialogueBox } from "./DialogueBox";
import {
  type NotebookAnimals,
  NotebookBook,
  NotebookWriting,
} from "./NotebookBook";
import {
  drawSoTayScene,
  type SoTayImages,
  type SoTaySceneCache,
} from "./so-tay-renderer";

const BEATS = CHAPTER_1_BEATS;
const MAPS = Object.fromEntries(
  Object.values(AREAS).map((area) => [
    area.id,
    parseZoneMap(area.rows, AREA_TILES),
  ]),
) as Record<AreaId, ReturnType<typeof parseZoneMap>>;

const HUD_EVERY_MS = 200;
/** The scene that ends chapter 1 and decides its ending. */
const FINAL_BEAT = "end";
const NOTICE_MS = 4500;
/** A beat of quiet before an arrival scene, so the area shows first. */
const ARRIVAL_DELAY_MS = 600;

type Notice =
  | { kind: "remind" }
  | { kind: "startled"; flock: string }
  | { kind: "area"; area: AreaId }
  | { kind: "note"; thing: string }
  | { kind: "picked" }
  | { kind: "planted" }
  | { kind: "noSeedling" }
  | { kind: "untangled" }
  | { kind: "nest" };

interface Hud {
  target:
    | { verb: ThingVerb; thing: string }
    | { verb: "photo"; flock: string }
    | null;
  /** Standing still by the pond for the wait beat. */
  waiting: boolean;
}

const targetKey = (target: WorldTarget | null) =>
  !target
    ? ""
    : target.kind === "thing"
      ? `thing:${target.thing.id}`
      : `photo:${target.bird.id}`;

/** Flocks the story has let into this area so far. */
const flocksFor = (area: AreaId, progress: ChapterProgress) =>
  FLOCKS.filter(
    (flock) =>
      flock.area === area &&
      (!flock.after || isDone(progress, flock.after)) &&
      (!flock.until || !isDone(progress, flock.until)),
  );

const isHeld = (progress: ChapterProgress) => (flock: FlockConfig) =>
  flock.heldUntil !== undefined && !isDone(progress, flock.heldUntil);

/** What the story has in this area right now. */
const thingsIn = (area: AreaId, progress: ChapterProgress) =>
  THINGS.filter((thing) => thing.area === area && isPresent(thing, progress));

/** The rescued bird walking with Út, if the story is at that point. */
const escortOf = (progress: ChapterProgress) =>
  isDone(progress, ESCORT.after) && !isDone(progress, ESCORT.until)
    ? ESCORT.slug
    : null;

/** Bird nets still up in the meadow: tasks not done, or a beat not played. */
const netsLeft = (progress: ChapterProgress) =>
  THINGS.filter(
    (thing) =>
      thing.look === "net" &&
      !isTaskDone(progress, thing.id) &&
      !thingBeats(thing).some(({ id }) => isDone(progress, id)),
  ).length;

function enter(
  area: AreaId,
  at: { x: number; y: number },
  seed: number,
  progress: ChapterProgress,
) {
  const inner = seededRoller(seed);
  const world = createWorldState(
    at,
    flocksFor(area, progress),
    () => inner.roll(),
    isHeld(progress),
  );
  setEscort(world, escortOf(progress));
  return world;
}

/** Pulling seedlings and planting the pond happen while this beat is open. */
const planting = (progress: ChapterProgress) =>
  !isDone(progress, PLANTING_BEAT) &&
  BEATS.some(
    (beat) =>
      beat.id === PLANTING_BEAT &&
      (beat.requires ?? []).every((id) => isDone(progress, id)),
  );

/** A one-off task this thing offers right now (pull it, plant it, take it down). */
const taskOpen = (thing: WorldThing, progress: ChapterProgress) =>
  !isTaskDone(progress, thing.id) &&
  (thing.task
    ? isDone(progress, thing.task.after)
    : (thing.verb === "pick" || thing.verb === "plant") && planting(progress));

const openBeat = (beat: Beat, progress: ChapterProgress) => ({
  beat,
  cursor: startScene(CHAPTER_1, beat.scene, progress.flags),
});

const thingBeats = (thing: WorldThing) =>
  BEATS.filter(
    ({ trigger }) => trigger.kind === "use" && trigger.thing === thing.id,
  );

const leadsOpen = (thing: WorldThing, progress: ChapterProgress) =>
  !thing.leadsTo?.requires || isDone(progress, thing.leadsTo.requires);

/** Anything the action button does something with right now. */
const isUsable = (thing: WorldThing, progress: ChapterProgress) =>
  thing.person === true ||
  thing.note === true ||
  thing.leadsTo !== undefined ||
  taskOpen(thing, progress) ||
  beatForThing(BEATS, progress, thing.id) !== null;

/**
 * Things that get a "!": an open beat (unless the player is meant to find
 * it), or the ladder to the area where the goal is.
 */
function questThings(things: readonly WorldThing[], progress: ChapterProgress) {
  const goal = nextBeat(BEATS, progress);
  return new Set(
    things
      .filter((thing) =>
        thing.leadsTo
          ? goal?.area === thing.leadsTo.area && leadsOpen(thing, progress)
          : thing.verb === "plant"
            ? taskOpen(thing, progress) && seedlingsCarried(progress) > 0
            : !thing.secret &&
              (taskOpen(thing, progress) ||
                beatForThing(BEATS, progress, thing.id) !== null),
      )
      .map(({ id }) => id),
  );
}

/**
 * Things used up: the chest once the notebook is out, seedlings pulled,
 * plots planted.
 */
const emptiedThings = (
  things: readonly WorldThing[],
  progress: ChapterProgress,
) =>
  new Set(
    things
      .filter(
        (thing) =>
          isTaskDone(progress, thing.id) ||
          (!thing.person &&
            thingBeats(thing).some(({ id }) => isDone(progress, id))),
      )
      .map(({ id }) => id),
  );

/** Late-afternoon light by the pond once the jacana has come out. */
function duskOf(progress: ChapterProgress) {
  const wait = BEATS.find(
    (beat) => beat.trigger.kind === "wait" && beat.area === progress.area,
  );
  return wait && isDone(progress, wait.id) ? 1 : 0;
}

const startOf = (area: AreaId) => ({
  x: MAPS[area].start.x + 0.5,
  y: MAPS[area].start.y + 0.5,
});

/**
 * Chapter 1 in the 2.5D world. Walking, the flock and the camera run in
 * the frame loop on mutable refs (as in M1); beats open dialogue scenes,
 * which pause the world, and every finished beat is saved.
 */
export function SoTayWorld({
  progress: initial,
  images,
  animals,
  onSave,
  paused,
  onPause,
  charsPerSecond,
  onMenu,
}: {
  progress: ChapterProgress;
  images: RefObject<SoTayImages>;
  /** Catalog entries for the notebook's species pages, by slug. */
  animals: NotebookAnimals;
  onSave: (progress: ChapterProgress) => void;
  /** The pause menu is open over the world. */
  paused: boolean;
  /** The menu button or Escape (when nothing else is open). */
  onPause: () => void;
  /** Dialogue typewriter speed, from the settings. */
  charsPerSecond: number;
  /** Back to the main menu (from the end-of-chapter card). */
  onMenu: () => void;
}) {
  const t = useTranslations("soTay");
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const [touched, setTouched] = useState(false);
  const touch = coarse || touched;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(initial);
  const progressRef = useRef(initial);
  const [firstWorld] = useState(() =>
    enter(initial.area, startOf(initial.area), randomSeed(), initial),
  );
  const [firstRoll] = useState(() => seededRoller(randomSeed()));
  const worldRef = useRef<WorldState>(firstWorld);
  const rollRef = useRef(firstRoll);
  const keysRef = useRef(new Set<string>());
  const stickRef = useRef({ x: 0, y: 0 });
  const heldRef = useRef(false);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
    if (paused) heldRef.current = false;
    else canvasRef.current?.focus({ preventScroll: true });
  }, [paused]);
  const onPauseRef = useRef(onPause);
  useEffect(() => {
    onPauseRef.current = onPause;
  });
  const holdRef = useRef({ key: "", progress: 0, consumed: false });
  const cacheRef = useRef<SoTaySceneCache>({});
  const timeRef = useRef(0);
  const hudAtRef = useRef(0);
  const startledAtRef = useRef(-Infinity);
  const remindAtRef = useRef(-Infinity);
  const waitRef = useRef(0);
  /** Út is inside the nest ring (scares the birds once per crossing). */
  const nestRef = useRef(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [dialogue, setDialogue] = useState<{
    beat: Beat;
    cursor: DialogueCursor;
  } | null>(null);
  const dialogueRef = useRef(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  /** A species just recorded: the notebook opens on it with a stamp. */
  const [discovery, setDiscovery] = useState<string | undefined>();
  const notebookRef = useRef(false);
  // What the notebook held when last opened: more since then shows a mark.
  const [seenSize, setSeenSize] = useState(() => notebookSize(initial));
  const [notice, setNotice] = useState<Notice | null>(null);
  const [chapterEnd, setChapterEnd] = useState(false);
  const [hud, setHud] = useState<Hud>({ target: null, waiting: false });

  const goal = nextBeat(BEATS, progress);
  // The goal note can be folded; it unfolds again whenever the goal changes.
  const [goalFolded, setGoalFolded] = useState(false);
  const [foldedFor, setFoldedFor] = useState(goal?.id);
  if (foldedFor !== goal?.id) {
    setFoldedFor(goal?.id);
    setGoalFolded(false);
  }
  const carried = seedlingsCarried(progress);
  const goalText = t(`objectives.${goal?.id ?? "more"}`, {
    planted: plotsPlanted(progress),
    carried,
    nets: netsLeft(progress),
  });

  const showNotice = (next: Notice) => {
    clearTimeout(noticeTimer.current);
    setNotice(next);
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS);
  };

  const save = (next: ChapterProgress) => {
    progressRef.current = next;
    setProgress(next);
    onSave(next);
  };

  const play = (beat: Beat) => {
    dialogueRef.current = true;
    heldRef.current = false;
    setDialogue(openBeat(beat, progressRef.current));
  };

  const finishDialogue = (flags: readonly StoryFlag[]) => {
    if (!dialogue) return;
    const before = progressRef.current;
    const next = completeBeat(before, dialogue.beat, flags);
    save(next);
    // The story may have let a bird in, freed one (the jacana) or taken
    // one out (the lone crane, once its mate is released).
    const world = worldRef.current;
    const flocks = flocksFor(next.area, next);
    world.flocks = world.flocks.filter(({ config }) => flocks.includes(config));
    addFlocks(world, flocks, () => rollRef.current.roll(), isHeld(next));
    for (const flock of world.flocks) {
      if (flock.held && !isHeld(next)(flock.config)) flock.held = false;
    }
    // The freed swamphen follows Út until chị Mai takes it in.
    setEscort(world, escortOf(next));
    waitRef.current = 0;
    dialogueRef.current = false;
    setDialogue(null);
    canvasRef.current?.focus({ preventScroll: true });
    // A species just recorded opens the notebook on its page, Pokédex-style.
    const [found] = newlyMet(before, next);
    if (found) toggleNotebook(true, found);
    // The chapter's last scene: show which ending this was.
    else if (dialogue.beat.id === FINAL_BEAT) setChapterEnd(true);
  };

  const perform = (target: WorldTarget) => {
    const current = progressRef.current;
    if (target.kind === "photo") {
      const beat = photoBeat(BEATS, current, target.flock.slug);
      if (beat) play(beat);
      return;
    }
    const { thing } = target;
    if (taskOpen(thing, current)) {
      if (thing.verb === "pick" || thing.verb === "untangle") {
        save(completeTask(current, thing.id));
        showNotice({ kind: thing.verb === "pick" ? "picked" : "untangled" });
      } else {
        const planted = plantPlot(current, thing.id);
        if (planted) save(planted);
        showNotice({ kind: planted ? "planted" : "noSeedling" });
      }
      return;
    }
    if (thing.leadsTo) {
      if (leadsOpen(thing, current)) {
        changeArea(thing.leadsTo.area, thing.leadsTo.arrive);
      } else {
        showNotice({ kind: "remind" });
      }
      return;
    }
    const beat = beatForThing(BEATS, current, thing.id);
    if (beat) play(beat);
    else if (thing.note) showNotice({ kind: "note", thing: thing.id });
    else showNotice({ kind: "remind" });
  };

  const changeArea = (to: AreaId, at: { x: number; y: number }) => {
    worldRef.current = enter(to, at, randomSeed(), progressRef.current);
    waitRef.current = 0;
    holdRef.current = { key: "", progress: 0, consumed: false };
    save(enterArea(progressRef.current, to));
    showNotice({ kind: "area", area: to });
  };

  // Scenes that play by themselves: on arriving, or once the last plot is in.
  const auto = autoBeat(BEATS, progress);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => {
      dialogueRef.current = true;
      heldRef.current = false;
      setDialogue(openBeat(auto, progressRef.current));
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [auto]);

  const toggleNotebook = (open: boolean, discovered?: string) => {
    notebookRef.current = open;
    heldRef.current = false;
    setNotebookOpen(open);
    setDiscovery(open ? discovered : undefined);
    if (open) setSeenSize(notebookSize(progressRef.current));
    else canvasRef.current?.focus({ preventScroll: true });
  };

  // N opens and closes the notebook (not over a dialogue or before it is found).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "n" || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) return;
      if (dialogueRef.current || !isNotebookFound(progressRef.current)) return;
      event.preventDefault();
      // As `toggleNotebook`, on refs and setters only.
      const open = !notebookRef.current;
      notebookRef.current = open;
      heldRef.current = false;
      setNotebookOpen(open);
      setDiscovery(undefined);
      if (open) setSeenSize(notebookSize(progressRef.current));
      else canvasRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const found = isNotebookFound(progress);
  const notebookNew = found && notebookSize(progress) > seenSize;
  const current = dialogue ? viewOf(CHAPTER_1, dialogue.cursor) : null;
  const writingInBook =
    current?.kind === "line" && current.step.by === "notebook";

  useGameCanvas(
    canvasRef,
    dialogue === null && !notebookOpen && !paused && !chapterEnd,
    (ctx, width, height, dt) => {
      const world = worldRef.current;
      const current = progressRef.current;
      const areaNow = AREAS[current.area];
      const map = MAPS[current.area];
      const things = thingsIn(current.area, current);
      timeRef.current += dt || 1 / 60;

      if (dt > 0) {
        const keyboard = keyboardMove(keysRef.current);
        const stick = stickRef.current;
        const useStick = Math.hypot(stick.x, stick.y) > 0.15;
        const direction = clampInput(
          useStick ? stick.x : keyboard.x,
          useStick ? stick.y : keyboard.y,
        );
        const pace = useStick
          ? direction.magnitude < 0.65
            ? 0.5
            : 1
          : keyboard.pace;
        const before = { x: world.player.x, y: world.player.y };
        stepWalker(
          world,
          map,
          [...things, ...(areaNow.props ?? [])],
          {
            x: direction.x,
            y: direction.y,
            pace: direction.magnitude ? pace : 0,
          },
          dt,
        );
        const roll = () => rollRef.current.roll();
        const now = performance.now();
        for (const flock of world.flocks) {
          const startled = stepFlock(world, flock, map, dt, roll);
          if (startled && now - startledAtRef.current > 12_000) {
            startledAtRef.current = now;
            showNotice({ kind: "startled", flock: flock.config.id });
          }
        }
        stepEdi(world, dt);
        stepEscort(world, dt);

        // Crossing the nesting trees' ring sends the nesting birds off.
        const { nest } = areaNow;
        const inRing =
          nest !== undefined && distance(world.player, nest.at) < nest.ring;
        if (inRing && !nestRef.current) {
          for (const flock of world.flocks) {
            if (flock.config.nesting) scareFlock(flock, world.player, roll);
          }
          if (!current.flags.includes("nest.disturbed")) {
            save(addFlag(current, "nest.disturbed"));
          }
          showNotice({ kind: "nest" });
        }
        nestRef.current = inRing;

        // Coming near a spot: Edi's warning by the nesting trees.
        const near = nearBeat(BEATS, current, world.player);
        if (near && !dialogueRef.current) {
          play(near);
          return;
        }

        // Waiting by the pond: the jacana steps out, then its scene plays.
        const wait = waitBeat(BEATS, current);
        if (wait?.trigger.kind === "wait") {
          waitRef.current = stepWait(
            waitRef.current,
            world.player,
            wait.trigger,
            dt,
          );
          if (waitRef.current >= WAIT_CALLS_FLOCK) {
            for (const flock of world.flocks) {
              if (flock.held) callFlockHome(flock, roll);
            }
          }
          // Stays full (and the light stays golden) until the scene is over.
          if (waitRef.current >= 1 && !dialogueRef.current) {
            play(wait);
            return;
          }
        }

        const exit = exitAt(areaNow.exits, world.player);
        if (exit && exitOpen(exit, current)) {
          changeArea(exit.to, exit.arrive);
          return;
        }
        if (exit) {
          // Closed for now: step back and say what comes first.
          world.player.x = before.x;
          world.player.y = before.y;
          if (now - remindAtRef.current > NOTICE_MS) {
            remindAtRef.current = now;
            showNotice({ kind: "remind" });
          }
        }
      }

      const target = worldTarget(
        world,
        things,
        (thing) => isUsable(thing, current),
        (flock) => photoBeat(BEATS, current, flock.slug) !== null,
      );
      const hold = holdRef.current;
      const key = targetKey(target);
      if (key !== hold.key) {
        hold.key = key;
        hold.progress = 0;
      }
      if (!heldRef.current) {
        hold.consumed = false;
        hold.progress = 0;
      } else if (target && !hold.consumed && dt > 0) {
        const seconds =
          target.kind === "photo"
            ? HOLD_SECONDS.photo
            : HOLD_SECONDS[target.thing.verb];
        hold.progress = seconds ? hold.progress + dt / seconds : 1;
        if (hold.progress >= 1) {
          hold.consumed = true;
          hold.progress = 0;
          perform(target);
          // A ladder moved us to another area: draw it from the next frame.
          if (worldRef.current !== world) return;
        }
      }

      drawSoTayScene(
        ctx,
        width,
        height,
        {
          area: areaNow,
          map,
          state: world,
          things,
          exits: areaNow.exits.filter((exit) => exitOpen(exit, current)),
          questThings: questThings(things, current),
          emptied: emptiedThings(things, current),
          pondClarity: plotsPlanted(current) / 4,
          // The light turns golden as the wait goes on.
          dusk: Math.max(duskOf(current), waitRef.current),
          images: images.current,
          time: timeRef.current,
          target,
          hold: hold.progress,
          withEdi: isDone(current, EDI_JOINS_AFTER),
          reducedMotion,
        },
        cacheRef.current,
      );

      const now = performance.now();
      if (now - hudAtRef.current > HUD_EVERY_MS) {
        hudAtRef.current = now;
        const wait = waitBeat(BEATS, current);
        setHud({
          target: !target
            ? null
            : target.kind === "photo"
              ? { verb: "photo", flock: target.flock.id }
              : { verb: target.thing.verb, thing: target.thing.id },
          waiting:
            wait?.trigger.kind === "wait" &&
            distance(world.player, wait.trigger.at) <= wait.trigger.radius,
        });
      }
    },
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.focus({ preventScroll: true });
    // Escape pauses, unless a dialogue or the notebook (which closes on it) is open.
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || pausedRef.current) return;
      if (dialogueRef.current || notebookRef.current) return;
      onPauseRef.current();
    };
    window.addEventListener("keydown", onEscape);
    const unbind = bindRangerKeyboard({
      surface: canvas,
      windowTarget: window,
      documentTarget: document,
      keys: keysRef.current,
      isPlaying: () =>
        !dialogueRef.current && !notebookRef.current && !pausedRef.current,
      onAction: (held) => {
        heldRef.current = held;
      },
    });
    return () => {
      window.removeEventListener("keydown", onEscape);
      unbind();
    };
  }, []);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  // "Hold E to …" or "Press E to …", so nobody taps where they must hold.
  const action = !hud.target
    ? null
    : hud.target.verb === "photo"
      ? t(`world.photo.${hud.target.flock}`)
      : t(`world.prompt.${hud.target.verb}`, {
          name: t(`world.things.${hud.target.thing}`),
        });
  const prompt =
    action && hud.target
      ? t(HOLD_SECONDS[hud.target.verb] > 0 ? "world.hold" : "world.press", {
          key: t(touch ? "world.keys.touch" : "world.keys.keyboard"),
          action,
        })
      : null;

  return (
    <div
      onPointerDown={(event) => {
        if (event.pointerType === "touch") setTouched(true);
      }}
      className="relative size-full overflow-hidden bg-[#2f5a2a]"
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label={t("world.title")}
        className="block size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 sm:p-3">
        <div className="grid max-w-[min(26rem,70%)] gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink bg-paper-card px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:text-sm">
              <MapPin className="size-4" aria-hidden />
              {t(`world.areas.${progress.area}`)}
            </span>
            {carried > 0 ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink bg-accent px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:text-sm">
                <Sprout className="size-4" aria-hidden />
                {t("world.carrying", { carried })}
              </span>
            ) : null}
          </div>
          {/* Tap to fold it away on a small screen; a new goal unfolds it. */}
          <button
            type="button"
            onClick={() => {
              setGoalFolded((folded) => !folded);
              // Keys only reach the world through the canvas.
              canvasRef.current?.focus({ preventScroll: true });
            }}
            aria-expanded={!goalFolded}
            className={cn(
              STICKY_NOTE,
              "pointer-events-auto grid -rotate-1 justify-items-start px-3 py-2 text-left text-sm sm:text-base",
            )}
          >
            <span className="flex items-center gap-1.5 font-cute text-xs font-bold text-ink/70">
              <NotebookPen className="size-3.5" aria-hidden />
              {t("world.goal")}
              {goalFolded ? (
                <ChevronDown className="size-3.5" aria-hidden />
              ) : null}
            </span>
            <span
              aria-live="polite"
              className={cn("font-cute text-ink", goalFolded && "sr-only")}
            >
              {goalText}
            </span>
          </button>
        </div>
        <div className="pointer-events-auto flex items-start gap-2">
          <StickerButton
            size="sm"
            onClick={onPause}
            aria-label={t("menu.pause")}
            title={t("menu.pause")}
          >
            <Menu className="size-4" aria-hidden />
          </StickerButton>
          {found ? (
            <StickerButton
              size="sm"
              tone="primary"
              className="relative"
              aria-pressed={notebookOpen}
              title={t("notebook.open")}
              onClick={() => toggleNotebook(!notebookOpen)}
            >
              <BookOpen className="size-4" aria-hidden />
              <span className="whitespace-nowrap">{t("notebook.toggle")}</span>
              {notebookNew ? (
                <span className="absolute -top-1.5 -right-1.5 size-3.5 rounded-full border-2 border-ink bg-destructive">
                  <span className="sr-only">{t("notebook.newMark")}</span>
                </span>
              ) : null}
            </StickerButton>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 flex justify-center px-3",
          // Above the prompt, and above the stick and button on touch.
          touch ? "bottom-48" : "bottom-16 sm:bottom-20",
        )}
      >
        <AnimatePresence>
          {notice && !dialogue ? (
            <motion.p
              key={notice.kind}
              role="status"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-md rounded-2xl border-2 border-ink bg-paper-card px-4 py-1.5 text-center font-cute text-sm font-bold text-ink"
            >
              {notice.kind === "remind"
                ? t("world.remind", { goal: goalText })
                : notice.kind === "startled"
                  ? t(`world.startled.${notice.flock}`)
                  : notice.kind === "note"
                    ? t(`world.notes.${notice.thing}`)
                    : notice.kind === "area"
                      ? t(`world.areas.${notice.area}`)
                      : t(`world.${notice.kind}`, {
                          carried,
                          left: netsLeft(progress),
                        })}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      {chapterEnd ? (
        <ChapterEndCard
          progress={progress}
          onStay={() => {
            setChapterEnd(false);
            canvasRef.current?.focus({ preventScroll: true });
          }}
          onMenu={onMenu}
        />
      ) : null}

      {notebookOpen ? (
        <NotebookBook
          key={discovery ?? "browse"}
          progress={progress}
          animals={animals}
          discovery={discovery}
          onClose={() => toggleNotebook(false)}
        />
      ) : null}

      {dialogue ? (
        <div
          className={cn(
            // A notebook line opens the whole book over the game.
            writingInBook
              ? "absolute inset-0 z-20"
              : "absolute inset-x-0 bottom-0 mx-auto max-w-3xl p-3 sm:p-4",
          )}
        >
          <DialogueBox
            chapter={CHAPTER_1}
            cursor={dialogue.cursor}
            fill={writingInBook}
            charsPerSecond={charsPerSecond}
            onChange={(cursor) =>
              setDialogue((open) => open && { ...open, cursor })
            }
            onDone={finishDialogue}
            renderNotebook={({ line, text, next }) => (
              <NotebookWriting
                line={line}
                text={text}
                next={next}
                progress={progress}
                animals={animals}
              />
            )}
          />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 grid justify-items-center gap-2 p-3">
          {/* Its own row, so a long "Hold … to …" never squeezes between the controls. */}
          <p
            aria-live="polite"
            className="mb-1 max-w-full rounded-2xl bg-ink/70 px-3 py-1 text-center text-xs text-paper-card empty:hidden sm:text-sm"
          >
            {prompt ??
              (hud.waiting ? t("world.waiting") : touch ? "" : t("world.hint"))}
          </p>
          {touch ? (
            <div className="flex w-full items-end justify-between">
              <div className="pointer-events-auto">
                <TouchJoystick
                  label={t("world.joystick")}
                  onMove={(x, y) => {
                    stickRef.current = { x, y };
                  }}
                />
              </div>
              <div className="pointer-events-auto">
                <ActionButton
                  label={prompt ?? t("world.action")}
                  active={prompt !== null}
                  onHold={(held) => {
                    heldRef.current = held;
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** The end of chapter 1: the ending reached, then the menu or a last walk. */
function ChapterEndCard({
  progress,
  onStay,
  onMenu,
}: {
  progress: ChapterProgress;
  onStay: () => void;
  onMenu: () => void;
}) {
  const t = useTranslations("soTay");
  const [ending] = reachedEndings(progress);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="so-tay-chapter-end"
      className="absolute inset-0 z-30 grid place-items-center bg-ink/55 p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        className="grid w-full max-w-md gap-4 rounded-3xl border-2 border-ink bg-paper-card p-6 text-center text-ink shadow-[6px_6px_0_var(--ink)]"
      >
        <p className="font-cute text-xs font-bold tracking-wide text-ink/60 uppercase">
          {t("menu.chapter")}
        </p>
        <h2 id="so-tay-chapter-end" className="font-display text-3xl font-bold">
          {t("chapterEnd.title")}
        </h2>
        {ending ? (
          <div className="grid gap-1 rounded-2xl border-2 border-ink bg-paper p-4">
            <p className="flex items-center justify-center gap-2 font-cute font-bold">
              <Trophy className="size-4 text-primary" aria-hidden />
              {t(`endings.list.${ending}.title`)}
            </p>
            <p className="text-sm text-ink/80">
              {t(`endings.list.${ending}.body`)}
            </p>
          </div>
        ) : null}
        <p className="text-sm text-ink/75">{t("chapterEnd.replay")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <StickerButton tone="primary" onClick={onMenu} autoFocus>
            {t("menu.toMenu")}
          </StickerButton>
          <StickerButton onClick={onStay}>{t("chapterEnd.stay")}</StickerButton>
        </div>
      </motion.div>
    </div>
  );
}
