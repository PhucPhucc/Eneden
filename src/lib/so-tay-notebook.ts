import {
  NOTEBOOK,
  NOTEBOOK_FOUND_AFTER,
  type NotebookSpecies,
  type PhotoTier,
} from "@/data/so-tay/notebook";
import { isDone } from "@/lib/so-tay-quest";
import type { ChapterProgress } from "@/types/so-tay";

/**
 * What ông's notebook shows for some progress: which pages have coloured
 * in, which lines are written and which photos are taken. Pure, so the
 * book and its "new" mark are tested without React.
 */

export const isNotebookFound = (progress: ChapterProgress) =>
  isDone(progress, NOTEBOOK_FOUND_AFTER);

/** Met again in this chapter: the page's ink is back. */
export const isMet = (page: NotebookSpecies, progress: ChapterProgress) =>
  page.metAfter !== undefined && isDone(progress, page.metAfter);

/**
 * A photo slot: taken; still to find; lost this playthrough (the nests were
 * disturbed); or not in chapter 1 at all.
 */
export type PhotoState = "taken" | "open" | "lost" | "later";

export function photoState(
  page: NotebookSpecies,
  tier: PhotoTier,
  progress: ChapterProgress,
): PhotoState {
  const beat = page.photos[tier];
  if (beat === undefined) return "later";
  if (isDone(progress, beat)) return "taken";
  const lock = page.locks?.[tier];
  return lock && progress.flags.includes(lock) ? "lost" : "open";
}

export const isPhotoTaken = (
  page: NotebookSpecies,
  tier: PhotoTier,
  progress: ChapterProgress,
) => {
  const beat = page.photos[tier];
  return beat !== undefined && isDone(progress, beat);
};

export interface PageLine {
  line: string;
  /** Being written right now (the dialogue is on this line). */
  writing: boolean;
}

/**
 * Lines on a page. With `writing` (a notebook line playing now), the page
 * shows everything up to that line, so earlier lines of the same scene are
 * there before their beat is saved.
 */
export function pageLines(
  page: NotebookSpecies,
  progress: ChapterProgress,
  writing?: string,
): PageLine[] {
  const at = writing
    ? page.entries.findIndex(({ line }) => line === writing)
    : -1;
  return page.entries
    .filter(
      ({ after }, index) =>
        (at >= 0 && index <= at) || (at < 0 && isDone(progress, after)),
    )
    .map(({ line }) => ({ line, writing: line === writing }));
}

/** The page a notebook line is written on. */
export const pageOfLine = (line: string) =>
  NOTEBOOK.find(({ entries }) => entries.some((entry) => entry.line === line));

export const metCount = (progress: ChapterProgress) =>
  NOTEBOOK.filter((page) => isMet(page, progress)).length;

/**
 * Everything written so far (lines, met pages, photos): when it grows,
 * the notebook button shows a "new" mark until the book is opened.
 */
export const notebookSize = (progress: ChapterProgress) =>
  NOTEBOOK.reduce(
    (sum, page) =>
      sum +
      pageLines(page, progress).length +
      Number(isMet(page, progress)) +
      Object.values(page.photos).filter((beat) => isDone(progress, beat))
        .length,
    0,
  );

/** Pages that colour in between two saves: the species just discovered. */
export const newlyMet = (before: ChapterProgress, after: ChapterProgress) =>
  NOTEBOOK.filter((page) => !isMet(page, before) && isMet(page, after)).map(
    ({ id }) => id,
  );
