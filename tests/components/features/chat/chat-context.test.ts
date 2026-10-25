import assert from "node:assert/strict";
import test from "node:test";

import { getChatPageContext } from "@/components/features/chat/chat-context";

test("reads species and park pages, including the species game route", () => {
  assert.deepEqual(getChatPageContext("/vi/animal/sarus-crane"), {
    kind: "animal",
    slug: "sarus-crane",
  });
  assert.deepEqual(getChatPageContext("/en/animal/sarus-crane/game"), {
    kind: "animal",
    slug: "sarus-crane",
  });
  assert.deepEqual(getChatPageContext("/en/park/tram-chim/"), {
    kind: "park",
    slug: "tram-chim",
  });
});

test("has no context on other pages or malformed paths", () => {
  for (const pathname of [
    "/",
    "/vi",
    "/vi/map",
    "/vi/passport",
    "/vi/animal",
    "/fr/animal/sarus-crane",
    "/vi/animal/Sarus_Crane",
  ]) {
    assert.equal(getChatPageContext(pathname), null, pathname);
  }
});
