import assert from "node:assert/strict";
import test from "node:test";

import en from "@/messages/en";
import vi from "@/messages/vi";

test("404 messages have the same keys in both locales", () => {
  assert.deepEqual(
    Object.keys(en.notFound).sort(),
    Object.keys(vi.notFound).sort(),
  );
});
