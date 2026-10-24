import assert from "node:assert/strict";
import test from "node:test";

import {
  CATCHING_THREATS,
  CRITTERS,
  DAY,
  FOLLOWERS,
  HEALTH_GAIN,
  TRAPS,
} from "@/data/ranger";
import { TRAM_CHIM } from "@/data/ranger-zones";
import { canPhotograph, pointAlongTrail, stepCritter } from "@/lib/ranger-ai";
import {
  actionTarget,
  clearTrap,
  createExpedition,
  darkness,
  deliverFollowers,
  type ExpeditionWorld,
  gameHour,
  isExpeditionOver,
  stepExpedition,
  summarizeExpedition,
  takePhoto,
  takeRescue,
} from "@/lib/ranger-expedition";
import {
  applyExpedition,
  createRangerProgress,
  parseRangerProgress,
  zoneHealth,
} from "@/lib/ranger-progress";
import {
  activeSpecies,
  isActiveAt,
  isUnlocked,
  normalizeSite,
  placeTraps,
  spawnCritter,
  trapThreatCard,
  zoneSpecies,
} from "@/lib/ranger-spawn";
import {
  distance,
  parseZoneMap,
  reachableTiles,
  tileAt,
  tileCenter,
} from "@/lib/ranger-world";
import { seededRoller } from "@/lib/seeded-random";
import type { Animal, AnimalActivity } from "@/types/animal";
import type { Critter } from "@/types/ranger";
import type { RedListStatus } from "@/types/region";

import { animal as baseAnimal } from "../../tests/fixtures/catalog";

const species = (
  slug: string,
  redListStatus: RedListStatus,
  activity: AnimalActivity | undefined,
  site = "Vườn quốc gia Tràm Chim (Tam Nông)",
  regionSlug = "dong-thap",
): Animal => ({
  ...baseAnimal,
  slug,
  redListStatus,
  profile: { activity, dietType: "piscivore" },
  threatCards: [
    { kind: "hunting", titleVi: "Săn bắt", titleEn: "Hunting" },
    { kind: "pollution", titleVi: "Ô nhiễm", titleEn: "Pollution" },
  ],
  mekongDistribution: [
    {
      regionSlug,
      provinceVi: "Đồng Tháp",
      provinceEn: "Dong Thap",
      siteVi: site,
      siteEn: site,
    },
  ],
});

const ANIMALS = [
  species("co-oc", "LC", "diurnal"),
  species("seu-dau-do", "VU", "diurnal"),
  species("meo-ca", "VU", "nocturnal", "Vùng đất ngập nước"),
  species("rua-rang", "CR", undefined, "Đầm lầy"),
  species("bo-bien", "VU", undefined, "Phú Quốc", "kien-giang"),
];

const map = parseZoneMap(TRAM_CHIM.rows);
const world = (health = 100): ExpeditionWorld => ({
  map,
  reachable: reachableTiles(map),
  species: zoneSpecies(ANIMALS, TRAM_CHIM),
  health,
});
const still = { x: 0, y: 0, pace: 0 };

const critterAt = (x: number, y: number): Critter => ({
  id: "c",
  slug: "co-oc",
  x,
  y,
  mood: "wander",
  target: { x, y },
  timer: 5,
  fade: 1,
  leaving: false,
});

test("zone species come from the province; Tràm Chim records are residents", () => {
  const found = zoneSpecies(ANIMALS, TRAM_CHIM);
  assert.deepEqual(
    found.map(({ animal, resident }) => [animal.slug, resident]),
    [
      ["co-oc", true],
      ["seu-dau-do", true],
      ["meo-ca", false],
      ["rua-rang", false],
    ],
  );
  assert.equal(
    normalizeSite("Vườn Quốc gia  Tràm Chim (Tam Nông)"),
    "vườn quốc gia tràm chim",
  );
});

test("animals keep their real hours: night species only come out at night", () => {
  assert.equal(isActiveAt("nocturnal", 12), false);
  assert.equal(isActiveAt("nocturnal", 20), true);
  assert.equal(isActiveAt("diurnal", 20), false);
  assert.equal(isActiveAt("crepuscular", 6), true);
  assert.equal(isActiveAt("crepuscular", 12), false);
  assert.equal(isActiveAt(undefined, 3), true);

  const noon = activeSpecies(zoneSpecies(ANIMALS, TRAM_CHIM), 100, 12);
  assert.ok(!noon.some(({ animal }) => animal.slug === "meo-ca"));
  const night = activeSpecies(zoneSpecies(ANIMALS, TRAM_CHIM), 100, 21);
  assert.ok(night.some(({ animal }) => animal.slug === "meo-ca"));
  assert.ok(!night.some(({ animal }) => animal.slug === "co-oc"));
});

test("rarer species need a healthier habitat", () => {
  assert.equal(isUnlocked("LC", 0), true);
  assert.equal(isUnlocked("VU", 29), false);
  assert.equal(isUnlocked("VU", 30), true);
  assert.equal(isUnlocked("EN", 59), false);
  assert.equal(isUnlocked("CR", 85), true);
  const fresh = activeSpecies(zoneSpecies(ANIMALS, TRAM_CHIM), 0, 12);
  assert.deepEqual(
    fresh.map(({ animal }) => animal.slug),
    ["co-oc"],
  );
});

test("traps are seeded, reachable, hidden in the meadow and spread out", () => {
  const a = createExpedition(world(), 42);
  const b = createExpedition(world(), 42);
  assert.deepEqual(a.traps, b.traps);
  assert.equal(a.traps.length, TRAPS.perExpedition);
  const reachable = reachableTiles(map);
  const start = tileCenter(map.start);
  for (const trap of a.traps) {
    const tx = Math.floor(trap.x);
    const ty = Math.floor(trap.y);
    assert.ok(reachable.has(ty * map.width + tx));
    assert.ok(["sedge", "grass"].includes(tileAt(map, tx, ty)));
    assert.ok(distance(trap, start) >= TRAPS.minStationDistance);
    assert.equal(trap.revealed, false);
    if (trap.caughtSlug) assert.ok(CATCHING_THREATS.includes(trap.threat));
  }
  for (const [i, trap] of a.traps.entries()) {
    for (const other of a.traps.slice(i + 1)) {
      assert.ok(distance(trap, other) >= 4);
    }
  }
  assert.notDeepEqual(createExpedition(world(), 7).traps, a.traps);
});

test("walking reveals nearby traps; the action picks trap, station, then photo", () => {
  const expedition = createExpedition(world(), 42);
  const trap = expedition.traps[0];
  expedition.player.x = trap.x + 1;
  expedition.player.y = trap.y;
  stepExpedition(expedition, world(), still, 0.016);
  assert.equal(trap.revealed, true);
  assert.deepEqual(actionTarget(expedition, map), { kind: "trap", trap });

  assert.equal(clearTrap(expedition, trap.id), trap.caughtSlug);
  assert.equal(clearTrap(expedition, trap.id), null, "only once");
  assert.equal(expedition.stats.trapsCleared, 1);

  // Back at the station with an animal in tow.
  takeRescue(expedition, "co-oc", true);
  Object.assign(expedition.player, tileCenter(map.start));
  assert.deepEqual(actionTarget(expedition, map), { kind: "station" });
  assert.deepEqual(
    deliverFollowers(expedition).map(({ slug }) => slug),
    ["co-oc"],
  );
  assert.deepEqual(expedition.stats.rescued, ["co-oc"]);
});

test("the ranger walks, is stopped by water, and the day runs out", () => {
  const expedition = createExpedition(world(), 1);
  const start = { ...expedition.player };
  stepExpedition(expedition, world(), { x: 1, y: 0, pace: 1 }, 0.25);
  assert.ok(expedition.player.x > start.x);
  assert.equal(expedition.player.facing, 0);
  assert.ok(expedition.player.stride > 0);

  // The main canal runs along rows 12–13.
  Object.assign(expedition.player, { x: 5.5, y: 11.5 });
  for (let i = 0; i < 30; i += 1) {
    stepExpedition(expedition, world(), { x: 0, y: 1, pace: 1 }, 0.05);
  }
  assert.ok(expedition.player.y < 12);

  assert.equal(gameHour(0), DAY.startHour);
  assert.equal(gameHour(DAY.seconds), DAY.endHour);
  assert.ok(darkness(12) < 0.01);
  assert.ok(darkness(22) > 0.7);
  expedition.elapsed = DAY.seconds - 0.01;
  stepExpedition(expedition, world(), still, 1);
  assert.equal(isExpeditionOver(expedition), true);
});

test("animals flee a running ranger and settle near a quiet one", () => {
  const roll = seededRoller(3).roll;
  const ranger = { x: 10, y: 10, facing: 0 as const, pace: 1, stride: 0 };
  const scared = stepCritter(critterAt(12, 10), ranger, map, 0.1, roll);
  assert.equal(scared.mood, "flee");
  assert.ok(scared.x > 12, "runs away from the ranger");
  assert.equal(canPhotograph(scared, ranger), false);

  const quiet = { ...ranger, pace: 0.4 };
  const calm = stepCritter(critterAt(13, 10), quiet, map, 0.1, roll);
  assert.equal(calm.mood, "calm");
  assert.equal(canPhotograph(calm, quiet), true);
  // Too close, even quietly.
  assert.equal(
    stepCritter(critterAt(10.5, 10), quiet, map, 0.1, roll).mood,
    "flee",
  );
});

test("new animals spawn out of sight on open ground", () => {
  const roll = seededRoller(9).roll;
  const ranger = tileCenter(map.start);
  for (let i = 0; i < 20; i += 1) {
    const critter = spawnCritter(
      map,
      reachableTiles(map),
      zoneSpecies(ANIMALS, TRAM_CHIM),
      ranger,
      roll,
      `c${i}`,
    )!;
    assert.ok(distance(critter, ranger) >= CRITTERS.spawnMinDistance);
    assert.ok(
      ["grass", "sedge", "meadow"].includes(
        tileAt(map, Math.floor(critter.x), Math.floor(critter.y)),
      ),
    );
  }
  const expedition = createExpedition(world(), 5);
  stepExpedition(expedition, world(), still, 0.016);
  assert.equal(expedition.critters.length, 1);
  assert.equal(expedition.critters[0].fade < 1, true, "fades in");
});

test("rescues follow the ranger up to the limit, then a teammate helps", () => {
  const expedition = createExpedition(world(), 2);
  for (let i = 0; i < FOLLOWERS.max; i += 1) {
    assert.equal(takeRescue(expedition, "co-oc", i === 0), "follows");
  }
  assert.equal(takeRescue(expedition, "meo-ca", false), "teammate");
  assert.equal(expedition.followers.length, FOLLOWERS.max);
  assert.deepEqual(expedition.stats.rescued, ["meo-ca"]);
  assert.equal(expedition.stats.rightChoices, 1);
  assert.equal(expedition.stats.choices, 3);

  // Followers walk the ranger's trail, one spacing apart.
  const trail = [
    { x: 3, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 0 },
  ];
  assert.deepEqual(pointAlongTrail(trail, 0.5), { x: 2.5, y: 0 });
  assert.deepEqual(pointAlongTrail(trail, 2), { x: 1, y: 0 });
  assert.deepEqual(pointAlongTrail(trail, 9), { x: 0, y: 0 });
});

test("photos count each species once and new ones raise habitat health", () => {
  const expedition = createExpedition(world(), 2);
  const first = critterAt(5, 5);
  assert.deepEqual(
    takePhoto(expedition, first, () => false),
    { isNew: true },
  );
  assert.equal(first.leaving, true);
  assert.deepEqual(
    takePhoto(expedition, critterAt(6, 5), () => false),
    {
      isNew: false,
    },
  );
  const known = { ...critterAt(6, 5), slug: "seu-dau-do" };
  assert.deepEqual(
    takePhoto(expedition, known, () => true),
    { isNew: false },
  );

  clearTrap(expedition, expedition.traps[0].id);
  takeRescue(expedition, "co-oc", true);
  const summary = summarizeExpedition(expedition);
  assert.deepEqual(summary.photos, ["co-oc", "seu-dau-do"]);
  assert.deepEqual(summary.newPhotos, ["co-oc"]);
  assert.deepEqual(summary.rescued, ["co-oc"], "followers at nightfall count");
  assert.equal(
    summary.healthGain,
    HEALTH_GAIN.trap + HEALTH_GAIN.rescue + HEALTH_GAIN.newPhoto,
  );
});

test("progress folds expeditions in, caps health and survives a reload", () => {
  const progress = createRangerProgress(11);
  const summary = {
    trapsCleared: 2,
    trapsTotal: 8,
    rescued: ["co-oc"],
    photos: ["co-oc", "meo-ca"],
    newPhotos: ["co-oc"],
    rightChoices: 1,
    choices: 1,
    healthGain: 60,
  };
  const once = applyExpedition(progress, "tram-chim", summary, 1000);
  const twice = applyExpedition(once, "tram-chim", summary, 2000);
  assert.equal(zoneHealth(once, "tram-chim"), 60);
  assert.equal(zoneHealth(twice, "tram-chim"), 100);
  assert.equal(twice.zones["tram-chim"].expeditions, 2);
  assert.equal(twice.photos["co-oc"], 2);
  assert.equal(twice.rescues["co-oc"], 2);
  assert.equal(twice.recovering.length, 2);
  assert.equal(twice.revision, 2);
  assert.notEqual(once.seed, progress.seed);

  assert.deepEqual(
    parseRangerProgress(JSON.parse(JSON.stringify(twice))),
    twice,
  );
  assert.equal(parseRangerProgress({ ...twice, version: 9 }), null);
  const junk = parseRangerProgress({
    ...twice,
    zones: { "tram-chim": { health: 400 }, "Bad Id": { health: 3 } },
    photos: { "co-oc": 2, "bad slug": 1, "meo-ca": -1 },
    recovering: [{ slug: "co-oc", zoneId: "tram-chim" }, { slug: 4 }],
  })!;
  assert.deepEqual(junk.zones, {
    "tram-chim": { health: 100, expeditions: 0 },
  });
  assert.deepEqual(junk.photos, { "co-oc": 2 });
  assert.equal(junk.recovering.length, 1);
});

test("a net trap only explains a threat card that is about nets", () => {
  const pelican = {
    ...species("bo-nong", "NT", undefined),
    threatCards: [
      {
        kind: "other" as const,
        titleVi: "Suy giảm nguồn cá",
        titleEn: "Declining fish",
      },
    ],
  };
  const dugong = {
    ...species("bo-bien", "VU", undefined),
    threatCards: [
      {
        kind: "other" as const,
        titleVi: "Mắc lưới đánh cá",
        titleEn: "Fishing-net entanglement",
      },
      { kind: "hunting" as const, titleVi: "Săn bắt", titleEn: "Hunting" },
    ],
  };
  assert.equal(trapThreatCard(pelican, "other"), undefined);
  assert.equal(
    trapThreatCard(dugong, "other")?.titleEn,
    "Fishing-net entanglement",
  );
  assert.equal(trapThreatCard(dugong, "hunting")?.titleEn, "Hunting");

  const roll = seededRoller(4).roll;
  const traps = placeTraps(
    map,
    reachableTiles(map),
    [{ animal: pelican, resident: true }],
    roll,
  );
  assert.ok(traps.length > 0);
  assert.ok(traps.every((trap) => trap.kind !== "net"));
});
