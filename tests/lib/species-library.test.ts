import assert from "node:assert/strict";
import test from "node:test";

import {
  countByStatus,
  filterByStatus,
  sortLibrarySpecies,
} from "@/lib/species-library";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

const animal = (slug: string, redListStatus: RedListStatus, nameVi = slug) =>
  ({ slug, redListStatus, nameVi, nameEn: slug }) as Animal;

test("lists the most threatened first, then by localized name", () => {
  const sorted = sortLibrarySpecies(
    [
      animal("heron", "LC"),
      animal("otter", "VU", "Rái cá"),
      animal("crane", "CR"),
      animal("adjutant", "VU", "Già đẫy"),
    ],
    "vi",
  );
  assert.deepEqual(
    sorted.map((a) => a.slug),
    ["crane", "adjutant", "otter", "heron"],
  );
});

test("does not reorder the catalog it was given", () => {
  const catalog = [animal("heron", "LC"), animal("crane", "CR")];
  sortLibrarySpecies(catalog, "en");
  assert.deepEqual(
    catalog.map((a) => a.slug),
    ["heron", "crane"],
  );
});

test("counts only the statuses present, in severity order", () => {
  assert.deepEqual(
    countByStatus([
      animal("heron", "LC"),
      animal("crane", "CR"),
      animal("stork", "CR"),
    ]),
    [
      { status: "CR", count: 2 },
      { status: "LC", count: 1 },
    ],
  );
});

test("filters by status, or keeps everything for null", () => {
  const catalog = [animal("heron", "LC"), animal("crane", "CR")];
  assert.deepEqual(
    filterByStatus(catalog, "CR").map((a) => a.slug),
    ["crane"],
  );
  assert.equal(filterByStatus(catalog, null).length, 2);
});
