import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const source = readFileSync(
  join(dirname(import.meta.filename), "landing-story-orchestrator.tsx"),
  "utf8",
);

test("renders the five landing story scenes and preserves the clipping boundary", () => {
  for (const scene of [
    "MapScene",
    "SpeciesScene",
    "HabitatLossScene",
    "ActionScene",
    "RoadmapScene",
  ]) {
    assert.match(source, new RegExp(`function ${scene}`));
    assert.match(source, new RegExp(`<${scene}[\\s\\S]*?\\/>`));
  }

  assert.match(source, /function ReducedMotionStory/);
  assert.match(source, /className="relative overflow-clip"/);
  assert.doesNotMatch(source, /className="relative overflow-hidden"/);
});
