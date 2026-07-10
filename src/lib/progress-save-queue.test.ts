import assert from "node:assert/strict";
import test from "node:test";

import { createEmptyTrackedActions } from "@/lib/gamification";
import { createProgressSaveQueue } from "@/lib/progress-save-queue";
import type { UserGamificationProgress } from "@/types/gamification";

const flushMicrotasks = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
};

const makeProgress = (stampId: string): UserGamificationProgress => ({
  stamps: [stampId],
  achievements: [],
  discountCodes: [],
  trackedActions: createEmptyTrackedActions(),
});

test("progress save queue does not retry a failed snapshot after status-only updates", async () => {
  const progress = makeProgress("quiz_seu-dau-do");
  let saveCalls = 0;
  let queue: ReturnType<typeof createProgressSaveQueue> | null = null;

  queue = createProgressSaveQueue({
    save: async () => {
      saveCalls += 1;
      throw new Error("offline");
    },
    onSaved: () => {},
    onError: () => {
      queue?.enqueue(progress);
    },
  });

  queue.enqueue(progress);
  await flushMicrotasks();

  assert.equal(saveCalls, 1);
});

test("progress save queue serializes writes and keeps only the latest queued snapshot", async () => {
  const first = makeProgress("quiz_seu-dau-do");
  const second = makeProgress("share_ca-cat");
  const latest = makeProgress("sponsor_ca-cat");
  const saveCalls: string[][] = [];
  const resolvers: Array<(progress: UserGamificationProgress) => void> = [];
  const savedSnapshots: UserGamificationProgress[] = [];
  const queue = createProgressSaveQueue({
    save: (progress) =>
      new Promise<UserGamificationProgress>((resolve) => {
        saveCalls.push(progress.stamps);
        resolvers.push(resolve);
      }),
    onSaved: (progress) => {
      savedSnapshots.push(progress);
    },
    onError: () => {},
  });

  queue.enqueue(first);
  queue.enqueue(second);
  queue.enqueue(latest);

  assert.deepEqual(saveCalls, [["quiz_seu-dau-do"]]);

  resolvers[0]?.(first);
  await flushMicrotasks();

  assert.deepEqual(saveCalls, [["quiz_seu-dau-do"], ["sponsor_ca-cat"]]);

  resolvers[1]?.(latest);
  await flushMicrotasks();

  assert.deepEqual(
    savedSnapshots.map((progress) => progress.stamps),
    [["quiz_seu-dau-do"], ["sponsor_ca-cat"]],
  );
});
