import assert from "node:assert/strict";
import { test } from "node:test";

import { CHAPTER_1, STORY_FLAGS } from "@/data/so-tay/chuong-1";
import { AREAS, CHAPTER_1_BEATS, THINGS } from "@/data/so-tay/world";
import {
  arrivalBeat,
  beatForThing,
  completeBeat,
  createChapterProgress,
  enterArea,
  exitOpen,
  nextBeat,
  parseChapterProgress,
  photoBeat,
} from "@/lib/so-tay-quest";

const BEATS = CHAPTER_1_BEATS;

test("chapter 1 beats point at real scenes, things and earlier beats", () => {
  const seen = new Set<string>();
  for (const beat of BEATS) {
    assert.ok(CHAPTER_1.scenes[beat.scene], `${beat.id}: scene ${beat.scene}`);
    if (beat.trigger.kind === "use") {
      const { thing } = beat.trigger;
      assert.ok(
        THINGS.some(({ id, area }) => id === thing && area === beat.area),
        `${beat.id}: ${thing} is not in ${beat.area}`,
      );
    }
    for (const id of beat.requires ?? []) {
      assert.ok(seen.has(id), `${beat.id} needs ${id}, which comes later`);
    }
    assert.ok(!seen.has(beat.id), `duplicate beat ${beat.id}`);
    seen.add(beat.id);
  }
  for (const area of Object.values(AREAS)) {
    for (const exit of area.exits) {
      if (exit.requires) assert.ok(seen.has(exit.requires), exit.requires);
    }
  }
});

test("playing the beats in order walks the opening and quest 1", () => {
  let progress = createChapterProgress();
  assert.equal(arrivalBeat(BEATS, progress)?.id, "intro-arrival");
  assert.equal(beatForThing(BEATS, progress, "attic"), null);
  progress = completeBeat(progress, "intro-arrival", []);
  assert.equal(arrivalBeat(BEATS, progress), null);
  assert.equal(beatForThing(BEATS, progress, "attic")?.id, "intro-notebook");
  progress = completeBeat(progress, "intro-notebook", []);

  // Cô Ba is in the other area: the goal says so, but nothing plays here.
  assert.equal(nextBeat(BEATS, progress)?.id, "q1-meet");
  assert.equal(beatForThing(BEATS, progress, "coBa"), null);
  progress = enterArea(progress, "ruong-co-ba");
  assert.equal(beatForThing(BEATS, progress, "coBa")?.id, "q1-meet");
  progress = completeBeat(progress, "q1-meet", []);
  assert.equal(photoBeat(BEATS, progress), null, "photo before the shells");
  progress = completeBeat(progress, "q1-shells", []);
  assert.equal(photoBeat(BEATS, progress)?.id, "q1-photo");
  progress = completeBeat(progress, "q1-photo", []);
  assert.equal(beatForThing(BEATS, progress, "coBa")?.id, "q1-persuade");
  progress = completeBeat(progress, "q1-persuade", ["coBa.lessSpray"]);
  assert.deepEqual(progress.flags, ["coBa.lessSpray"]);
  assert.equal(nextBeat(BEATS, progress)?.id, "q2-pond");
});

test("completing a beat twice keeps one entry and sorted flags", () => {
  const once = completeBeat(createChapterProgress(), "intro-arrival", [
    "tu.reported",
    "coBa.lessSpray",
    "tu.reported",
  ]);
  const twice = completeBeat(once, "intro-arrival", once.flags);
  assert.deepEqual(twice.done, ["intro-arrival"]);
  assert.deepEqual(twice.flags, ["coBa.lessSpray", "tu.reported"]);
});

test("the way to cô Ba opens once the notebook is found", () => {
  const [exit] = AREAS["nha-ngoai"].exits;
  const start = completeBeat(createChapterProgress(), "intro-arrival", []);
  assert.equal(exitOpen(exit, start), false);
  assert.equal(exitOpen(exit, completeBeat(start, "intro-notebook", [])), true);
});

test("saved progress is checked and unknown beats or flags dropped", () => {
  assert.equal(parseChapterProgress(null, BEATS), null);
  assert.equal(parseChapterProgress({ area: "mars" }, BEATS), null);
  assert.equal(
    parseChapterProgress({ area: "nha-ngoai", done: "x", flags: [] }, BEATS),
    null,
  );
  assert.deepEqual(
    parseChapterProgress(
      {
        area: "ruong-co-ba",
        done: ["intro-arrival", "gone-beat", 3],
        flags: ["tu.newJob", "fake", STORY_FLAGS[0], "tu.newJob"],
      },
      BEATS,
    ),
    {
      area: "ruong-co-ba",
      done: ["intro-arrival"],
      flags: ["coBa.lessSpray", "tu.newJob"],
    },
  );
});
