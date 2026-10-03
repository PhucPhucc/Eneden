import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const readComponent = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

test("GameRouter is the only place games record Passport progress", () => {
  const router = readComponent("./GameRouter.tsx");

  assert.match(router, /completeAnimalGame\s*=\s*useUserStore/);
  assert.match(
    router,
    /completeAnimalGame\(\{[\s\S]*animalSlug:\s*animal\.slug,[\s\S]*gameId:\s*selected\.id/,
  );
  assert.doesNotMatch(router, /legacy/);

  for (const file of ["./QuizGame.tsx", "./MatchingGame.tsx"]) {
    const source = readComponent(file);
    assert.doesNotMatch(source, /completeAnimalGame/, file);
    assert.doesNotMatch(source, /hasStamp|stampId/, file);
    assert.match(source, /onComplete: \(\) => void;/, file);
  }
});

test("personality quiz awards Passport progress through the personality action", () => {
  const personalityQuiz = readComponent("../quiz/PersonalityQuizContent.tsx");

  assert.match(personalityQuiz, /completePersonalityQuiz\s*=\s*useUserStore/);
  assert.match(personalityQuiz, /completePersonalityQuiz\(\)/);
});

test("map pins, province sheets and park pages feed the Passport", () => {
  const discovery = readComponent("../map/AnimalDiscoveryLayer.tsx");
  const regionSheet = readComponent("../map/RegionSheet.tsx");
  const parkSheet = readComponent("../map/ParkSheet.tsx");
  const parkPage = readComponent("../park/ParkDetailView.tsx");

  assert.match(discovery, /discoverAnimal\(\{/);
  assert.match(regionSheet, /visitRegion\(\{/);
  assert.match(parkPage, /visitPark\(\{/);
  // Visiting the page is what counts, not the map button that links to it.
  assert.doesNotMatch(parkSheet, /useUserStore/);
});

test("the Tram Chim stamp needs a story ending, not a slider move", () => {
  const playground = readComponent("../park/EcosystemPlayground.tsx");
  const story = readComponent("../park/StorySimulatorEngine.tsx");

  assert.doesNotMatch(playground, /completeEcosystemPlayground/);
  assert.match(
    story,
    /if \(choice\.endingId\) \{[\s\S]*?completeEcosystemPlayground\(\);/,
  );
});

test("the animal journal persists through the Passport store", () => {
  const detail = readComponent("../details/AnimalStaticDetail.tsx");

  assert.match(detail, /completeJournalTask\(\{/);
  assert.match(detail, /syncJournal\(\{/);
  assert.match(detail, /shareAnimal\(\{/);
  assert.doesNotMatch(detail, /useState<ReadonlySet<JournalTaskId>>/);
});

test("nothing imports the retired discovery store", () => {
  const src = fileURLToPath(new URL("../../../", import.meta.url));
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (
        /\.tsx?$/.test(entry) &&
        !entry.includes(".test.") &&
        readFileSync(path, "utf8").includes("store/discoveryStore")
      )
        offenders.push(path);
    }
  };
  walk(src);

  assert.deepEqual(offenders, []);
});
