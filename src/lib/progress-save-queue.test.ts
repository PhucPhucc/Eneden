import assert from "node:assert/strict";
import test from "node:test";

import { createProgressSaveQueue } from "@/lib/progress-save-queue";
import type { UserProgress } from "@/types/gamification";

const flushMicrotasks = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
};

const makeProgress = (event: string): UserProgress => ({ events: [event] });

test("progress save queue does not retry a failed snapshot after status-only updates", async () => {
  const progress = makeProgress("game:seu-dau-do:legacy-quiz");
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
  const first = makeProgress("game:seu-dau-do:legacy-quiz");
  const second = makeProgress("share:ca-cat");
  const latest = makeProgress("explore:ca-cat");
  const saveCalls: string[][] = [];
  const resolvers: Array<(progress: UserProgress) => void> = [];
  const savedSnapshots: UserProgress[] = [];
  const queue = createProgressSaveQueue({
    save: (progress) =>
      new Promise<UserProgress>((resolve) => {
        saveCalls.push(progress.events);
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

  assert.deepEqual(saveCalls, [["game:seu-dau-do:legacy-quiz"]]);

  resolvers[0]?.(first);
  await flushMicrotasks();

  assert.deepEqual(saveCalls, [
    ["game:seu-dau-do:legacy-quiz"],
    ["explore:ca-cat"],
  ]);

  resolvers[1]?.(latest);
  await flushMicrotasks();

  assert.deepEqual(
    savedSnapshots.map((progress) => progress.events),
    [["game:seu-dau-do:legacy-quiz"], ["explore:ca-cat"]],
  );
});
