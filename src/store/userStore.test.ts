import assert from "node:assert/strict";
import test from "node:test";

import { createEmptyTrackedActions } from "@/lib/gamification";
import { useUserStore } from "@/store/userStore";

const resetUserStore = () => {
  useUserStore.setState({
    stamps: [],
    achievements: [],
    trackedActions: createEmptyTrackedActions(),
    discountCodes: [],
    syncStatus: "idle",
    syncError: null,
    unlockQueue: [],
  });
};

test.beforeEach(() => {
  resetUserStore();
});

test("strategy games record each game once without inventing a quiz stamp", () => {
  const store = useUserStore.getState();
  for (let i = 0; i < 2; i++)
    store.completeAnimalGame({
      animalSlug: "seu-dau-do",
      gameType: "migration-journey",
      gameId: "sarus-migration",
    });
  store.completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameType: "migration-journey",
    gameId: "second-route",
  });
  const state = useUserStore.getState();
  assert.equal(state.trackedActions.completedGameIds.length, 2);
  assert.equal(state.stamps.includes("quiz_seu-dau-do"), false);
  assert.ok(state.achievements.includes("first_lesson"));
});

test("completeAnimalGame puzzle tracks progress without inventing a quiz stamp", () => {
  useUserStore.getState().completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameType: "puzzle",
  });

  const state = useUserStore.getState();

  assert.deepEqual(state.trackedActions.completedGameIds, [
    "puzzle_seu-dau-do",
  ]);
  assert.deepEqual(state.trackedActions.exploredAnimalSlugs, ["seu-dau-do"]);
  assert.equal(state.stamps.includes("quiz_seu-dau-do"), false);
});

test("completeAnimalGame sort tracks progress without inventing a quiz stamp", () => {
  useUserStore.getState().completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameType: "sort",
  });

  const state = useUserStore.getState();

  assert.deepEqual(state.trackedActions.completedGameIds, ["sort_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.exploredAnimalSlugs, ["seu-dau-do"]);
  assert.equal(state.stamps.includes("quiz_seu-dau-do"), false);
});

test("completeAnimalGame quiz adds the stamp and bilingual notification copy", () => {
  useUserStore.getState().completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameType: "quiz",
  });

  const state = useUserStore.getState();
  const stampUnlock = state.unlockQueue.find(
    (unlock) => unlock.id === "quiz_seu-dau-do",
  );

  assert.deepEqual(state.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.equal(state.stamps.includes("quiz_seu-dau-do"), true);
  assert.ok(stampUnlock);
  assert.equal(stampUnlock.type, "stamp");
  assert.equal(stampUnlock.titleVi, "Tem Quiz");
  assert.equal(stampUnlock.titleEn, "Quiz Stamp");
  assert.match(stampUnlock.descriptionVi, /seu dau do/i);
  assert.match(stampUnlock.descriptionEn, /seu dau do/i);
});

test("addStamp quiz compatibility infers tracked actions and unlocks achievements", () => {
  useUserStore.getState().addStamp("quiz_seu-dau-do");

  const state = useUserStore.getState();
  const queuedIds = state.unlockQueue.map((unlock) => unlock.id);

  assert.deepEqual(state.stamps, ["quiz_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.exploredAnimalSlugs, ["seu-dau-do"]);
  assert.deepEqual(state.achievements, [
    "first_deep_observation",
    "first_lesson",
  ]);
  assert.deepEqual(queuedIds, [
    "quiz_seu-dau-do",
    "first_deep_observation",
    "first_lesson",
  ]);

  const firstLessonUnlock = state.unlockQueue.find(
    (unlock) => unlock.id === "first_lesson",
  );

  assert.ok(firstLessonUnlock);
  assert.equal(firstLessonUnlock.titleVi, "Bài Học Đầu Tiên");
  assert.equal(
    firstLessonUnlock.descriptionVi,
    "Hoàn thành trò chơi động vật đầu tiên.",
  );
});

test("addStamp tarot_done compatibility stores the canonical personality quiz stamp", () => {
  const store = useUserStore.getState();

  store.addStamp("tarot_done");

  const state = useUserStore.getState();
  const queuedIds = state.unlockQueue.map((unlock) => unlock.id);
  const personalityUnlock = state.unlockQueue.find(
    (unlock) => unlock.id === "personality_quiz" && unlock.type === "stamp",
  );

  assert.deepEqual(state.stamps, ["personality_quiz"]);
  assert.equal(state.trackedActions.completedPersonalityQuiz, true);
  assert.deepEqual(state.achievements, ["spirit_animal"]);
  assert.equal(store.hasStamp("tarot_done"), true);
  assert.equal(store.hasStamp("personality_quiz"), true);
  assert.deepEqual(queuedIds, ["personality_quiz", "spirit_animal"]);
  assert.ok(personalityUnlock);
  assert.equal(personalityUnlock.titleVi, "Linh Vật Bản Mệnh");
  assert.equal(personalityUnlock.titleEn, "Spirit Animal");
  assert.match(personalityUnlock.descriptionVi, /quiz tính cách/i);
  assert.match(personalityUnlock.descriptionEn, /personality quiz/i);
});

test("addStamp legacy underscore animal stamps store canonical ids and match both forms", () => {
  const store = useUserStore.getState();

  store.addStamp("quiz_seu_dau_do");

  const state = useUserStore.getState();

  assert.deepEqual(state.stamps, ["quiz_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.exploredAnimalSlugs, ["seu-dau-do"]);
  assert.equal(store.hasStamp("quiz_seu_dau_do"), true);
  assert.equal(store.hasStamp("quiz_seu-dau-do"), true);
});

test("duplicate animal progress actions do not enqueue duplicate unlock notifications", () => {
  const store = useUserStore.getState();

  store.addStamp("quiz_seu-dau-do");
  store.addStamp("quiz_seu-dau-do");

  let state = useUserStore.getState();

  assert.deepEqual(
    state.unlockQueue.map((unlock) => unlock.id),
    ["quiz_seu-dau-do", "first_deep_observation", "first_lesson"],
  );

  store.completeAnimalGame({
    animalSlug: "ca-cat",
    gameType: "quiz",
  });
  store.completeAnimalGame({
    animalSlug: "ca-cat",
    gameType: "quiz",
  });

  state = useUserStore.getState();

  assert.deepEqual(
    state.unlockQueue.map((unlock) => unlock.id),
    [
      "quiz_seu-dau-do",
      "first_deep_observation",
      "first_lesson",
      "quiz_ca-cat",
    ],
  );
});

test("unknown stamps stay preserved but do not unlock stamp collector", () => {
  const store = useUserStore.getState();

  store.addStamp("event_badge_alpha");
  store.addStamp("event_badge_beta");
  store.addStamp("quiz_special_event_2026");
  store.addStamp("matching_event_badge_1");
  store.addStamp("share_campaign_2026");

  const state = useUserStore.getState();

  assert.deepEqual(state.stamps, [
    "event_badge_alpha",
    "event_badge_beta",
    "matching_event_badge_1",
    "quiz_special_event_2026",
    "share_campaign_2026",
  ]);
  assert.deepEqual(state.achievements, []);
  assert.equal(
    state.unlockQueue.some((unlock) => unlock.id === "stamp_collector"),
    false,
  );
});

test("unknown prefixed stamps stay inert without unlock notifications", () => {
  const store = useUserStore.getState();

  store.addStamp("quiz_special_event_2026");
  store.addStamp("matching_event_badge_1");
  store.addStamp("share_campaign_2026");

  const state = useUserStore.getState();

  assert.deepEqual(state.stamps, [
    "matching_event_badge_1",
    "quiz_special_event_2026",
    "share_campaign_2026",
  ]);
  assert.deepEqual(state.achievements, []);
  assert.deepEqual(state.unlockQueue, []);
});

test("replaceProgress merges incoming progress with local unsynced passport progress", () => {
  useUserStore.setState({
    stamps: ["share_ca-cat"],
    achievements: [],
    trackedActions: {
      ...createEmptyTrackedActions(),
      exploredAnimalSlugs: ["ca-cat"],
      sharedAnimalSlugs: ["ca-cat"],
    },
    discountCodes: ["LOCAL10"],
  });

  useUserStore.getState().replaceProgress({
    stamps: ["quiz_seu-dau-do"],
    achievements: [],
    discountCodes: ["REMOTE10"],
    trackedActions: {
      ...createEmptyTrackedActions(),
      completedGameIds: ["quiz_seu-dau-do"],
      exploredAnimalSlugs: ["seu-dau-do"],
    },
  });

  const state = useUserStore.getState();

  assert.deepEqual(state.stamps, ["quiz_seu-dau-do", "share_ca-cat"]);
  assert.deepEqual(state.discountCodes, ["LOCAL10", "REMOTE10"]);
  assert.deepEqual(state.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.deepEqual(state.trackedActions.exploredAnimalSlugs, [
    "ca-cat",
    "seu-dau-do",
  ]);
  assert.deepEqual(state.trackedActions.sharedAnimalSlugs, ["ca-cat"]);
});

test("replaceProgress preserves runtime sync state and unlock queue", () => {
  useUserStore.setState({
    syncStatus: "error",
    syncError: "network down",
    unlockQueue: [
      {
        type: "stamp",
        id: "share_ca-cat",
        titleVi: "Tem Lan Tỏa",
        titleEn: "Signal Boost Stamp",
        descriptionVi: "Existing queue item",
        descriptionEn: "Existing queue item",
      },
    ],
  });

  useUserStore.getState().replaceProgress({
    stamps: ["quiz_seu-dau-do"],
    achievements: [],
    discountCodes: [],
    trackedActions: {
      ...createEmptyTrackedActions(),
      completedGameIds: ["quiz_seu-dau-do"],
    },
  });

  const state = useUserStore.getState();

  assert.equal(state.syncStatus, "error");
  assert.equal(state.syncError, "network down");
  assert.deepEqual(state.unlockQueue, [
    {
      type: "stamp",
      id: "share_ca-cat",
      titleVi: "Tem Lan Tỏa",
      titleEn: "Signal Boost Stamp",
      descriptionVi: "Existing queue item",
      descriptionEn: "Existing queue item",
    },
  ]);
});
