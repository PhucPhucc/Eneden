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
  assert.deepEqual(resolveMorphProgress(-0.25), {
    chapterIndex: 0,
    sourceIndex: 0,
    targetIndex: 0,
    morphProgress: 0,
    phase: "hold",
  });
  assert.deepEqual(resolveMorphProgress(1.25), {
    chapterIndex: 3,
    sourceIndex: 3,
    targetIndex: 3,
    morphProgress: 0,
    phase: "hold",
  });
});

test("holds the active animal during the first 60 percent of a chapter", () => {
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
});

test("morphs between adjacent animals during the final 40 percent", () => {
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
});

test("resolves exact quarter boundaries to the next chapter", () => {
  assert.equal(resolveMorphProgress(0.25).chapterIndex, 1);
  assert.equal(resolveMorphProgress(0.5).chapterIndex, 2);
  assert.equal(resolveMorphProgress(0.75).chapterIndex, 3);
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
