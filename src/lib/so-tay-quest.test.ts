import assert from "node:assert/strict";
import { test } from "node:test";

import { CHAPTER_1, STORY_FLAGS } from "@/data/so-tay/chuong-1";
import { AREAS, CHAPTER_1_BEATS, THINGS } from "@/data/so-tay/world";
import { advance, choose, startScene, viewOf } from "@/lib/so-tay-dialogue";
import {
  addFlag,
  autoBeat,
  beatForThing,
  completeBeat,
  completeTask,
  createChapterProgress,
  enterArea,
  exitOpen,
  isPresent,
  nearBeat,
  nextBeat,
  parseChapterProgress,
  photoBeat,
  plantPlot,
  plotsPlanted,
  seedlingsCarried,
  waitBeat,
  withPosition,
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
  // Out on the pads (patch 0); in the reeds (1) it is not this photo.
  assert.equal(photoBeat(BEATS, progress, "ga-loi-nuoc-an-do", 1), null);
  assert.equal(
    photoBeat(BEATS, progress, "ga-loi-nuoc-an-do", 0)?.id,
    "q2-snap",
  );
  progress = completeBeat(progress, "q2-snap", []);
  assert.equal(beatForThing(BEATS, progress, "ongNgoai")?.id, "q2-photo");
  progress = completeBeat(progress, "q2-photo", []);
  assert.equal(nextBeat(BEATS, progress)?.id, "q3-arrive");
});

const QUEST_2_DONE = BEATS.slice(
  0,
  BEATS.findIndex(({ id }) => id === "q2-photo") + 1,
).map(({ id }) => id);

const thing = (id: string) => THINGS.find((item) => item.id === id)!;

test("quest 3: a net, the swamphen to chị Mai, the boat, then chú Tư", () => {
  let progress: ChapterProgress = {
    ...createChapterProgress(),
    area: "dong-nang",
    done: QUEST_2_DONE,
  };
  assert.equal(autoBeat(BEATS, progress)?.id, "q3-arrive");
  progress = completeBeat(progress, "q3-arrive", []);

  assert.equal(nextBeat(BEATS, progress)?.id, "q3-net");
  assert.equal(beatForThing(BEATS, progress, "chiMai"), null);
  assert.equal(beatForThing(BEATS, progress, "net-2")?.id, "q3-net");
  progress = completeBeat(progress, "q3-net", []);

  assert.equal(beatForThing(BEATS, progress, "chiMai")?.id, "q3-station");
  progress = completeBeat(progress, "q3-station", []);
  assert.equal(isPresent(thing("chuTu"), progress), false);
  assert.equal(beatForThing(BEATS, progress, "boat")?.id, "q3-boat");
  progress = completeBeat(progress, "q3-boat", []);

  // Chú Tư wades out by himself, then he and his boat are gone.
  assert.equal(isPresent(thing("chuTu"), progress), true);
  assert.equal(autoBeat(BEATS, progress)?.id, "q3-tu");
  progress = completeBeat(progress, "q3-tu", ["tu.reported"]);
  assert.equal(isPresent(thing("chuTu"), progress), false);
  assert.equal(isPresent(thing("boat"), progress), false);
  assert.equal(
    nextBeat(BEATS, progress)?.id,
    "q4-crane",
    "side beats are never the goal",
  );
});

test("the nest warning and photos are side beats near the trees", () => {
  const progress = completeBeat(
    { ...createChapterProgress(), area: "dong-nang", done: QUEST_2_DONE },
    "q3-arrive",
    [],
  );
  assert.equal(nearBeat(BEATS, progress, { x: 3, y: 9.5 }), null);
  assert.equal(
    nearBeat(BEATS, progress, { x: 25, y: 6 })?.id,
    "q3-nest-warning",
  );
  assert.equal(
    photoBeat(BEATS, progress, "bo-nong-chan-xam", 0)?.id,
    "q3-snap-bo-nong",
  );
  assert.equal(nextBeat(BEATS, progress)?.id, "q3-net");
  const once = addFlag(progress, "nest.disturbed");
  assert.deepEqual(addFlag(once, "nest.disturbed").flags, ["nest.disturbed"]);
});

test("feeding the swamphen: a wrong answer asks again, the right one ends it", () => {
  let cursor = startScene(CHAPTER_1, "q3-station");
  cursor = advance(CHAPTER_1, advance(CHAPTER_1, cursor));
  cursor = choose(CHAPTER_1, cursor, "q3.f1");
  const wrong = viewOf(CHAPTER_1, cursor);
  assert.equal(wrong.kind === "line" && wrong.step.line, "q3.fw");
  cursor = advance(CHAPTER_1, cursor);
  assert.equal(viewOf(CHAPTER_1, cursor).kind, "choice");
  cursor = choose(CHAPTER_1, cursor, "q3.f2");
  const right = viewOf(CHAPTER_1, cursor);
  assert.equal(right.kind === "line" && right.step.line, "q3.07");
  assert.equal(viewOf(CHAPTER_1, advance(CHAPTER_1, cursor)).kind, "done");
});

test("planting tasks are saved and checked", () => {
  const saved = parseChapterProgress(
    {
      area: "nha-ngoai",
      done: QUEST_1_DONE,
      flags: [],
      tasks: ["seedling-1", "plot-1", "seedling-1", "chest", 7, "net-3"],
    },
    BEATS,
  );
  assert.deepEqual(saved?.tasks, ["seedling-1", "plot-1", "net-3"]);
});

test("the jacana's notebook page colours in only after its photo", () => {
  const jacana = CHAPTER_1.scenes["q2-jacana"];
  const snap = CHAPTER_1.scenes["q2-snap"];
  assert.ok(
    jacana.every((step) => !("line" in step) || step.by !== "notebook"),
  );
  assert.deepEqual(snap, [{ line: "q2.07", by: "notebook" }]);
});

test("quest 4 and the ending: photo, release site, cage, dance, ông", () => {
  let progress: ChapterProgress = {
    ...createChapterProgress(),
    area: "dong-nang",
    done: [...QUEST_2_DONE, "q3-arrive", "q3-net", "q3-station", "q3-boat"],
    flags: ["coBa.lessSpray"],
  };
  progress = completeBeat(progress, "q3-tu", ["coBa.lessSpray", "tu.reported"]);
  assert.equal(beatForThing(BEATS, progress, "chiMai")?.id, "q4-crane");
  progress = completeBeat(progress, "q4-crane", progress.flags);
  assert.equal(beatForThing(BEATS, progress, "spot-3"), null, "photo first");
  assert.equal(photoBeat(BEATS, progress, "seu-dau-do")?.id, "q4-calling");
  progress = completeBeat(progress, "q4-calling", progress.flags);
  assert.equal(photoBeat(BEATS, progress, "seu-dau-do")?.id, "q4-digging");

  // A site by the power line plays its warning every time, and stays open.
  const wrong = beatForThing(BEATS, progress, "spot-1")!;
  assert.equal(wrong.scene, "q4-wrong-spot");
  const after = completeBeat(progress, wrong, progress.flags);
  assert.deepEqual(after.done, progress.done);
  assert.equal(beatForThing(BEATS, after, "spot-1")?.id, wrong.id);

  // The right site opens only once the hidden nets are down too.
  assert.equal(beatForThing(BEATS, progress, "spot-3"), null);
  progress = completeTask(completeTask(progress, "net-1"), "net-3");
  assert.equal(beatForThing(BEATS, progress, "spot-3")?.id, "q4-right-spot");
  progress = completeBeat(progress, "q4-right-spot", progress.flags);
  assert.equal(beatForThing(BEATS, progress, "spot-2"), null, "closed now");
  assert.equal(isPresent(thing("spot-3"), progress), false);
  assert.equal(isPresent(thing("cage"), progress), true);
  assert.equal(isPresent(thing("chiMai"), progress), false);
  assert.equal(isPresent(thing("chiMaiField"), progress), true);
  progress = completeBeat(progress, "q4-release", progress.flags);
  assert.equal(photoBeat(BEATS, progress, "seu-dau-do"), null);
  assert.equal(beatForThing(BEATS, progress, "dance")?.id, "q4-dance");
  progress = completeBeat(progress, "q4-dance", progress.flags);

  assert.equal(nextBeat(BEATS, progress)?.id, "end");
  progress = completeBeat(
    enterArea(progress, "nha-ngoai"),
    "end",
    progress.flags,
  );
  assert.equal(nextBeat(BEATS, progress), null);
});

test("Út's spot is saved, dropped on leaving the area, and checked on load", () => {
  const base = { ...createChapterProgress(), done: QUEST_1_DONE };
  const placed = withPosition(base, { x: 4.567, y: 9.123 });
  assert.deepEqual(placed.at, { x: 4.57, y: 9.12 });
  assert.equal(enterArea(placed, "ruong-co-ba").at, undefined);
  const parse = (at: unknown) =>
    parseChapterProgress({ ...base, at }, BEATS)?.at;
  assert.deepEqual(parse({ x: 4.5, y: 9.5 }), { x: 4.5, y: 9.5 });
  assert.equal(parse({ x: 400, y: 9.5 }), undefined, "outside the map");
  assert.equal(parse("here"), undefined);
});

test("the pelicans' fishing moment is lost once the nests were disturbed", () => {
  const progress: ChapterProgress = {
    ...createChapterProgress(),
    area: "dong-nang",
    done: [
      ...QUEST_2_DONE,
      "q3-arrive",
      "q3-snap-bo-nong",
      "p-bo-nong-behaviour",
    ],
  };
  assert.equal(
    photoBeat(BEATS, progress, "bo-nong-chan-xam", 1)?.id,
    "p-bo-nong-moment",
  );
  const scared = addFlag(progress, "nest.disturbed");
  assert.equal(photoBeat(BEATS, scared, "bo-nong-chan-xam", 1), null);
});
