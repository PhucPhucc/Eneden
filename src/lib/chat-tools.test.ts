import assert from "node:assert/strict";
import test from "node:test";

import { animal, park } from "../../tests/fixtures/catalog";
import { findAnimalCard, findParkCard } from "./chat-tools";

const catalog = { animals: [animal], parks: [park] };

test("returns a localized species card for a catalog slug", () => {
  assert.deepEqual(findAnimalCard(catalog, "test-bird", "en"), {
    found: true,
    slug: "test-bird",
    name: "Test bird",
    scientificName: "Test species",
    redListStatus: "LC",
    heroImage: "/test-bird.jpg",
  });
  const vi = findAnimalCard(catalog, "test-bird", "vi");
  assert.equal(vi.found && vi.name, "Chim kiểm thử");
});

test("returns a localized park card for a catalog slug", () => {
  assert.deepEqual(findParkCard(catalog, "test-park", "vi"), {
    found: true,
    slug: "test-park",
    name: "Vườn kiểm thử",
    heroImage: "/test-park.jpg",
  });
});

test("reports unknown slugs as not found", () => {
  assert.deepEqual(findAnimalCard(catalog, "made-up-bird", "vi"), {
    found: false,
  });
  assert.deepEqual(findParkCard(catalog, "test-bird", "en"), { found: false });
});
