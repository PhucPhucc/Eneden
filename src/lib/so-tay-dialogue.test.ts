import assert from "node:assert/strict";
import test from "node:test";

import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import {
  advance,
  brokenJumps,
  chapterLineIds,
  choose,
  type DialogueCursor,
  messageKey,
  startScene,
  viewOf,
} from "@/lib/so-tay-dialogue";
import en from "@/messages/en";
import vi from "@/messages/vi";
import type { Chapter, StoryFlag } from "@/types/so-tay";

/** Plays lines until a choice or the end; returns the line ids shown. */
function playLines(chapter: Chapter, cursor: DialogueCursor) {
  const shown: string[] = [];
  let current = cursor;
  for (;;) {
    const view = viewOf(chapter, current);
    if (view.kind !== "line") return { shown, cursor: current, view };
    shown.push(view.step.line);
    current = advance(chapter, current);
  }
}

const resolve = (messages: unknown, key: string) =>
  key
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      messages,
    );

test("chapter 1 jumps only to scenes that exist and every line has copy", () => {
  assert.deepEqual(brokenJumps(CHAPTER_1), []);
  const ids = chapterLineIds(CHAPTER_1);
  assert.equal(new Set(ids).size, ids.length, "each line is used once");
  for (const messages of [vi, en]) {
    const missing = ids.filter(
      (id) =>
        typeof resolve(messages.soTay, messageKey(CHAPTER_1, id)) !== "string",
    );
    assert.deepEqual(missing, []);
  }
});

test("a scene plays its lines in order and ends", () => {
  const { shown, view } = playLines(
    CHAPTER_1,
    startScene(CHAPTER_1, "intro-arrival"),
  );
  assert.deepEqual(shown, [
    "intro.01",
    "intro.02",
    "intro.03",
    "intro.04",
    "intro.05",
    "intro.06",
    "intro.07",
  ]);
  assert.equal(view.kind, "done");
});

test("ordering Aunt Ba around loops back; showing her the photo sets the flag", () => {
  let cursor = startScene(CHAPTER_1, "q1-persuade");
  cursor = choose(CHAPTER_1, cursor, "q1.c2");
  const order = playLines(CHAPTER_1, cursor);
  assert.deepEqual(order.shown, ["q1.14", "q1.15"]);
  assert.equal(order.view.kind, "choice", "back to the same choice");

  const shown = playLines(CHAPTER_1, choose(CHAPTER_1, order.cursor, "q1.c1"));
  assert.deepEqual(shown.shown.at(-1), "q1.16");
  assert.deepEqual(shown.view, { kind: "done", flags: ["coBa.lessSpray"] });
});

test("looking away from Uncle Tư backfires once, then is no longer offered", () => {
  let cursor = startScene(CHAPTER_1, "q3-choice");
  const first = viewOf(CHAPTER_1, cursor);
  assert.equal(first.kind, "choice");
  assert.deepEqual(
    first.kind === "choice" && first.options.map((o) => o.option),
    ["q3.cA", "q3.cB", "q3.cC"],
  );
  cursor = playLines(CHAPTER_1, choose(CHAPTER_1, cursor, "q3.cB")).cursor;
  const again = viewOf(CHAPTER_1, cursor);
  assert.deepEqual(
    again.kind === "choice" && again.options.map((o) => o.option),
    ["q3.cA", "q3.cC"],
  );
  assert.deepEqual(cursor.flags, ["tu.ignoredOnce"]);
  // A hidden option cannot be picked.
  assert.deepEqual(choose(CHAPTER_1, cursor, "q3.cB"), cursor);

  const talk = playLines(CHAPTER_1, choose(CHAPTER_1, cursor, "q3.cC"));
  assert.deepEqual(talk.view, {
    kind: "done",
    flags: ["tu.ignoredOnce", "tu.newJob", "tu.reported"],
  });
});

test("the climax and the ending follow Uncle Tư's new job", () => {
  const withJob: StoryFlag[] = ["tu.reported", "tu.newJob"];
  const boat = playLines(
    CHAPTER_1,
    startScene(CHAPTER_1, "q4-release", withJob),
  );
  assert.deepEqual(boat.shown.slice(-2), ["q4.18", "q4.19"]);
  const far = playLines(
    CHAPTER_1,
    startScene(CHAPTER_1, "q4-release", ["tu.reported"]),
  );
  assert.deepEqual(far.shown.slice(-2), ["q4.20", "q4.21"]);

  const ending = playLines(CHAPTER_1, startScene(CHAPTER_1, "end", withJob));
  assert.ok(ending.shown.includes("end.08"));
  assert.deepEqual(ending.shown.slice(-2), ["end.09", "end.10"]);
  const plain = playLines(CHAPTER_1, startScene(CHAPTER_1, "end"));
  assert.ok(!plain.shown.includes("end.08"));
  assert.ok(
    plain.shown.includes("end.real.01"),
    "the real-life card always shows",
  );
});

test("broken scripts are caught", () => {
  const broken: Chapter = {
    id: "x",
    scenes: { a: [{ go: "b" }], b: [{ go: "a" }], c: [{ go: "missing" }] },
  };
  assert.deepEqual(brokenJumps(broken), ["c → missing"]);
  assert.throws(() => startScene(broken, "a"), /never reaches/);
  assert.throws(() => startScene(broken, "nope"), /Unknown scene/);
});
