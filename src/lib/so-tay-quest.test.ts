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
      const { thing: id } = beat.trigger;
      assert.ok(
        !THINGS.find((thing) => thing.id === id)?.leadsTo,
        `${beat.id}: ladders move between areas, they do not play beats`,
      );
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
  for (const { leadsTo } of THINGS) {
    if (leadsTo?.requires) assert.ok(seen.has(leadsTo.requires));
  }
});

test("playing the beats in order walks the opening and quest 1", () => {
  let progress = createChapterProgress();
  assert.equal(arrivalBeat(BEATS, progress)?.id, "intro-arrival");
  progress = completeBeat(progress, "intro-arrival", []);
  assert.equal(arrivalBeat(BEATS, progress), null);

  // The notebook is in the attic's chest: nothing to find from downstairs.
  assert.equal(nextBeat(BEATS, progress)?.id, "intro-notebook");
  assert.equal(beatForThing(BEATS, progress, "chest"), null);
  progress = enterArea(progress, "gac-xep");
  assert.equal(beatForThing(BEATS, progress, "shelf"), null);
  assert.equal(beatForThing(BEATS, progress, "chest")?.id, "intro-notebook");
  progress = completeBeat(progress, "intro-notebook", []);
  assert.equal(beatForThing(BEATS, progress, "chest"), null);

  // Then down to ông, who reads the crane page.
  assert.equal(beatForThing(BEATS, progress, "ongNgoai"), null);
  progress = enterArea(progress, "nha-ngoai");
  assert.equal(beatForThing(BEATS, progress, "ongNgoai")?.id, "intro-grandpa");
  progress = completeBeat(progress, "intro-grandpa", []);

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

test("the way to cô Ba opens once ông has seen the notebook", () => {
  const [exit] = AREAS["nha-ngoai"].exits;
  const found = completeBeat(
    completeBeat(createChapterProgress(), "intro-arrival", []),
    "intro-notebook",
    [],
  );
  assert.equal(exitOpen(exit, found), false);
  assert.equal(exitOpen(exit, completeBeat(found, "intro-grandpa", [])), true);
});

test("the notebook scene ends in the attic, whichever answer", () => {
  const steps = CHAPTER_1.scenes["intro-notebook"];
  const last = steps.at(-1);
  assert.ok(last && "choose" in last);
  for (const option of last.choose) {
    assert.deepEqual(CHAPTER_1.scenes[option.go], []);
  }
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
