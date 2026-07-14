import assert from "node:assert/strict";
import test from "node:test";

import {
  MORPH_CHAPTER_COUNT,
  MORPH_HOLD_RATIO,
  resolveMorphProgress,
} from "./animal-morph-progress";

test("exports the morph chapter constants", () => {
  assert.equal(MORPH_CHAPTER_COUNT, 4);
  assert.equal(MORPH_HOLD_RATIO, 0.6);
});

test("clamps progress outside the scroll range to endpoint holds", () => {
  for (const progress of [-0.25, Number.NEGATIVE_INFINITY, Number.NaN]) {
    assert.deepEqual(resolveMorphProgress(progress), {
      chapterIndex: 0,
      sourceIndex: 0,
      targetIndex: 0,
      morphProgress: 0,
      phase: "hold",
    });
  }

  for (const progress of [1.25, Number.POSITIVE_INFINITY]) {
    assert.deepEqual(resolveMorphProgress(progress), {
      chapterIndex: 3,
      sourceIndex: 3,
      targetIndex: 3,
      morphProgress: 0,
      phase: "hold",
    });
  }
});

test("holds the active animal through the first 60 percent of a chapter", () => {
  const progressEpsilon = 1e-7;

  assert.deepEqual(resolveMorphProgress(0.1), {
    chapterIndex: 0,
    sourceIndex: 0,
    targetIndex: 0,
    morphProgress: 0,
    phase: "hold",
  });
  assert.deepEqual(resolveMorphProgress(0.35), {
    chapterIndex: 1,
    sourceIndex: 1,
    targetIndex: 1,
    morphProgress: 0,
    phase: "hold",
  });

  for (const [threshold, chapterIndex] of [
    [0.15, 0],
    [0.4, 1],
    [0.65, 2],
  ] as const) {
    assert.deepEqual(resolveMorphProgress(threshold), {
      chapterIndex,
      sourceIndex: chapterIndex,
      targetIndex: chapterIndex,
      morphProgress: 0,
      phase: "hold",
    });

    const afterThreshold = resolveMorphProgress(threshold + progressEpsilon);
    assert.equal(afterThreshold.chapterIndex, chapterIndex);
    assert.equal(afterThreshold.sourceIndex, chapterIndex);
    assert.equal(afterThreshold.targetIndex, chapterIndex + 1);
    assert.equal(afterThreshold.phase, "transition");
    assert.ok(afterThreshold.morphProgress > 0);
  }
});

test("morphs between adjacent animals during the final 40 percent", () => {
  const oneThirdTransition =
    (MORPH_HOLD_RATIO + (1 - MORPH_HOLD_RATIO) / 3) / MORPH_CHAPTER_COUNT;

  assert.deepEqual(resolveMorphProgress(0.2), {
    chapterIndex: 0,
    sourceIndex: 0,
    targetIndex: 1,
    morphProgress: 0.5,
    phase: "transition",
  });
  assert.deepEqual(resolveMorphProgress(0.45), {
    chapterIndex: 1,
    sourceIndex: 1,
    targetIndex: 2,
    morphProgress: 0.5,
    phase: "transition",
  });
  assert.equal(
    resolveMorphProgress(oneThirdTransition).morphProgress,
    0.333333,
  );
});

test("resolves exact quarter boundaries to the next chapter", () => {
  for (const [progress, chapterIndex] of [
    [0.25, 1],
    [0.5, 2],
    [0.75, 3],
  ] as const) {
    assert.deepEqual(resolveMorphProgress(progress), {
      chapterIndex,
      sourceIndex: chapterIndex,
      targetIndex: chapterIndex,
      morphProgress: 0,
      phase: "hold",
    });
  }
});

test("is deterministic when scroll direction reverses and keeps morph progress bounded", () => {
  const beforeReverse = resolveMorphProgress(0.7);
  const laterState = resolveMorphProgress(0.9);
  const afterReverse = resolveMorphProgress(0.7);

  assert.deepEqual(beforeReverse, {
    chapterIndex: 2,
    sourceIndex: 2,
    targetIndex: 3,
    morphProgress: 0.5,
    phase: "transition",
  });
  assert.deepEqual(afterReverse, beforeReverse);
  assert.equal(laterState.phase, "hold");

  for (const state of [beforeReverse, laterState, afterReverse]) {
    assert.ok(state.morphProgress >= 0);
    assert.ok(state.morphProgress <= 1);
  }
});
