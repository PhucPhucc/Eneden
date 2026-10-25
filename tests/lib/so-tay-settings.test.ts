import assert from "node:assert/strict";
import { test } from "node:test";

import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import { ENDINGS } from "@/data/so-tay/endings";
import { createChapterProgress } from "@/lib/so-tay-quest";
import {
  DEFAULT_SETTINGS,
  parseEndings,
  parseSettings,
  reachedEndings,
} from "@/lib/so-tay-settings";

test("endings wait on the chapter's last scene", () => {
  for (const { after } of ENDINGS) assert.ok(CHAPTER_1.scenes[after], after);
});

test("chú Tư's new work decides which chapter 1 ending is reached", () => {
  const start = createChapterProgress();
  assert.deepEqual(reachedEndings(start), []);
  const ended = { ...start, done: ["end"] };
  assert.deepEqual(reachedEndings(ended), ["c1-dong-nang"]);
  assert.deepEqual(reachedEndings({ ...ended, flags: ["tu.newJob"] }), [
    "c1-xuong",
  ]);
});

test("saved settings are checked, with defaults for anything odd", () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(
    parseSettings({ musicVolume: 3, textSpeed: "fast", guide: false }),
    { musicVolume: 1, textSpeed: "fast", guide: false },
  );
  assert.deepEqual(
    parseSettings({ musicVolume: "loud", textSpeed: "warp", guide: "yes" }),
    DEFAULT_SETTINGS,
  );
  assert.deepEqual(parseEndings(["c1-xuong", "gone", 4, "c1-xuong"]), [
    "c1-xuong",
  ]);
});
