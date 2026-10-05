import assert from "node:assert/strict";
import test from "node:test";

import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

import { pickGallerySpecies } from "./species-gallery";

const animal = (slug: string, redListStatus: RedListStatus) =>
  ({ slug, redListStatus }) as Animal;

test("shows at-risk species first, most threatened first", () => {
  const picked = pickGallerySpecies([
    animal("heron", "LC"),
    animal("otter", "VU"),
    animal("crane", "CR"),
  ]);
  assert.deepEqual(
    picked.map((a) => a.slug),
    ["crane", "otter"],
  );
});

test("falls back to every species when none is at risk", () => {
  const picked = pickGallerySpecies([animal("heron", "LC")]);
  assert.equal(picked.length, 1);
});

test("caps the gallery at twelve cards", () => {
  const many = Array.from({ length: 20 }, (_, i) => animal(`a${i}`, "EN"));
  assert.equal(pickGallerySpecies(many).length, 12);
});
