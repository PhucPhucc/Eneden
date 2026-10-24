import assert from "node:assert/strict";
import test from "node:test";

import { ACHIEVEMENTS } from "@/data/gamification";
import {
  diffUnlocks,
  getCountMetrics,
  getEarnedStampKeys,
  getJournalTasksDone,
  getUnlockedAchievementIds,
  journalEvents,
  mergeUserProgress,
  normalizeUserProgress,
  parseProgressEvent,
  progressKeys,
  stampKeyOf,
  stampKindOf,
} from "@/lib/gamification";

test("progress key builders reject malformed slugs", () => {
  assert.equal(
    progressKeys.discover("seu-dau-do", "dong-thap"),
    "discover:seu-dau-do:dong-thap",
  );
  assert.equal(
    progressKeys.game("seu-dau-do", "sarus-migration"),
    "game:seu-dau-do:sarus-migration",
  );
  assert.equal(
    progressKeys.journalTask("ca-cat", "facts"),
    "journal-task:ca-cat:facts",
  );
  assert.throws(() => progressKeys.explore("seu_dau_do"));
  assert.throws(() => progressKeys.park("Tram Chim"));
  assert.throws(() => progressKeys.game("ca-cat", "a:b"));
  assert.equal(
    progressKeys.pledge("no-wildlife-products"),
    "pledge:no-wildlife-products",
  );
});

test("every builder round-trips through parseProgressEvent", () => {
  const keys = [
    progressKeys.discover("ca-cat", "ca-mau"),
    progressKeys.explore("ca-cat"),
    progressKeys.journalTask("ca-cat", "sound"),
    progressKeys.journal("ca-cat"),
    progressKeys.game("ca-cat", "legacy-quiz"),
    progressKeys.share("ca-cat"),
    progressKeys.park("tram-chim"),
    progressKeys.region("ca-mau"),
    progressKeys.pledge("responsible-travel"),
    progressKeys.synced,
    progressKeys.milestone("delta-atlas"),
  ];

  for (const key of keys) assert.ok(parseProgressEvent(key), key);
});

test("parseProgressEvent rejects legacy and malformed strings", () => {
  for (const key of [
    "quiz_seu_dau_do",
    "quiz_seu-dau-do",
    "tarot_done",
    "personality_quiz",
    "quiz:personality", // the personality quiz was removed
    "ecosystem:tram-chim", // so was the Tram Chim playground
    "sponsor_ca-cat",
    "animal-game:seu-dau-do:sarus-migration",
    "explore:seu-dau-do:extra",
    "journal-task:ca-cat:checklist",
    "milestone:first-discovery", // count achievements are never milestones
    "milestone:unknown",
    "discover:ca-cat",
    "pledge:plant-a-tree", // only the listed pledges count
  ]) {
    assert.equal(parseProgressEvent(key), null, key);
  }
});

test("normalizeUserProgress keeps only valid v3 events, sorted and unique", () => {
  assert.deepEqual(
    normalizeUserProgress({
      events: ["share:ca-cat", "explore:ca-cat", "share:ca-cat", 7, "bad"],
    }),
    { events: ["explore:ca-cat", "share:ca-cat"] },
  );
  // Pre-v3 progress shapes reset to an empty passport.
  assert.deepEqual(
    normalizeUserProgress({
      stamps: ["quiz_seu-dau-do", "tarot_done"],
      achievements: ["first_lesson"],
      discountCodes: ["ENEDEN15"],
      trackedActions: { exploredAnimalSlugs: ["seu-dau-do"] },
    }),
    { events: [] },
  );
  assert.deepEqual(normalizeUserProgress(null), { events: [] });
});

test("mergeUserProgress is a union", () => {
  assert.deepEqual(
    mergeUserProgress(
      { events: ["explore:ca-cat", "share:ca-cat"] },
      { events: ["share:ca-cat", "park:tram-chim"] },
    ),
    { events: ["explore:ca-cat", "park:tram-chim", "share:ca-cat"] },
  );
});

test("stamps collapse per-pin and per-game events into one slot", () => {
  assert.equal(stampKeyOf("discover:ca-cat:ca-mau"), "discover:ca-cat");
  assert.equal(stampKeyOf("game:ca-cat:legacy-quiz"), "game:ca-cat");
  assert.equal(stampKeyOf("journal-task:ca-cat:story"), null);
  assert.equal(stampKeyOf("sync:passport"), null);
  assert.equal(stampKindOf("park:tram-chim"), "park");
  assert.equal(stampKindOf("quiz:personality"), null);
  assert.deepEqual(
    [
      ...getEarnedStampKeys([
        "discover:ca-cat:ca-mau",
        "discover:ca-cat:can-tho",
        "game:ca-cat:a",
        "game:ca-cat:b",
      ]),
    ],
    ["discover:ca-cat", "game:ca-cat"],
  );
});

test("count metrics count distinct animals, games and places", () => {
  const metrics = getCountMetrics([
    "discover:ca-cat:ca-mau",
    "discover:ca-cat:can-tho",
    "discover:seu-dau-do:dong-thap",
    "game:ca-cat:a",
    "game:ca-cat:b",
    "journal:ca-cat",
    "region:dong-thap",
  ]);

  assert.equal(metrics.discoveredAnimals, 2);
  assert.equal(metrics.playedGames, 2);
  assert.equal(metrics.completedJournals, 1);
  assert.equal(metrics.visitedRegions, 1);
  assert.equal(metrics.synced, 0);
});

test("unlocked achievements combine count rules and claimed milestones", () => {
  const unlocked = getUnlockedAchievementIds([
    "explore:ca-cat",
    "milestone:delta-atlas",
  ]);

  assert.deepEqual(unlocked, ["deep-observer", "delta-atlas"]);
  // Catalog achievements never unlock from counts alone.
  assert.equal(
    getUnlockedAchievementIds(
      ACHIEVEMENTS.map(() => "explore:ca-cat"),
    ).includes("complete-species-page"),
    false,
  );
});

test("diffUnlocks reports only new stamps and achievements", () => {
  assert.deepEqual(
    diffUnlocks(["game:ca-cat:a"], ["game:ca-cat:a", "game:ca-cat:b"]),
    { stamps: [], achievements: [] },
  );
  assert.deepEqual(diffUnlocks([], ["game:ca-cat:a"]), {
    stamps: ["game:ca-cat"],
    achievements: ["first-game"],
  });
  assert.deepEqual(diffUnlocks([], ["milestone:half-passport"]), {
    stamps: [],
    achievements: ["half-passport"],
  });
});

test("journal completes only when every task the animal supports is done", () => {
  const tasks = ["story", "facts"] as const;
  const afterStory = journalEvents([], "ca-cat", [...tasks], "story");

  assert.deepEqual(afterStory, ["journal-task:ca-cat:story"]);
  assert.deepEqual(journalEvents(afterStory, "ca-cat", [...tasks], "facts"), [
    "journal-task:ca-cat:facts",
    "journal:ca-cat",
  ]);
  // A shrunken task list completes the journal on sync, with no new task.
  assert.deepEqual(journalEvents(afterStory, "ca-cat", ["story"]), [
    "journal:ca-cat",
  ]);
  assert.deepEqual(journalEvents([], "ca-cat", []), []);
  assert.deepEqual(
    [
      ...getJournalTasksDone(
        [...afterStory, "journal-task:other:facts"],
        "ca-cat",
      ),
    ],
    ["story"],
  );
});

test("pledges earn achievements but no passport stamp", () => {
  const one = [progressKeys.pledge("report-wildlife-crime")];
  const all = [
    progressKeys.pledge("no-wildlife-products"),
    progressKeys.pledge("report-wildlife-crime"),
    progressKeys.pledge("responsible-travel"),
  ];

  assert.equal(stampKeyOf(one[0]), null);
  assert.equal(getCountMetrics(all).pledges, 3);
  assert.deepEqual(diffUnlocks([], one), {
    stamps: [],
    achievements: ["first-pledge"],
  });
  assert.ok(getUnlockedAchievementIds(all).includes("delta-promise"));
});

test("ranger rescues earn achievements by distinct species, not a stamp", () => {
  const rescues = ["rua-rang", "seu-dau-do", "co-oc", "meo-ca", "bo-bien"].map(
    progressKeys.rescue,
  );
  assert.deepEqual(parseProgressEvent(rescues[0]), {
    kind: "rescue",
    animal: "rua-rang",
  });
  assert.equal(stampKeyOf(rescues[0]), null);
  assert.deepEqual(diffUnlocks([], rescues.slice(0, 1)).achievements, [
    "first-rescue",
  ]);
  assert.equal(getCountMetrics(rescues).rescuedAnimals, 5);
  assert.ok(getUnlockedAchievementIds(rescues).includes("rescue-team"));
  assert.equal(
    getUnlockedAchievementIds(rescues.slice(0, 4)).includes("rescue-team"),
    false,
  );
});
