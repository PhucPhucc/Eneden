import assert from "node:assert/strict";
import test from "node:test";

import {
  fitWithin,
  withoutEarlierFiles,
} from "@/components/features/chat/chat-image";

test("scales the longest edge down to the limit, keeping the ratio", () => {
  assert.deepEqual(fitWithin(4000, 3000, 1024), { width: 1024, height: 768 });
  assert.deepEqual(fitWithin(3000, 4000, 1024), { width: 768, height: 1024 });
});

test("never scales small images up", () => {
  assert.deepEqual(fitWithin(800, 600, 1024), { width: 800, height: 600 });
});

test("keeps at least one pixel on very thin images", () => {
  assert.deepEqual(fitWithin(10_000, 2, 1024), { width: 1024, height: 1 });
});

test("strips photos from every message but the newest", () => {
  const file = { type: "file" as const, mediaType: "image/jpeg", url: "data:" };
  const text = { type: "text" as const, text: "Đây là loài gì?" };
  const messages = [
    { parts: [text, file] },
    { parts: [text] },
    { parts: [text, file] },
  ];

  assert.deepEqual(withoutEarlierFiles(messages), [
    { parts: [text] },
    { parts: [text] },
    { parts: [text, file] },
  ]);
});
