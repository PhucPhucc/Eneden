import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const readSource = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

test("deep animal exploration is tracked from static and scrollytelling detail pages", () => {
  const hookUrl = new URL(
    "../hook/use-deep-animal-exploration.ts",
    import.meta.url,
  );

  assert.equal(existsSync(hookUrl), true);

  const hookSource = readFileSync(hookUrl, "utf8");
  const staticDetail = readSource("./features/details/AnimalStaticDetail.tsx");
  const scrollytelling = readSource(
    "./features/details/AnimalScrollytelling.tsx",
  );

  assert.match(hookSource, /trackAnimalExplored\(animalSlug\)/);
  assert.match(hookSource, /progress\s*<\s*0\.65/);
  assert.match(staticDetail, /useDeepAnimalExploration\(animal\.slug\)/);
  assert.match(scrollytelling, /trackAnimalExplored\s*=\s*useUserStore/);
  assert.match(scrollytelling, /exploredRef/);
  assert.match(scrollytelling, /v\s*>=\s*0\.65/);
  assert.match(scrollytelling, /trackAnimalExplored\(animal\.slug\)/);
});

test("animal share and sponsorship flows track conservation actions after success", () => {
  const staticDetail = readSource("./features/details/AnimalStaticDetail.tsx");
  const scrollytelling = readSource(
    "./features/details/AnimalScrollytelling.tsx",
  );
  const sponsorshipModal = readSource("./animal/SponsorshipModal.tsx");
  const detailView = readSource("./features/details/AnimalDetailView.tsx");

  assert.match(staticDetail, /trackAnimalShared\s*=\s*useUserStore/);
  assert.match(staticDetail, /trackAnimalShared\(animal\.slug\)/);
  assert.match(scrollytelling, /trackAnimalShared\s*=\s*useUserStore/);
  assert.match(scrollytelling, /trackAnimalShared\(animal\.slug\)/);
  assert.match(
    sponsorshipModal,
    /onSponsored\?:\s*\(animalSlug:\s*string\)\s*=>\s*void/,
  );
  assert.match(sponsorshipModal, /sponsorshipRecorded/);
  assert.match(sponsorshipModal, /onSponsored\?\.\(animal\.slug\)/);
  assert.match(detailView, /trackAnimalSponsored\s*=\s*useUserStore/);
  assert.match(detailView, /onSponsored=\{trackAnimalSponsored\}/);
});

test("map sheets track deep region exploration and partner park visits", () => {
  const regionSheet = readSource("./features/map/RegionSheet.tsx");
  const parkSheet = readSource("./features/map/ParkSheet.tsx");

  assert.match(regionSheet, /trackRegionExplored\s*=\s*useUserStore/);
  assert.match(regionSheet, /trackRegionExplored\(selectedRegionSlug\)/);
  assert.match(parkSheet, /trackPartnerParkVisited\s*=\s*useUserStore/);
  assert.match(parkSheet, /trackPartnerParkVisited\(park\.slug\)/);
});
