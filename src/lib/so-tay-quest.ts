import { STORY_FLAGS } from "@/data/so-tay/chuong-1";
import { AREAS, THINGS } from "@/data/so-tay/world";
import { isRecord } from "@/lib/guards";
import type {
  AreaExit,
  AreaId,
  Beat,
  ChapterProgress,
  StoryFlag,
  WorldThing,
} from "@/types/so-tay";

/**
 * Quest state of "Sổ Tay Của Ngoại": which beats are done, which flags the
 * dialogue set, and which area the player is in. Pure and immutable, so the
 * saved progress is plain data.
 */

export function createChapterProgress(): ChapterProgress {
  return { area: "nha-ngoai", done: [], flags: [], tasks: [] };
}

const isOpen = (beat: Beat, { done, tasks, flags }: ChapterProgress) =>
  !done.includes(beat.id) &&
  (beat.requires ?? []).every((id) => done.includes(id)) &&
  (!beat.until || !done.includes(beat.until)) &&
  (beat.needs ?? []).every((task) => tasks.includes(task)) &&
  (!beat.without || !flags.includes(beat.without));

/**
 * The goal on screen: the first open beat that is not a side beat, or null
 * once all are done.
 */
export function nextBeat(
  beats: readonly Beat[],
  progress: ChapterProgress,
): Beat | null {
  return beats.find((beat) => !beat.optional && isOpen(beat, progress)) ?? null;
}

function openHere(
  beats: readonly Beat[],
  progress: ChapterProgress,
  matches: (beat: Beat) => boolean,
): Beat | null {
  return (
    beats.find(
      (beat) =>
        beat.area === progress.area && isOpen(beat, progress) && matches(beat),
    ) ?? null
  );
}

/**
 * A beat that plays by itself in this area: on arriving, or once all its
 * tasks are done (the fourth plot planted).
 */
export const autoBeat = (beats: readonly Beat[], progress: ChapterProgress) =>
  openHere(
    beats,
    progress,
    ({ trigger }) =>
      trigger.kind === "arrive" ||
      (trigger.kind === "tasks" &&
        trigger.tasks.every((task) => progress.tasks.includes(task))),
  );

/** An open "stand still and wait" beat in this area. */
export const waitBeat = (beats: readonly Beat[], progress: ChapterProgress) =>
  openHere(beats, progress, ({ trigger }) => trigger.kind === "wait");

/** An open "come near" beat whose spot is within reach of `at`. */
export const nearBeat = (
  beats: readonly Beat[],
  progress: ChapterProgress,
  at: { x: number; y: number },
) =>
  openHere(
    beats,
    progress,
    ({ trigger }) =>
      trigger.kind === "near" &&
      Math.hypot(at.x - trigger.at.x, at.y - trigger.at.y) <= trigger.radius,
  );

/** The beat using this thing plays, if one is open. */
export const beatForThing = (
  beats: readonly Beat[],
  progress: ChapterProgress,
  thing: string,
) =>
  openHere(
    beats,
    progress,
    ({ trigger }) => trigger.kind === "use" && trigger.thing === thing,
  );

/** The beat a photo of this species plays, if one is open. */
export const photoBeat = (
  beats: readonly Beat[],
  progress: ChapterProgress,
  species: string,
  /** The flock's patch now; beats tied to another patch stay shut. */
  patch?: number,
) =>
  openHere(
    beats,
    progress,
    ({ trigger }) =>
      trigger.kind === "photo" &&
      trigger.species === species &&
      (trigger.patch === undefined || trigger.patch === patch),
  );

export const isTaskDone = (progress: ChapterProgress, thing: string) =>
  progress.tasks.includes(thing);

/** Seedlings, pond plots and nets: things that are used up once. */
export const isTaskThing = (thing: WorldThing) =>
  thing.verb === "pick" || thing.verb === "plant" || thing.task !== undefined;

/** Whether the story has this thing in the world now (chú Tư comes and goes). */
export const isPresent = (thing: WorldThing, progress: ChapterProgress) =>
  (!thing.after || isDone(progress, thing.after)) &&
  (!thing.until || !isDone(progress, thing.until)) &&
  (!thing.flag || progress.flags.includes(thing.flag)) &&
  (!thing.withoutFlag || !progress.flags.includes(thing.withoutFlag));

/** Marks a one-off task (a seedling pulled, a plot planted) done. */
export const completeTask = (
  progress: ChapterProgress,
  thing: string,
): ChapterProgress =>
  isTaskDone(progress, thing)
    ? progress
    : { ...progress, tasks: [...progress.tasks, thing] };

const countDone = (progress: ChapterProgress, verb: "pick" | "plant") =>
  THINGS.filter(
    (thing) => thing.verb === verb && isTaskDone(progress, thing.id),
  ).length;

/** Seedlings in Út's hands: pulled but not planted yet. */
export const seedlingsCarried = (progress: ChapterProgress) =>
  countDone(progress, "pick") - countDone(progress, "plant");

export const plotsPlanted = (progress: ChapterProgress) =>
  countDone(progress, "plant");

/**
 * Marks a beat done; `flags` are the ones its dialogue ended with. A
 * repeating beat (a wrong release site) keeps its flags but stays open.
 */
export function completeBeat(
  progress: ChapterProgress,
  beat: string | Beat,
  flags: readonly StoryFlag[],
): ChapterProgress {
  const id = typeof beat === "string" ? beat : beat.id;
  const repeats = typeof beat !== "string" && beat.repeat === true;
  return {
    ...progress,
    done:
      repeats || progress.done.includes(id)
        ? progress.done
        : [...progress.done, id],
    flags: [...new Set(flags)].sort(),
  };
}

/** Sets a flag the world raised itself (walking into the nest ring). */
export const addFlag = (
  progress: ChapterProgress,
  flag: StoryFlag,
): ChapterProgress =>
  progress.flags.includes(flag)
    ? progress
    : { ...progress, flags: [...progress.flags, flag].sort() };

/** Moves to another area; the spot saved in the old one no longer applies. */
export const enterArea = (
  progress: ChapterProgress,
  area: AreaId,
): ChapterProgress => ({ ...progress, area, at: undefined });

/** Remembers where Út stands, to pick up there next time. */
export const withPosition = (
  progress: ChapterProgress,
  at: { x: number; y: number },
): ChapterProgress => ({
  ...progress,
  at: { x: Math.round(at.x * 100) / 100, y: Math.round(at.y * 100) / 100 },
});

export const isDone = (progress: ChapterProgress, beatId: string) =>
  progress.done.includes(beatId);

export const exitOpen = (exit: AreaExit, progress: ChapterProgress) =>
  !exit.requires || isDone(progress, exit.requires);

const isAreaId = (value: unknown): value is AreaId =>
  typeof value === "string" && Object.hasOwn(AREAS, value);

const isFlag = (value: unknown): value is StoryFlag =>
  STORY_FLAGS.includes(value as StoryFlag);

/**
 * Reads saved progress, dropping beats this build no longer has. Anything
 * unreadable starts the chapter over.
 */
export function parseChapterProgress(
  value: unknown,
  beats: readonly Beat[],
): ChapterProgress | null {
  if (!isRecord(value) || !isAreaId(value.area)) return null;
  if (!Array.isArray(value.done) || !Array.isArray(value.flags)) return null;
  const known = new Set(beats.map(({ id }) => id));
  const taskThings = new Set(THINGS.filter(isTaskThing).map(({ id }) => id));
  // Saves from before quest 2 have no tasks yet.
  const tasks: unknown[] = Array.isArray(value.tasks) ? value.tasks : [];
  return {
    area: value.area,
    done: value.done.filter(
      (id): id is string => typeof id === "string" && known.has(id),
    ),
    flags: [...new Set(value.flags.filter(isFlag))].sort(),
    tasks: [
      ...new Set(
        tasks.filter(
          (id): id is string => typeof id === "string" && taskThings.has(id),
        ),
      ),
    ],
    ...(isSpot(value.at, value.area) ? { at: value.at } : {}),
  };
}

/** A saved spot inside its area's map (the caller still checks walls). */
function isSpot(
  value: unknown,
  area: AreaId,
): value is { x: number; y: number } {
  if (!isRecord(value)) return false;
  const { x, y } = value;
  const { rows } = AREAS[area];
  return (
    typeof x === "number" &&
    typeof y === "number" &&
    x >= 0 &&
    y >= 0 &&
    y < rows.length &&
    x < rows[0].length
  );
}

/** Plants a plot with a carried seedling; null with empty hands. */
export function plantPlot(
  progress: ChapterProgress,
  plot: string,
): ChapterProgress | null {
  if (seedlingsCarried(progress) <= 0 || isTaskDone(progress, plot)) {
    return null;
  }
  return completeTask(progress, plot);
}
