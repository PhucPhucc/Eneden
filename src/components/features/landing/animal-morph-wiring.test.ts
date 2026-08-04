import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const component = readFileSync(
  join(dirname(import.meta.filename), "scroll-story.tsx"),
  "utf8",
);
const orchestrator = readFileSync(
  join(dirname(import.meta.filename), "landing-story-orchestrator.tsx"),
  "utf8",
);
const viStory = readFileSync(
  join(dirname(import.meta.filename), "../../../messages/vi/story.ts"),
  "utf8",
);
const enStory = readFileSync(
  join(dirname(import.meta.filename), "../../../messages/en/story.ts"),
  "utf8",
);

test("wires ScrollStory to the animal morph visual and active panel metadata", () => {
  assert.match(
    component,
    /import \{ AnimalMorphVisual \} from ["']\.\/animal-morph-visual["'];/,
  );
  assert.match(
    component,
    /<AnimalMorphVisual[\s\S]*progress=\{scrollYProgress\}[\s\S]*activeIndex=\{activeIndex\}[\s\S]*animalName=\{panels\[activeIndex\]\.animalName\}[\s\S]*scientificName=\{panels\[activeIndex\]\.scientificName\}/,
  );
  assert.match(component, /className="absolute inset-3 z-10 md:inset-10"/);
  assert.match(
    component,
    /className=\{`absolute z-20 h-2\.5 w-2\.5 rounded-full \$\{mark\}`\}/,
  );
  assert.match(component, /stageClass/);
  assert.match(component, /panel\.signal/);
});

test("keeps the mobile composition top-aligned and desktop composition centered", () => {
  assert.match(component, /items-start[^\n]*pt-\[10vh\]/);
  assert.match(component, /md:items-center[^\n]*md:pt-0/);
  assert.match(
    component,
    /h-\[min\(62vw,320px\)\][\s\S]*w-\[min\(62vw,320px\)\]/,
  );
  assert.match(
    component,
    /md:h-\[min\(72vw,540px\)\][\s\S]*md:w-\[min\(72vw,540px\)\]/,
  );
});

test("uses mobile panel bottoms with locked desktop side anchors", () => {
  assert.match(
    component,
    /position: "bottom-\[10%\] left-0 right-0 md:top-\[15%\]"/,
  );
  assert.match(
    component,
    /position: "bottom-\[10%\] left-0 right-0 md:top-\[22%\]"/,
  );
  assert.match(
    component,
    /position: "bottom-\[10%\] left-0 right-0 md:bottom-\[18%\]"/,
  );
  assert.match(
    component,
    /position: "bottom-\[10%\] left-0 right-0 md:top-\[18%\]"/,
  );
  assert.match(component, /left: "md:left-\[8%\] md:right-auto md:text-left"/);
  assert.match(
    component,
    /right: "md:left-auto md:right-\[8%\] md:text-right"/,
  );
  assert.match(component, /w-\[calc\(100%-3rem\)\]/);
});

test("pins the Vietnamese story panels to the requested left-right rhythm", () => {
  const expectedRhythm = [
    {
      id: "wetland",
      title: "Một vùng đất của sự sống ẩn mình",
      side: "left",
    },
    {
      id: "rare",
      title: "Vì sao chúng ta ít khi nhìn thấy?",
      side: "right",
    },
    {
      id: "protected",
      title: "Những loài được pháp luật che chở",
      side: "left",
    },
    {
      id: "awareness",
      title: "Gặp ngoài tự nhiên — hãy biết cách ứng xử",
      side: "right",
    },
  ] as const;

  for (const panel of expectedRhythm) {
    assert.ok(
      viStory.includes(`title: "${panel.title}"`),
      `Missing Vietnamese story title: ${panel.title}`,
    );
    assert.match(
      component,
      new RegExp(`${panel.id}: \\{[\\s\\S]*?side: "${panel.side}"`),
    );
  }

  assert.match(component, /md:text-right/);
  assert.match(component, /origin-right/);
});

test("hides the desktop-only rail, counter, and arrow on mobile", () => {
  assert.match(
    component,
    /className="absolute right-6 top-1\/2[^\"]*hidden[^\"]*md:flex/,
  );
  assert.match(
    component,
    /className="absolute right-6 bottom-8[^\"]*hidden[^\"]*md:block/,
  );
  assert.match(
    component,
    /className="absolute bottom-6 left-1\/2[^\"]*hidden[^\"]*md:block/,
  );
});

test("keeps four localized morph animal names and scientific names", () => {
  for (const story of [viStory, enStory]) {
    assert.equal((story.match(/animalName:/g) ?? []).length, 4);
    assert.equal((story.match(/scientificName:/g) ?? []).length, 4);
  }
});

test("keeps localized awareness signals for each story chapter", () => {
  for (const story of [viStory, enStory]) {
    assert.equal((story.match(/signal:/g) ?? []).length, 4);
  }
});

test("uses distinct sticky scenes for the landing narrative", () => {
  for (const scene of [
    "MapScene",
    "SpeciesScene",
    "HabitatLossScene",
    "ActionScene",
    "RoadmapScene",
  ]) {
    assert.match(orchestrator, new RegExp(`function ${scene}`));
  }

  assert.match(orchestrator, /<MapScene[\s\S]*?\/>/);
  assert.match(orchestrator, /<SpeciesScene[\s\S]*?\/>/);
  assert.match(orchestrator, /<HabitatLossScene[\s\S]*?\/>/);
  assert.match(orchestrator, /<ActionScene[\s\S]*?\/>/);
  assert.match(orchestrator, /<RoadmapScene[\s\S]*?\/>/);
  assert.match(orchestrator, /function ReducedMotionStory/);
  assert.match(orchestrator, /className="relative overflow-clip"/);
  assert.doesNotMatch(orchestrator, /className="relative overflow-hidden"/);
});

test("guards raw story panels before rendering", () => {
  assert.match(component, /function parsePanels\(value: unknown\)/);
  assert.doesNotMatch(component, /t\.raw\("panels"\) as Array<Partial<Panel>>/);
  assert.match(
    component,
    /const requiredFields = \[[\s\S]*"animalName"[\s\S]*"scientificName"[\s\S]*\] as const/,
  );
  assert.match(
    component,
    /const value = entry\[field\][\s\S]*typeof value !== "string"/,
  );
  assert.match(component, /Object\.hasOwn\(panelVisuals, id\)/);
  assert.match(component, /value\.length === 0/);
  assert.match(component, /story\.panels must contain at least one panel/);
});
