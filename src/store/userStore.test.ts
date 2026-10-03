import assert from "node:assert/strict";
import test from "node:test";

import {
  migrateUserStore,
  USER_STORE_VERSION,
  useUserStore,
} from "@/store/userStore";

const name = { vi: "Sếu đầu đỏ", en: "Sarus crane" };

test.beforeEach(() => {
  useUserStore.setState({
    events: [],
    syncStatus: "idle",
    syncError: null,
    unlockQueue: [],
  });
});

const queueIds = () =>
  useUserStore.getState().unlockQueue.map((unlock) => unlock.id);

test("discovering a pin records the pin and its province without a stamp toast", () => {
  useUserStore.getState().discoverAnimal({
    animalSlug: "seu-dau-do",
    regionSlug: "dong-thap",
    name,
  });

  assert.deepEqual(useUserStore.getState().events, [
    "discover:seu-dau-do:dong-thap",
    "region:dong-thap",
  ]);
  assert.deepEqual(queueIds(), ["achievement:first-discovery"]);
});

test("games record each game once and toast one game stamp per animal", () => {
  const store = useUserStore.getState();
  store.completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameId: "sarus-migration",
    name,
  });
  store.completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameId: "sarus-migration",
    name,
  });
  store.completeAnimalGame({
    animalSlug: "seu-dau-do",
    gameId: "legacy-quiz",
    name,
  });

  assert.deepEqual(useUserStore.getState().events, [
    "game:seu-dau-do:legacy-quiz",
    "game:seu-dau-do:sarus-migration",
  ]);
  assert.deepEqual(queueIds(), ["game:seu-dau-do", "achievement:first-game"]);
  const [stamp] = useUserStore.getState().unlockQueue;
  assert.deepEqual(stamp, {
    id: "game:seu-dau-do",
    type: "stamp",
    kind: "game",
    name,
  });
});

test("the journal stamp arrives with the last task", () => {
  const store = useUserStore.getState();
  const tasks = ["story" as const, "facts" as const];
  store.completeJournalTask({
    animalSlug: "ca-cat",
    task: "story",
    tasks,
    name,
  });
  assert.deepEqual(queueIds(), []);

  store.completeJournalTask({
    animalSlug: "ca-cat",
    task: "facts",
    tasks,
    name,
  });
  assert.ok(useUserStore.getState().events.includes("journal:ca-cat"));
  assert.deepEqual(queueIds(), ["journal:ca-cat", "achievement:first-journal"]);
});

test("syncJournal completes a journal whose task list shrank", () => {
  const store = useUserStore.getState();
  store.completeJournalTask({
    animalSlug: "ca-cat",
    task: "story",
    tasks: ["story", "sound"],
  });
  store.syncJournal({ animalSlug: "ca-cat", tasks: ["story"] });

  assert.ok(useUserStore.getState().events.includes("journal:ca-cat"));
});

test("visas, explore, share and one-off activities each record their event", () => {
  const store = useUserStore.getState();
  store.visitPark({ parkSlug: "tram-chim" });
  store.visitRegion({ regionSlug: "dong-thap" });
  store.exploreAnimal({ animalSlug: "ca-cat" });
  store.shareAnimal({ animalSlug: "ca-cat" });
  store.completePersonalityQuiz();
  store.completeEcosystemPlayground();
  store.markPassportSynced();

  assert.deepEqual(useUserStore.getState().events, [
    "ecosystem:tram-chim",
    "explore:ca-cat",
    "park:tram-chim",
    "quiz:personality",
    "region:dong-thap",
    "share:ca-cat",
    "sync:passport",
  ]);
  assert.ok(queueIds().includes("achievement:wetland-rhythm-keeper"));
  assert.ok(queueIds().includes("achievement:spirit-animal"));
});

test("repeating an action queues nothing new", () => {
  const store = useUserStore.getState();
  store.exploreAnimal({ animalSlug: "ca-cat" });
  const before = useUserStore.getState();
  store.exploreAnimal({ animalSlug: "ca-cat" });

  assert.equal(useUserStore.getState().events, before.events);
  assert.equal(useUserStore.getState().unlockQueue, before.unlockQueue);
});

test("claimMilestones toasts a catalog achievement exactly once", () => {
  const store = useUserStore.getState();
  store.claimMilestones(["delta-atlas"]);
  store.claimMilestones(["delta-atlas"]);

  assert.deepEqual(queueIds(), ["achievement:delta-atlas"]);
  assert.equal(useUserStore.getState().unlockQueue[0].type, "achievement");
});

test("replaceProgress merges remote progress without toasts", () => {
  useUserStore.getState().exploreAnimal({ animalSlug: "ca-cat" });
  useUserStore.setState({ unlockQueue: [], syncStatus: "syncing" });
  useUserStore
    .getState()
    .replaceProgress({ events: ["share:ca-cat", "quiz_seu-dau-do"] });

  const state = useUserStore.getState();
  assert.deepEqual(state.events, ["explore:ca-cat", "share:ca-cat"]);
  assert.deepEqual(state.unlockQueue, []);
  assert.equal(state.syncStatus, "syncing");
});

test("persisted pre-v3 progress is discarded", () => {
  assert.deepEqual(migrateUserStore(), { events: [] });
  assert.equal(USER_STORE_VERSION, 3);
});

test("malformed catalog slugs are ignored instead of throwing", () => {
  const before = useUserStore.getState();
  assert.doesNotThrow(() =>
    useUserStore.getState().exploreAnimal({ animalSlug: "Bad Slug" }),
  );
  assert.equal(useUserStore.getState(), before);
});
