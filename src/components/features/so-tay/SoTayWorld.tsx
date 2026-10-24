"use client";

import { MapPin, NotebookPen, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { type RefObject, useEffect, useRef, useState } from "react";

import { useGameCanvas } from "@/components/features/games/adventure/use-game-canvas";
import {
  ActionButton,
  TouchJoystick,
} from "@/components/features/ranger/TouchControls";
import {
  INK_SHADOW,
  StickerButton,
  STICKY_NOTE,
} from "@/components/ui/journal";
import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import {
  AREA_TILES,
  AREAS,
  CHAPTER_1_BEATS,
  EDI_JOINS_AFTER,
  FLOCK,
  HOLD_SECONDS,
  THINGS,
} from "@/data/so-tay/world";
import {
  COARSE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  useMediaQuery,
} from "@/hooks/use-media-query";
import { bindRangerKeyboard, keyboardMove } from "@/lib/ranger-input";
import { clampInput, parseZoneMap } from "@/lib/ranger-world";
import { randomSeed, seededRoller } from "@/lib/seeded-random";
import { type DialogueCursor, startScene } from "@/lib/so-tay-dialogue";
import {
  arrivalBeat,
  beatForThing,
  completeBeat,
  enterArea,
  exitOpen,
  isDone,
  nextBeat,
  photoBeat,
} from "@/lib/so-tay-quest";
import {
  createWorldState,
  exitAt,
  stepEdi,
  stepFlock,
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
  StoryFlag,
  ThingVerb,
  WorldThing,
} from "@/types/so-tay";

import { DialogueBox } from "./DialogueBox";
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
const NOTICE_MS = 4500;
/** A beat of quiet before an arrival scene, so the area shows first. */
const ARRIVAL_DELAY_MS = 600;

type Notice =
  | { kind: "remind" }
  | { kind: "startled" }
  | { kind: "area"; area: AreaId }
  | { kind: "note"; thing: string };

interface Hud {
  target: { verb: ThingVerb; thing: string } | { verb: "photo" } | null;
}

const targetKey = (target: WorldTarget | null) =>
  !target
    ? ""
    : target.kind === "thing"
      ? `thing:${target.thing.id}`
      : `photo:${target.bird.id}`;

function enter(area: AreaId, at: { x: number; y: number }, seed: number) {
  const inner = seededRoller(seed);
  return createWorldState(at, area === FLOCK.area, () => inner.roll());
}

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
          : !thing.secret && beatForThing(BEATS, progress, thing.id) !== null,
      )
      .map(({ id }) => id),
  );
}

/** Things whose beat is over, like the chest once the notebook is out. */
const emptiedThings = (
  things: readonly WorldThing[],
  progress: ChapterProgress,
) =>
  new Set(
    things
      .filter(
        (thing) =>
          !thing.person &&
          thingBeats(thing).some(({ id }) => isDone(progress, id)),
      )
      .map(({ id }) => id),
  );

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
  onSave,
  onRestart,
}: {
  progress: ChapterProgress;
  images: RefObject<SoTayImages>;
  onSave: (progress: ChapterProgress) => void;
  onRestart: () => void;
}) {
  const t = useTranslations("soTay");
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const [touched, setTouched] = useState(false);
  const touch = coarse || touched;
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(initial);
  const progressRef = useRef(initial);
  const [firstWorld] = useState(() =>
    enter(initial.area, startOf(initial.area), randomSeed()),
  );
  const [firstRoll] = useState(() => seededRoller(randomSeed()));
  const worldRef = useRef<WorldState>(firstWorld);
  const rollRef = useRef(firstRoll);
  const keysRef = useRef(new Set<string>());
  const stickRef = useRef({ x: 0, y: 0 });
  const heldRef = useRef(false);
  const holdRef = useRef({ key: "", progress: 0, consumed: false });
  const cacheRef = useRef<SoTaySceneCache>({});
  const timeRef = useRef(0);
  const hudAtRef = useRef(0);
  const startledAtRef = useRef(-Infinity);
  const remindAtRef = useRef(-Infinity);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [dialogue, setDialogue] = useState<{
    beat: Beat;
    cursor: DialogueCursor;
  } | null>(null);
  const dialogueRef = useRef(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [hud, setHud] = useState<Hud>({ target: null });

  const goal = nextBeat(BEATS, progress);
  const goalText = t(`objectives.${goal?.id ?? "more"}`);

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
    save(completeBeat(progressRef.current, dialogue.beat.id, flags));
    dialogueRef.current = false;
    setDialogue(null);
    canvasRef.current?.focus({ preventScroll: true });
  };

  const perform = (target: WorldTarget) => {
    const current = progressRef.current;
    if (target.kind === "photo") {
      const beat = photoBeat(BEATS, current);
      if (beat) play(beat);
      return;
    }
    const { thing } = target;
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
    worldRef.current = enter(to, at, randomSeed());
    holdRef.current = { key: "", progress: 0, consumed: false };
    save(enterArea(progressRef.current, to));
    showNotice({ kind: "area", area: to });
  };

  // Arrival scenes: at the start and whenever the area changes.
  const arrival = arrivalBeat(BEATS, progress);
  useEffect(() => {
    if (!arrival) return;
    const timer = setTimeout(() => {
      dialogueRef.current = true;
      heldRef.current = false;
      setDialogue(openBeat(arrival, progressRef.current));
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [arrival]);

  useGameCanvas(canvasRef, dialogue === null, (ctx, width, height, dt) => {
    const world = worldRef.current;
    const current = progressRef.current;
    const areaNow = AREAS[current.area];
    const map = MAPS[current.area];
    const things = THINGS.filter((thing) => thing.area === current.area);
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
        things,
        {
          x: direction.x,
          y: direction.y,
          pace: direction.magnitude ? pace : 0,
        },
        dt,
      );
      const wasCalm = !world.birds.some(({ mood }) => mood === "flee");
      stepFlock(world, map, dt, () => rollRef.current.roll());
      stepEdi(world, dt);
      const now = performance.now();
      if (
        wasCalm &&
        world.birds.some(({ mood }) => mood === "flee") &&
        now - startledAtRef.current > 12_000
      ) {
        startledAtRef.current = now;
        showNotice({ kind: "startled" });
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
      photoBeat(BEATS, current) !== null,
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
      setHud({
        target: !target
          ? null
          : target.kind === "photo"
            ? { verb: "photo" }
            : { verb: target.thing.verb, thing: target.thing.id },
      });
    }
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.focus({ preventScroll: true });
    frameRef.current?.scrollIntoView({ block: "start" });
    return bindRangerKeyboard({
      surface: canvas,
      windowTarget: window,
      documentTarget: document,
      keys: keysRef.current,
      isPlaying: () => !dialogueRef.current,
      onAction: (held) => {
        heldRef.current = held;
      },
    });
  }, []);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  // "Hold E to …" or "Press E to …", so nobody taps where they must hold.
  const action = !hud.target
    ? null
    : hud.target.verb === "photo"
      ? t("world.prompt.photo")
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
      ref={frameRef}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") setTouched(true);
      }}
      className={cn(
        "relative h-[calc(100svh-7.5rem)] max-h-[760px] min-h-[460px] w-full scroll-mt-24 overflow-hidden rounded-3xl border-2 border-ink bg-[#2f5a2a] md:scroll-mt-28",
        INK_SHADOW.lg,
      )}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label={t("world.title")}
        className="block size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 sm:p-3">
        <div className="grid max-w-[min(26rem,70%)] gap-1.5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink bg-paper-card px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:text-sm">
            <MapPin className="size-4" aria-hidden />
            {t(`world.areas.${progress.area}`)}
          </span>
          <div
            className={cn(
              STICKY_NOTE,
              "-rotate-1 px-3 py-2 text-sm sm:text-base",
            )}
            aria-live="polite"
          >
            <span className="flex items-center gap-1.5 font-cute text-xs font-bold text-ink/70">
              <NotebookPen className="size-3.5" aria-hidden />
              {t("world.goal")}
            </span>
            <span className="font-cute text-ink">{goalText}</span>
          </div>
        </div>
        <StickerButton
          size="sm"
          className="pointer-events-auto"
          onClick={onRestart}
        >
          <RotateCcw className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">{t("world.restart")}</span>
        </StickerButton>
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
                  ? t("world.startled")
                  : notice.kind === "note"
                    ? t(`world.notes.${notice.thing}`)
                    : t(`world.areas.${notice.area}`)}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      {dialogue ? (
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl p-3 sm:p-4">
          <DialogueBox
            chapter={CHAPTER_1}
            cursor={dialogue.cursor}
            onChange={(cursor) =>
              setDialogue((current) => current && { ...current, cursor })
            }
            onDone={finishDialogue}
          />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 grid justify-items-center gap-2 p-3">
          {/* Its own row, so a long "Hold … to …" never squeezes between the controls. */}
          <p
            aria-live="polite"
            className="mb-1 max-w-full rounded-2xl bg-ink/70 px-3 py-1 text-center text-xs text-paper-card empty:hidden sm:text-sm"
          >
            {prompt ?? (touch ? "" : t("world.hint"))}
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
