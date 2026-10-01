import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const landingDirectory = dirname(import.meta.filename);
const source = readFileSync(
  join(landingDirectory, "landing-story-orchestrator.tsx"),
  "utf8",
);

test("renders the replacement story scenes in order with a clipped story anchor", () => {
  const scenes = [
    "HorizontalGallery",
    "ImageMaskReveal",
    "ActionScene",
    "RoadmapScene",
  ];
  let previousPosition = -1;
  for (const scene of scenes) {
    assert.match(source, new RegExp(`import \\{ ${scene} \\} from`));
    const position = source.indexOf(`<${scene}`);
    assert.ok(
      position > previousPosition,
      `${scene} must render in story order`,
    );
    previousPosition = position;
  }

  assert.match(source, /id="story" className="relative overflow-clip"/);
  assert.doesNotMatch(source, /className="relative overflow-hidden"/);
});

test("reduced motion replaces animated scenes and retains the story anchor", () => {
  assert.match(source, /const prefersReducedMotion = useReducedMotion\(\)/);
  assert.match(
    source,
    /if \(prefersReducedMotion\) \{\s*return <ReducedMotionStory \/>;\s*\}/,
  );
  assert.ok(
    source.indexOf("<ReducedMotionStory") <
      source.indexOf("<HorizontalGallery"),
  );
  const reducedMotionSource = readFileSync(
    join(landingDirectory, "story/reduced-motion-story.tsx"),
    "utf8",
  );
  assert.match(reducedMotionSource, /id="story"/);
  assert.doesNotMatch(reducedMotionSource, /<motion\.|useScroll\(/);
});
