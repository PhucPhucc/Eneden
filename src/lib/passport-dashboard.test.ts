import assert from "node:assert/strict";
import test from "node:test";

import {
  buildPassportDashboard,
  buildPassportShareSummary,
  filterSpecies,
  getPassportRank,
  parsePassportTab,
  type PassportAnimal,
  type PassportCatalog,
  toPassportCatalog,
} from "@/lib/passport-dashboard";
import type { Park } from "@/types/park";
import type { Region } from "@/types/region";

const animal = (slug: string, hasGames = false): PassportAnimal => ({
  slug,
  nameVi: slug,
  nameEn: slug,
  heroImage: "",
  redListStatus: "VU",
  hasGames,
});

const place = (slug: string) => ({
  slug,
  nameVi: slug,
  nameEn: slug,
  heroImage: "",
});

const catalog: PassportCatalog = {
  animals: [animal("seu-dau-do", true), animal("ca-cat"), animal("rai-ca")],
  regions: [
    { ...place("dong-thap"), animalSlugs: ["seu-dau-do"] },
    { ...place("ca-mau"), animalSlugs: ["rai-ca"] },
  ],
  parks: [
    { ...place("tram-chim"), active: true },
    { ...place("u-minh"), active: false },
  ],
};

const pageOf = (events: string[], slug: string) =>
  buildPassportDashboard(events, catalog).species.find(
    (page) => page.animal.slug === slug,
  )!;

test("slots depend on what the catalog supports", () => {
  assert.deepEqual(
    pageOf([], "seu-dau-do").slots.map((slot) => slot.slot),
    ["discover", "explore", "journal", "game", "share"],
  );
  // ca-cat has no games and no map province.
  assert.deepEqual(
    pageOf([], "ca-cat").slots.map((slot) => slot.slot),
    ["explore", "journal", "share"],
  );
  // An earned slot stays visible even if the catalog stopped supporting it.
  assert.deepEqual(
    pageOf(["game:ca-cat:legacy-quiz"], "ca-cat").slots.map(
      (slot) => slot.slot,
    ),
    ["explore", "journal", "game", "share"],
  );
});

test("species pages track reveal, next step and completion", () => {
  const fresh = pageOf([], "seu-dau-do");
  assert.equal(fresh.revealed, false);
  assert.equal(fresh.nextSlot, "discover");

  const started = pageOf(["journal-task:seu-dau-do:story"], "seu-dau-do");
  assert.equal(started.revealed, true);
  assert.equal(started.earned, 0);

  const done = pageOf(
    ["explore:ca-cat", "journal:ca-cat", "share:ca-cat"],
    "ca-cat",
  );
  assert.equal(done.complete, true);
  assert.equal(done.nextSlot, null);
});

test("revealed species sort first, then by completion", () => {
  const order = buildPassportDashboard(
    ["explore:rai-ca", "explore:ca-cat", "share:ca-cat"],
    catalog,
  ).species.map((page) => page.animal.slug);

  assert.deepEqual(order, ["ca-cat", "rai-ca", "seu-dau-do"]);
});

test("filters split species by progress", () => {
  const { species } = buildPassportDashboard(
    ["explore:ca-cat", "journal:ca-cat", "share:ca-cat", "explore:rai-ca"],
    catalog,
  );
  const slugs = (filter: Parameters<typeof filterSpecies>[1]) =>
    filterSpecies(species, filter).map((page) => page.animal.slug);

  assert.deepEqual(slugs("complete"), ["ca-cat"]);
  assert.deepEqual(slugs("inProgress"), ["rai-ca"]);
  assert.deepEqual(slugs("mystery"), ["seu-dau-do"]);
  assert.equal(slugs("all").length, 3);
});

test("totals include active park and province visas, not coming-soon parks", () => {
  const dashboard = buildPassportDashboard(
    ["park:tram-chim", "park:u-minh", "region:dong-thap", "explore:gone"],
    catalog,
  );

  // Slots: seu-dau-do 5 + ca-cat 3 + rai-ca 4 (no game) = 12; visas 1 park + 2 regions.
  assert.equal(dashboard.totals.total, 15);
  assert.equal(dashboard.totals.earned, 2);
  assert.equal(dashboard.totals.percent, 13);
  assert.equal(dashboard.stats.visas, 2);
  assert.equal(dashboard.stats.visasTotal, 3);
  assert.equal(
    dashboard.parks.find((visa) => visa.place.slug === "u-minh")?.visited,
    true,
  );
  assert.equal(dashboard.rank, "apprentice");
});

test("rank thresholds, with legend only for a complete passport", () => {
  assert.equal(getPassportRank(0, false), "seedling");
  assert.equal(getPassportRank(25, false), "ranger");
  assert.equal(getPassportRank(99, false), "ambassador");
  assert.equal(getPassportRank(100, false), "ambassador");
  assert.equal(getPassportRank(100, true), "legend");
});

test("catalog milestones become pending once met and stay unlocked once claimed", () => {
  const visited = ["region:dong-thap", "region:ca-mau"];
  const met = buildPassportDashboard(visited, catalog);
  assert.ok(met.pendingMilestones.includes("delta-atlas"));

  const claimed = buildPassportDashboard(
    [...visited, "milestone:delta-atlas"],
    catalog,
  );
  assert.equal(claimed.pendingMilestones.includes("delta-atlas"), false);

  // A new province joins the catalog: still unlocked, progress shows 2/3.
  const grown = buildPassportDashboard([...visited, "milestone:delta-atlas"], {
    ...catalog,
    regions: [...catalog.regions, { ...place("an-giang"), animalSlugs: [] }],
  });
  const atlas = grown.achievements.find(
    (item) => item.definition.id === "delta-atlas",
  )!;
  assert.deepEqual([atlas.current, atlas.target, atlas.unlocked], [2, 3, true]);
});

test("an empty catalog never unlocks catalog milestones", () => {
  const dashboard = buildPassportDashboard(["park:tram-chim"], {
    animals: [],
    regions: [],
    parks: [],
  });

  assert.deepEqual(dashboard.pendingMilestones, []);
  assert.equal(dashboard.totals.percent, 0);
  assert.equal(dashboard.rank, "seedling");
});

test("share summary highlights featured, then rarer achievements", () => {
  const dashboard = buildPassportDashboard(
    [
      "explore:ca-cat",
      "journal:ca-cat",
      "share:ca-cat",
      "milestone:complete-species-page",
      "region:dong-thap",
      "region:ca-mau",
      "region:can-tho",
    ],
    catalog,
  );
  const summary = buildPassportShareSummary(dashboard);

  assert.deepEqual(
    summary.highlights.map((definition) => definition.id),
    // delta-atlas is featured and epic; province-hopper is the first rare.
    ["delta-atlas", "complete-species-page", "province-hopper"],
  );
  assert.equal(summary.rank, dashboard.rank);
});

test("parsePassportTab falls back to species", () => {
  assert.equal(parsePassportTab("visas"), "visas");
  assert.equal(parsePassportTab("stamps"), "species");
  assert.equal(parsePassportTab(null), "species");
});

test("toPassportCatalog keeps only map provinces and flags active parks", () => {
  const region = (slug: string) =>
    ({
      ...place(slug),
      animals: [{ slug: "seu-dau-do" }],
    }) as unknown as Region;
  const park = (slug: string, status: Park["status"]) =>
    ({ ...place(slug), status }) as Park;

  const result = toPassportCatalog(
    [],
    [region("dong-thap"), region("kien-giang")],
    [park("tram-chim", "active"), park("u-minh", "coming_soon")],
  );

  assert.deepEqual(
    result.regions.map((item) => [item.slug, item.animalSlugs]),
    [["dong-thap", ["seu-dau-do"]]],
  );
  assert.deepEqual(
    result.parks.map((item) => item.active),
    [true, false],
  );
});
