import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

import ts from "typescript";

import * as animalJournal from "@/lib/animal-journal";
import * as animalResearch from "@/lib/animal-research";
import * as busTrip from "@/lib/bus-trip";
import * as catalog from "@/lib/catalog";
import * as guards from "@/lib/guards";

import { animal, park, parkRecord, region } from "../fixtures/catalog";

// Run the production data layer against a stub SDK, never a live database.
const compiled = ts.transpileModule(
  readFileSync(new URL("../../src/lib/firestore.ts", import.meta.url), "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;

function loadQueries(
  options: {
    configured?: boolean;
    empty?: boolean;
    failure?: Error;
    missing?: boolean;
    model3dUrl?: unknown;
  } = {},
) {
  const calls: string[] = [];
  const documents: Record<string, Record<string, unknown>> = {
    animals: { ...animal, slug: undefined, model3dUrl: options.model3dUrl },
    regions: { ...region, slug: undefined },
    parks: { ...park, slug: undefined },
    parkAnimalRecords: { ...parkRecord, id: undefined },
  };
  const ids: Record<string, string> = {
    animals: animal.slug,
    regions: region.slug,
    parks: park.slug,
    parkAnimalRecords: parkRecord.id,
  };
  const dependencies: Record<string, unknown> = {
    "@/lib/animal-journal": animalJournal,
    "@/lib/animal-research": animalResearch,
    "@/lib/bus-trip": busTrip,
    "@/lib/catalog": catalog,
    "@/lib/guards": guards,
    "@/lib/firebase": {
      getDb: () => (options.configured === false ? null : {}),
    },
    "firebase/firestore": {
      collection: (_db: unknown, ...path: string[]) => {
        assert.equal(path.length, 1, "Do not read sightings subcollections");
        return path[0];
      },
      doc: (_db: unknown, collection: string, id: string) => ({
        collection,
        id,
      }),
      where: (field: string, operator: string, value: string) => {
        assert.deepEqual(
          [field, operator, value],
          ["parkSlug", "==", park.slug],
        );
        return {};
      },
      query: (collection: string) => collection,
      // Server-only reads: offline they reject instead of serving an empty cache.
      getDocsFromServer: async (collection: string) => {
        calls.push(collection);
        if (options.failure) throw options.failure;
        assert.ok(collection in documents);
        return {
          empty: !!options.empty,
          docs: options.empty
            ? []
            : [{ id: ids[collection], data: () => documents[collection] }],
        };
      },
      getDocFromServer: async ({
        collection,
        id,
      }: {
        collection: string;
        id: string;
      }) => {
        calls.push(collection + "/" + id);
        if (options.failure) throw options.failure;
        return {
          id,
          exists: () => !options.missing,
          data: () => documents[collection],
        };
      },
    },
  };
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require: (name: string) => {
      assert.ok(name in dependencies, "Unexpected dependency: " + name);
      return dependencies[name];
    },
  });
  return { calls, queries: exports as typeof import("@/lib/firestore") };
}

test("park markers read only Firestore records and use the document ID", async () => {
  const { queries, calls } = loadQueries();
  const records = await queries.getParkAnimalRecordsForPark(park);
  assert.deepEqual(calls, ["parkAnimalRecords"]);
  assert.equal(records.length, 1);
  assert.equal(records[0].id, parkRecord.id);
  assert.equal(records[0].populationCount, parkRecord.populationCount);
  assert.equal(records[0].parkNameEn, park.nameEn);
  assert.equal(records[0].latestSighting, undefined);
});

test("empty collections stay empty without synthetic animals, regions, parks, or records", async () => {
  const { queries, calls } = loadQueries({ empty: true });
  assert.equal((await queries.getAllAnimals()).length, 0);
  assert.equal((await queries.getParks()).length, 0);
  assert.equal((await queries.getParkAnimalRecordsForPark(park)).length, 0);
  const detail = await queries.getAnimalBySlug(animal.slug);
  assert.equal(detail.regions.length, 0);
  assert.ok(calls.includes("regions"));
});

test("all catalog reads reject missing Firebase configuration", async () => {
  const { queries, calls } = loadQueries({ configured: false });
  for (const read of [
    () => queries.getAllAnimals(),
    () => queries.getAnimalBySlug(animal.slug),
    () => queries.getRegionBySlug(region.slug),
    () => queries.getParks(),
    () => queries.getParkBySlug(park.slug),
    () => queries.getParkAnimalRecordsForPark(park),
  ]) {
    await assert.rejects(read, { code: "not-configured" });
  }
  assert.deepEqual(calls, []);
});

test("missing documents return not-found instead of resurrecting sample content", async () => {
  const { queries } = loadQueries({ missing: true });
  for (const read of [
    () => queries.getAnimalBySlug(animal.slug),
    () => queries.getRegionBySlug(region.slug),
    () => queries.getParkBySlug(park.slug),
  ])
    await assert.rejects(read, { code: "not-found" });
});

test("network and permission errors propagate without falling back to sample data", async () => {
  for (const code of ["permission-denied", "unavailable"]) {
    const failure = Object.assign(new Error(code), { code });
    const { queries } = loadQueries({ failure });
    for (const read of [
      () => queries.getAllAnimals(),
      () => queries.getParks(),
      () => queries.getAnimalBySlug(animal.slug),
      () => queries.getRegionBySlug(region.slug),
      () => queries.getParkBySlug(park.slug),
      () => queries.getParkAnimalRecordsForPark(park),
    ])
      await assert.rejects(read, (error) => error === failure);
  }
});

test("document IDs link Firebase animals, regions, and parks without a redundant slug field", async () => {
  const { queries } = loadQueries();
  const animals = await queries.getAllAnimals();
  assert.equal(animals[0].slug, animal.slug);
  assert.equal(animals[0].regions[0].slug, region.slug);
  const detail = await queries.getRegionBySlug(region.slug);
  assert.equal(detail.animals[0].slug, animal.slug);
  assert.equal(detail.totalAnimals, 1);
  assert.equal((await queries.getParks())[0].slug, park.slug);
  assert.equal((await queries.getParkBySlug(park.slug)).slug, park.slug);
});

test("3D models appear only when configured in Firestore", async () => {
  for (const model3dUrl of [undefined, "", "   ", 123]) {
    const { queries } = loadQueries({ model3dUrl });
    assert.equal(
      (await queries.getAnimalBySlug("seu-dau-do")).model3dUrl,
      undefined,
    );
  }
  const { queries } = loadQueries({
    model3dUrl: " https://res.cloudinary.com/test/raw/upload/model.glb ",
  });
  assert.equal(
    (await queries.getAnimalBySlug(animal.slug)).model3dUrl,
    "https://res.cloudinary.com/test/raw/upload/model.glb",
  );
});

test("map catalog loads both collections once and hydrates the region's animal references", async () => {
  const { queries, calls } = loadQueries();
  const result = await queries.getMapRegions();
  assert.deepEqual(calls.sort(), ["animals", "regions"]);
  assert.equal(result.length, 1);
  assert.equal(result[0].animals[0].slug, animal.slug);
  assert.equal(result[0].totalAnimals, 1);
  assert.equal(
    (await loadQueries({ empty: true }).queries.getMapRegions()).length,
    0,
  );
  await assert.rejects(
    loadQueries({
      failure: new Error("permission-denied"),
    }).queries.getMapRegions(),
    /permission-denied/,
  );
});
