import assert from "node:assert/strict";
import { test } from "node:test";

import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import { NOTEBOOK } from "@/data/so-tay/notebook";
import { CHAPTER_1_BEATS } from "@/data/so-tay/world";
import { SLUG_PATTERN } from "@/lib/guards";
import {
  isMet,
  isNotebookFound,
  isPhotoTaken,
  metCount,
  newlyMet,
  notebookSize,
  pageLines,
  pageOfLine,
  photoState,
} from "@/lib/so-tay-notebook";
import { createChapterProgress } from "@/lib/so-tay-quest";
import type { ChapterProgress } from "@/types/so-tay";

const at = (...done: string[]): ChapterProgress => ({
  ...createChapterProgress(),
  done,
});

const page = (id: string) => NOTEBOOK.find((item) => item.id === id)!;

test("every notebook line of the script has a page, and pages point at real beats", () => {
  const beats = new Set(CHAPTER_1_BEATS.map(({ id }) => id));
  for (const steps of Object.values(CHAPTER_1.scenes)) {
    for (const step of steps) {
      if ("line" in step && step.by === "notebook") {
        assert.ok(pageOfLine(step.line), `${step.line} has no page`);
      }
    }
  }
  for (const { id, metAfter, entries, photos } of NOTEBOOK) {
    assert.match(id, SLUG_PATTERN);
    for (const beat of [metAfter, ...Object.values(photos)]) {
      if (beat) assert.ok(beats.has(beat), `${id}: unknown beat ${beat}`);
    }
    // Lines of quests still to build wait on a scene of the same name.
    for (const { line, after } of entries) {
      assert.ok(
        beats.has(after) || CHAPTER_1.scenes[after],
        `${id}: ${line} waits on unknown ${after}`,
      );
    }
  }
});

test("the notebook appears once found, with ông's faded crane page", () => {
  assert.equal(isNotebookFound(at("intro-arrival")), false);
  const found = at("intro-arrival", "intro-notebook");
  assert.equal(isNotebookFound(found), true);
  assert.deepEqual(
    pageLines(page("seu-dau-do"), found).map(({ line }) => line),
    ["intro.08", "intro.09"],
  );
  assert.equal(isMet(page("seu-dau-do"), found), false);
  assert.equal(metCount(found), 0);
});

test("a page colours in and fills up as the quest goes", () => {
  const coOc = page("co-oc");
  const shells = at("intro-notebook", "q1-shells");
  assert.deepEqual(pageLines(coOc, shells), [
    { line: "q1.04", writing: false },
  ]);
  assert.equal(isMet(coOc, shells), false);
  assert.equal(isPhotoTaken(coOc, "behaviour", shells), false);

  const photo = at("intro-notebook", "q1-shells", "q1-photo");
  assert.equal(pageLines(coOc, photo).length, 2);
  assert.equal(isMet(coOc, photo), true);
  assert.equal(isPhotoTaken(coOc, "behaviour", photo), true);
  assert.equal(isPhotoTaken(coOc, "common", photo), false);
  assert.ok(notebookSize(photo) > notebookSize(shells));
});

test("while a line is written, the page shows it and the lines before it", () => {
  // Reading ông's old notes in the attic: the beat is not saved yet.
  const attic = at("intro-arrival");
  assert.deepEqual(pageLines(page("seu-dau-do"), attic, "intro.08"), [
    { line: "intro.08", writing: true },
  ]);
  assert.deepEqual(pageLines(page("seu-dau-do"), attic, "intro.09"), [
    { line: "intro.08", writing: false },
    { line: "intro.09", writing: true },
  ]);
});

test("a photo beat discovers its species, once", () => {
  const before = at("intro-notebook", "q1-shells");
  const after = at("intro-notebook", "q1-shells", "q1-photo");
  assert.deepEqual(newlyMet(before, after), ["co-oc"]);
  assert.deepEqual(newlyMet(after, after), []);
  assert.deepEqual(newlyMet(before, at("intro-notebook", "q1-shells")), []);
});

test("photo slots: to find, taken, lost to the nest scare, or not in chapter 1", () => {
  const page = (id: string) => NOTEBOOK.find((item) => item.id === id)!;
  const pelican = page("bo-nong-chan-xam");
  const start = createChapterProgress();
  assert.equal(photoState(pelican, "moment", start), "open");
  const scared = { ...start, flags: ["nest.disturbed" as const] };
  assert.equal(photoState(pelican, "moment", scared), "lost");
  assert.equal(photoState(pelican, "common", scared), "open");
  const taken = { ...start, done: ["q3-snap-bo-nong"] };
  assert.equal(photoState(pelican, "common", taken), "taken");
  assert.equal(photoState(page("trich-co"), "moment", start), "later");
  // Every photo beat exists, and every art is a sprite of that species.
  for (const item of NOTEBOOK) {
    for (const beat of Object.values(item.photos)) {
      assert.ok(
        CHAPTER_1_BEATS.some(({ id }) => id === beat),
        beat,
      );
    }
    for (const sprite of Object.values(item.art ?? {})) {
      assert.ok(sprite.startsWith(`${item.id}_`), sprite);
    }
  }
});
