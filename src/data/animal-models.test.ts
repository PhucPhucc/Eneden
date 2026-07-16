import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

import { getSeedAnimals } from "./seed-data";

const repoRoot = join(dirname(import.meta.filename), "..", "..");

test("assigns the bundled model URL to Cò Ốc and Sếu Đầu Đỏ only", () => {
  const modelUrls = getSeedAnimals()
    .flatMap((animal): [string, string][] =>
      animal.model3dUrl ? [[animal.slug, animal.model3dUrl]] : [],
    )
    .sort(([left], [right]) => left.localeCompare(right));

  assert.deepEqual(modelUrls, [
    ["co-oc", "/model3d/cooc.glb"],
    ["seu-dau-do", "/model3d/saudaudo.glb"],
  ]);
});

for (const filename of ["cooc.glb", "saudaudo.glb"] as const) {
  test(`${filename} is a non-empty binary glTF asset in public/model3d`, () => {
    const modelPath = join(repoRoot, "public", "model3d", filename);
    const header = readFileSync(modelPath).subarray(0, 4).toString("ascii");

    assert.equal(header, "glTF");
    assert.ok(statSync(modelPath).size > 1_000_000);
  });
}
