import assert from "node:assert/strict";
import { test } from "node:test";

import { CHAPTER_1, STORY_FLAGS } from "@/data/so-tay/chuong-1";
import { AREAS, CHAPTER_1_BEATS, THINGS } from "@/data/so-tay/world";
import {
  autoBeat,
  beatForThing,
  completeBeat,
  completeTask,
  createChapterProgress,
  enterArea,
  exitOpen,
  nextBeat,
  parseChapterProgress,
  photoBeat,
  plantPlot,
  plotsPlanted,
  seedlingsCarried,
  waitBeat,
} from "@/lib/so-tay-quest";
import type { ChapterProgress } from "@/types/so-tay";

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
  assert.equal(autoBeat(BEATS, progress)?.id, "intro-arrival");
  progress = completeBeat(progress, "intro-arrival", []);
  assert.equal(autoBeat(BEATS, progress), null);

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
  assert.equal(
    photoBeat(BEATS, progress, "co-oc"),
    null,
    "photo before the shells",
  );
  progress = completeBeat(progress, "q1-shells", []);
  assert.equal(photoBeat(BEATS, progress, "co-oc")?.id, "q1-photo");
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
      // A save from before quest 2 has no tasks.
      tasks: [],
    },
  );
});

const QUEST_1_DONE = [
  "intro-arrival",
  "intro-notebook",
  "intro-grandpa",
  "q1-meet",
  "q1-shells",
  "q1-photo",
  "q1-persuade",
];

test("quest 2: pull seedlings, plant the pond, wait, photograph the jacana", () => {
  let progress: ChapterProgress = {
    ...createChapterProgress(),
    done: QUEST_1_DONE,
  };
  assert.equal(beatForThing(BEATS, progress, "ongNgoai")?.id, "q2-pond");
  progress = completeBeat(progress, "q2-pond", []);
  assert.equal(nextBeat(BEATS, progress)?.id, "q2-plant");

  // Empty hands cannot plant.
  assert.equal(plantPlot(progress, "plot-1"), null);
  for (const seedling of ["seedling-1", "seedling-2", "seedling-3"]) {
    progress = completeTask(progress, seedling);
  }
  assert.equal(seedlingsCarried(progress), 3);
  for (const plot of ["plot-1", "plot-2", "plot-3"]) {
    progress = plantPlot(progress, plot) ?? progress;
  }
  assert.equal(seedlingsCarried(progress), 0);
  assert.equal(plotsPlanted(progress), 3);
  assert.equal(plantPlot(progress, "plot-4"), null, "needs a 4th seedling");
  assert.equal(plantPlot(progress, "plot-1"), null, "already planted");
  assert.equal(autoBeat(BEATS, progress), null, "3 of 4 plots");

  progress = completeTask(progress, "seedling-4");
  progress = plantPlot(progress, "plot-4") ?? progress;
  assert.equal(autoBeat(BEATS, progress)?.id, "q2-plant");
  progress = completeBeat(progress, "q2-plant", []);

  assert.equal(waitBeat(BEATS, progress)?.id, "q2-jacana");
  progress = completeBeat(progress, "q2-jacana", []);
  assert.equal(photoBeat(BEATS, progress, "co-oc"), null);
  assert.equal(photoBeat(BEATS, progress, "ga-loi-nuoc-an-do")?.id, "q2-snap");
  progress = completeBeat(progress, "q2-snap", []);
  assert.equal(beatForThing(BEATS, progress, "ongNgoai")?.id, "q2-photo");
  progress = completeBeat(progress, "q2-photo", []);
  assert.equal(nextBeat(BEATS, progress), null);
});

test("planting tasks are saved and checked", () => {
  const saved = parseChapterProgress(
    {
      area: "nha-ngoai",
      done: QUEST_1_DONE,
      flags: [],
      tasks: ["seedling-1", "plot-1", "seedling-1", "chest", 7],
    },
    BEATS,
  );
  assert.deepEqual(saved?.tasks, ["seedling-1", "plot-1"]);
});

test("the jacana's notebook page colours in only after its photo", () => {
  const jacana = CHAPTER_1.scenes["q2-jacana"];
  const snap = CHAPTER_1.scenes["q2-snap"];
  assert.ok(
    jacana.every((step) => !("line" in step) || step.by !== "notebook"),
  );
  assert.deepEqual(snap, [{ line: "q2.07", by: "notebook" }]);
});
