export const MORPH_CHAPTER_COUNT = 4;
export const MORPH_HOLD_RATIO = 0.6;

export interface MorphProgressState {
  chapterIndex: number;
  sourceIndex: number;
  targetIndex: number;
  morphProgress: number;
  phase: "hold" | "transition";
}

export function resolveMorphProgress(progress: number): MorphProgressState {
  const normalizedProgress = Number.isNaN(progress) ? 0 : progress;
  const clampedProgress = Math.min(1, Math.max(0, normalizedProgress));
  const chapterIndex = Math.min(
    Math.floor(clampedProgress * MORPH_CHAPTER_COUNT),
    MORPH_CHAPTER_COUNT - 1,
  );
  const isFinalChapter = chapterIndex === MORPH_CHAPTER_COUNT - 1;
  const holdBoundary = (chapterIndex + MORPH_HOLD_RATIO) / MORPH_CHAPTER_COUNT;

  if (isFinalChapter || clampedProgress <= holdBoundary) {
    return {
      chapterIndex,
      sourceIndex: chapterIndex,
      targetIndex: chapterIndex,
      morphProgress: 0,
      phase: "hold",
    };
  }

  const localProgress = clampedProgress * MORPH_CHAPTER_COUNT - chapterIndex;
  const transitionProgress =
    (localProgress - MORPH_HOLD_RATIO) / (1 - MORPH_HOLD_RATIO);

  return {
    chapterIndex,
    sourceIndex: chapterIndex,
    targetIndex: chapterIndex + 1,
    morphProgress: Math.round(transitionProgress * 1_000_000) / 1_000_000,
    phase: "transition",
  };
}
