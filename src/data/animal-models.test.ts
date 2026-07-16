import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

import {
  getBundledAnimalModel3dUrl,
  resolveAnimalModel3dUrl,
} from "./animal-models";
import { getSeedAnimals } from "./seed-data";

const repoRoot = join(dirname(import.meta.filename), "..", "..");

test("resolves the bundled model URLs by animal slug", () => {
  assert.equal(getBundledAnimalModel3dUrl("co-oc"), "/model3d/cooc.glb");
  assert.equal(
    getBundledAnimalModel3dUrl("seu-dau-do"),
    "/model3d/saudaudo.glb",
  );
  assert.equal(getBundledAnimalModel3dUrl("unrelated-animal"), undefined);
});

test("assigns bundled model URLs to the current seed animals", () => {
  const animals = getSeedAnimals();

  assert.equal(
    animals.find((animal) => animal.slug === "co-oc")?.model3dUrl,
    "/model3d/cooc.glb",
  );
  assert.equal(
    animals.find((animal) => animal.slug === "seu-dau-do")?.model3dUrl,
    "/model3d/saudaudo.glb",
  );
});

for (const filename of ["cooc.glb", "saudaudo.glb"] as const) {
  test(`${filename} is a non-empty binary glTF asset in public/model3d`, () => {
    const modelPath = join(repoRoot, "public", "model3d", filename);
    const header = readFileSync(modelPath).subarray(0, 12);
    const modelSize = statSync(modelPath).size;

    assert.equal(header.subarray(0, 4).toString("ascii"), "glTF");
    assert.equal(header.readUInt32LE(4), 2);
    assert.equal(header.readUInt32LE(8), modelSize);
    assert.ok(modelSize > 1_000_000);
  });
}

test("configured model URLs take precedence over bundled URLs", () => {
  assert.equal(
    resolveAnimalModel3dUrl("co-oc", "https://cdn.example.com/co-oc.glb"),
    "https://cdn.example.com/co-oc.glb",
  );
});

test("missing model URLs fall back to bundled URLs", () => {
  assert.equal(resolveAnimalModel3dUrl("co-oc"), "/model3d/cooc.glb");
  assert.equal(
    resolveAnimalModel3dUrl("seu-dau-do", undefined),
    "/model3d/saudaudo.glb",
  );
});

test("blank model URLs fall back to bundled URLs", () => {
  assert.equal(resolveAnimalModel3dUrl("co-oc", ""), "/model3d/cooc.glb");
  assert.equal(
    resolveAnimalModel3dUrl("seu-dau-do", "   "),
    "/model3d/saudaudo.glb",
  );
});

test("unknown animals without configured model URLs remain unresolved", () => {
  assert.equal(resolveAnimalModel3dUrl("unrelated-animal"), undefined);
});
