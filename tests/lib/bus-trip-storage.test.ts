import assert from "node:assert/strict";
import test from "node:test";

import {
  busTripStorageKey,
  loadBusTripProgress,
  newTicketId,
  parseBusTripProgress,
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

test("tickets saved by the dropped map hunt load without its fields", () => {
  const stored = {
    ...progress,
    stage: "ticket",
    revealed: true,
    playerName: "Lan",
    found: true,
    misses: 2,
    rescued: true,
  };
  assert.deepEqual(parseBusTripProgress(stored, "eneden-2710"), {
    ...progress,
    stage: "ticket",
    revealed: true,
    playerName: "Lan",
  });
});
