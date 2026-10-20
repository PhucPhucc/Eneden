import assert from "node:assert/strict";
import test from "node:test";

import { SPECIES_GAME_SLUGS } from "../../src/data/species-quiz-games";
import { validateAnimalResearch } from "../../src/lib/animal-research";
import { isSlug } from "../../src/lib/guards";
import { NEW_SPECIES } from "./new-species";

/** Pre-merger provinces the map draws through their parent (docs/species-research.md). */
const PARENT: Record<string, string> = {
  "kien-giang": "an-giang",
  "bac-lieu": "ca-mau",
  "soc-trang": "can-tho",
  "hau-giang": "can-tho",
  "tien-giang": "dong-thap",
  "ben-tre": "vinh-long",
  "tra-vinh": "vinh-long",
};

test("new species pass the CMS research validation", () => {
  for (const { animal } of NEW_SPECIES) {
    assert.ok(isSlug(animal.slug), animal.slug);
    assert.doesNotThrow(() =>
      validateAnimalResearch(animal as unknown as Record<string, unknown>),
    );
    assert.ok(animal.descriptionVi && animal.descriptionEn, animal.slug);
    assert.ok(animal.facts.length >= 3, animal.slug);
    assert.ok(SPECIES_GAME_SLUGS.includes(animal.slug), animal.slug);
  }
});

test("new species list every Mekong site's province, with its map parent", () => {
  for (const { animal } of NEW_SPECIES) {
    const regions = new Set(animal.regionSlugs);
    assert.equal(regions.size, animal.regionSlugs.length, animal.slug);
    for (const site of animal.mekongDistribution ?? [])
      assert.ok(site.regionSlug && regions.has(site.regionSlug), animal.slug);
    for (const region of regions) {
      assert.ok(isSlug(region), region);
      if (PARENT[region])
        assert.ok(regions.has(PARENT[region]), `${animal.slug}: ${region}`);
    }
  }
});

test("new species cite clean https sources and Commons photos", () => {
  for (const { animal, photos } of NEW_SPECIES) {
    for (const source of animal.sources ?? []) {
      assert.match(source.url, /^https:\/\//);
      assert.doesNotMatch(source.url, /utm_/);
    }
    assert.ok(photos.length >= 1, animal.slug);
    for (const photo of photos) {
      assert.match(
        photo.fileUrl,
        /^https:\/\/(upload|thumb)\.wikimedia\.org\//,
      );
      assert.match(
        photo.pageUrl,
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
      );
      assert.ok(photo.author && photo.license, photo.pageUrl);
    }
  }
});
