import { STORY_FLAGS } from "@/data/so-tay/chuong-1";
import { AREAS } from "@/data/so-tay/world";
import { isRecord } from "@/lib/guards";
import type {
  AreaExit,
  AreaId,
  Beat,
  ChapterProgress,
  StoryFlag,
} from "@/types/so-tay";

/**
 * Quest state of "Sổ Tay Của Ngoại": which beats are done, which flags the
 * dialogue set, and which area the player is in. Pure and immutable, so the
 * saved progress is plain data.
 */

export function createChapterProgress(): ChapterProgress {
  return { area: "nha-ngoai", done: [], flags: [] };
}

const isOpen = (beat: Beat, done: readonly string[]) =>
  !done.includes(beat.id) &&
  (beat.requires ?? []).every((id) => done.includes(id));

/** The goal on screen: the first open beat, or null once all are done. */
export function nextBeat(
  beats: readonly Beat[],
  progress: ChapterProgress,
): Beat | null {
  return beats.find((beat) => isOpen(beat, progress.done)) ?? null;
}

function openHere(
  beats: readonly Beat[],
  progress: ChapterProgress,
  matches: (beat: Beat) => boolean,
): Beat | null {
  return (
    beats.find(
      (beat) =>
        beat.area === progress.area &&
        isOpen(beat, progress.done) &&
        matches(beat),
    ) ?? null
  );
}

/** A beat that plays as soon as the player is in this area. */
export const arrivalBeat = (
  beats: readonly Beat[],
  progress: ChapterProgress,
) => openHere(beats, progress, (beat) => beat.trigger.kind === "arrive");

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

/** The beat a flock photo plays, if one is open. */
export const photoBeat = (beats: readonly Beat[], progress: ChapterProgress) =>
  openHere(beats, progress, (beat) => beat.trigger.kind === "photo");

/** Marks a beat done; `flags` are the ones its dialogue ended with. */
export function completeBeat(
  progress: ChapterProgress,
  beatId: string,
  flags: readonly StoryFlag[],
): ChapterProgress {
  return {
    ...progress,
    done: progress.done.includes(beatId)
      ? progress.done
      : [...progress.done, beatId],
    flags: [...new Set(flags)].sort(),
  };
}

export const enterArea = (
  progress: ChapterProgress,
  area: AreaId,
): ChapterProgress => ({ ...progress, area });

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
  return {
    area: value.area,
    done: value.done.filter(
      (id): id is string => typeof id === "string" && known.has(id),
    ),
    flags: [...new Set(value.flags.filter(isFlag))].sort(),
  };
}
