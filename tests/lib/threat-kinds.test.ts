import assert from "node:assert/strict";
import test from "node:test";

import { facesAnyThreat, speciesThreatKinds } from "@/lib/threat-kinds";

test("threat kinds come from typed cards", () => {
  const kinds = speciesThreatKinds({
    threats: [],
    threatCards: [
      { kind: "pollution", titleVi: "Ô nhiễm", titleEn: "Pollution" },
    ],
  });

  assert.deepEqual([...kinds], ["pollution"]);
});

test("threat kinds are recognised in free-text threats", () => {
  const kinds = speciesThreatKinds({
    threats: [
      "Mất môi trường sống",
      "Săn bắt và buôn bán trái phép",
      "Ô nhiễm nguồn nước",
      "Biến đổi khí hậu",
      "Xung đột với con người",
    ],
  });

  assert.deepEqual([...kinds].sort(), [
    "climate",
    "habitat-loss",
    "hunting",
    "pollution",
    "trade",
  ]);
});

test("null entries and unrelated text are ignored", () => {
  const animal = {
    threats: [null, "Xung đột với con người"] as unknown as string[],
  };

  assert.equal(speciesThreatKinds(animal).size, 0);
  assert.equal(facesAnyThreat(animal, ["hunting", "trade"]), false);
  assert.equal(
    facesAnyThreat({ threats: ["Mắc lưới và bẫy"] }, ["hunting", "trade"]),
    true,
  );
});
