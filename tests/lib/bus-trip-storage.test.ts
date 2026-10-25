import assert from "node:assert/strict";
import test from "node:test";

import {
  BUS_TRIP_ACTIVE_KEY,
  busTripStorageKey,
  huntStep,
  loadActiveBusTrip,
  loadBusTripProgress,
  newTicketId,
  parseBusTripProgress,
  saveActiveBusTrip,
  saveBusTripProgress,
} from "@/lib/bus-trip-storage";
import type { BusTripProgress } from "@/types/bus-trip";

const progress: BusTripProgress = {
  eventCode: "eneden-2710",
  ticketId: "3b241101-e2bb-4255-8caf-4136c566a962",
  animalSlug: "rai-ca-long-mui",
  stage: "road",
  seed: 42,
};

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

test("a saved ticket comes back for the same event only", () => {
  const storage = memoryStorage();
  const finished: BusTripProgress = {
    ...progress,
    stage: "arrival",
    revealed: true,
    asked: ["name", "food"],
    playerName: "Lan",
    found: true,
    misses: 2,
    rescued: true,
    via: "game",
    score: 84,
    ticketNo: 12,
    pledge: { text: "Thấy là báo", name: "Lan" },
    pledgeSent: true,
  };
  assert.ok(saveBusTripProgress(finished, storage));
  assert.deepEqual(loadBusTripProgress("eneden-2710", storage), finished);
  assert.equal(loadBusTripProgress("other-event", storage), null);
});

test("malformed or tampered storage counts as no ticket", () => {
  const storage = memoryStorage();
  storage.data.set(busTripStorageKey("eneden-2710"), "{not json");
  assert.equal(loadBusTripProgress("eneden-2710", storage), null);
  for (const patch of [
    { stage: "finish" },
    { ticketId: "short" },
    { animalSlug: "../x" },
    { seed: 1.5 },
    { revealed: "yes" },
    { via: "bus" },
    // Saved by the old field-trip path; the game is online only now.
    { via: "field" },
    { score: "84" },
    { ticketNo: 0 },
    { asked: "name" },
    { asked: ["Bad Id"] },
    { asked: Array.from({ length: 21 }, (_, i) => `q${i}`) },
    { playerName: "" },
    { playerName: "  Lan " },
    { playerName: "x".repeat(41) },
    { found: false },
    { misses: -1 },
    { misses: 1.5 },
    { rescued: "yes" },
  ])
    assert.equal(
      parseBusTripProgress({ ...progress, ...patch }, "eneden-2710"),
      null,
      JSON.stringify(patch),
    );
});

test("a malformed pledge is dropped without losing the ticket", () => {
  const parsed = parseBusTripProgress(
    { ...progress, pledge: { text: "", name: "Lan" }, pledgeSent: true },
    progress.eventCode,
  );
  assert.deepEqual(parsed, progress);
});

test("blocked storage fails quietly", () => {
  const blocked = {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  };
  assert.equal(loadBusTripProgress("eneden-2710", blocked), null);
  assert.equal(saveBusTripProgress(progress, blocked), false);
});

test("ticket ids are distinct v4 UUIDs the parser accepts", () => {
  const ids = new Set(Array.from({ length: 50 }, newTicketId));
  assert.equal(ids.size, 50);
  for (const id of ids) {
    assert.match(
      id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    assert.ok(
      parseBusTripProgress({ ...progress, ticketId: id }, progress.eventCode),
    );
  }
});

test("the map and animal pages find the ticket being played", () => {
  const storage = memoryStorage();
  assert.equal(loadActiveBusTrip(storage), null);
  saveBusTripProgress(progress, storage);
  saveActiveBusTrip(progress.eventCode, storage);
  assert.equal(storage.data.get(BUS_TRIP_ACTIVE_KEY), progress.eventCode);
  assert.deepEqual(loadActiveBusTrip(storage), progress);
  storage.data.set(BUS_TRIP_ACTIVE_KEY, "../other");
  assert.equal(loadActiveBusTrip(storage), null);
});

test("the stage 1 hunt runs from the revealed ticket until the rescue", () => {
  const ticket: BusTripProgress = {
    ...progress,
    stage: "ticket",
    revealed: true,
    playerName: "Lan",
  };
  assert.equal(huntStep(null), "off");
  assert.equal(huntStep({ ...ticket, revealed: false }), "off");
  assert.equal(huntStep({ ...ticket, playerName: undefined }), "off");
  assert.equal(huntStep({ ...ticket, stage: "stop", found: true }), "off");
  assert.equal(huntStep(ticket), "searching");
  assert.equal(huntStep({ ...ticket, found: true }), "found");
  assert.equal(huntStep({ ...ticket, found: true, rescued: true }), "rescued");
});
