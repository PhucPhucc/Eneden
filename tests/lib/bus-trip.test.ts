import assert from "node:assert/strict";
import test from "node:test";

import { BUS_ROUTES, BUS_TRIP_ROAD } from "@/data/bus-trip";
import {
  askedEntries,
  buildRouteBoard,
  correctRegionSlugs,
  createRoad,
  drawSpecies,
  eventPhase,
  isPlayableSpecies,
  MAX_ANSWER,
  MAX_QUESTION,
  normalizePlayerName,
  openQuestions,
  parseBusTrip,
  parseBusTripEvent,
  parseBusTripSpecies,
  recordedSites,
  type RoadItem,
  type RoadState,
  setLane,
  steer,
  stepRoad,
  typingDelay,
} from "@/lib/bus-trip";
import { seededRoller } from "@/lib/seeded-random";
import type { BusTripRoadConfig } from "@/types/bus-trip";

import {
  busTripEvent,
  busTripEventCode,
  busTripSpecies,
} from "../fixtures/bus-trip";

const OTTER = "rai-ca-long-mui";
const species = () => parseBusTripSpecies(busTripSpecies[OTTER], OTTER);
/** The otter's regions as stored on animals/rai-ca-long-mui (Kiên Giang is pre-merger). */
const otter = {
  slug: OTTER,
  regionSlugs: ["kien-giang", "ca-mau", "an-giang", "can-tho"],
  mekongDistribution: [
    {
      regionSlug: "ca-mau",
      provinceVi: "Cà Mau",
      provinceEn: "Ca Mau",
      siteVi: "U Minh Hạ",
      siteEn: "U Minh Ha",
    },
    {
      regionSlug: "kien-giang",
      provinceVi: "Kiên Giang",
      provinceEn: "Kien Giang",
      siteVi: "U Minh Thượng",
      siteEn: "U Minh Thuong",
    },
  ],
};

test("an event doc and its species subcollection parse into one trip", () => {
  const trip = parseBusTrip(
    busTripEvent,
    Object.entries(busTripSpecies).map(([id, data]) => ({ id, data })),
    busTripEventCode,
  );
  assert.equal(trip.event.eventCode, busTripEventCode);
  assert.ok(trip.event.opensAt < trip.event.closesAt);
  assert.deepEqual(
    trip.species.map((entry) => entry.animalSlug),
    Object.keys(busTripSpecies),
  );
  assert.throws(() =>
    parseBusTrip(
      busTripEvent,
      [{ id: OTTER, data: { ...busTripSpecies[OTTER], version: 0 } }],
      busTripEventCode,
    ),
  );
});

test("events accept Firestore timestamps and reject reversed windows", () => {
  const timestamp = (millis: number) => ({ toMillis: () => millis });
  const event = parseBusTripEvent(
    {
      nameVi: "a",
      nameEn: "b",
      opensAt: timestamp(10),
      closesAt: timestamp(20),
    },
    "demo",
  );
  assert.deepEqual([event.opensAt, event.closesAt], [10, 20]);
  assert.equal(eventPhase(event, 5), "upcoming");
  assert.equal(eventPhase(event, 10), "open");
  assert.equal(eventPhase(event, 20), "closed");
  assert.throws(() =>
    parseBusTripEvent(
      { nameVi: "a", nameEn: "b", opensAt: 20, closesAt: 10 },
      "demo",
    ),
  );
  assert.throws(() => parseBusTripEvent(busTripEvent, "Not A Slug"));
});

test("species documents the stages cannot play are rejected", () => {
  const base = busTripSpecies[OTTER];
  const reject = (patch: Record<string, unknown>) =>
    assert.throws(() => parseBusTripSpecies({ ...base, ...patch }, OTTER));
  reject({ enabled: "yes" });
  reject({ version: 0 });
  reject({ greetingVi: " " });
  reject({ greetingEn: "x".repeat(201) });
  reject({ chat: base.chat.slice(0, 2) });
  reject({ chat: [...base.chat, base.chat[0]] });
  reject({
    chat: [
      { ...base.chat[0], answerVi: "x".repeat(MAX_ANSWER + 1) },
      ...base.chat.slice(1),
    ],
  });
  reject({
    chat: [
      { ...base.chat[0], questionEn: "x".repeat(MAX_QUESTION + 1) },
      ...base.chat.slice(1),
    ],
  });
  reject({ sprites: { banner: "/images/bus-trip/a.png" } });
  reject({ sprites: { standing: "https://example.com/a.png" } });
  reject({ sprites: { avatar: "https://example.com/otter.png" } });
  reject({ items: base.items.filter((item) => item.kind !== "trash") });
  reject({ items: [...base.items, base.items[0]] });
  reject({
    items: [...base.items, { ...base.items[0], id: "x", kind: "snack" }],
  });
  const art = parseBusTripSpecies(
    {
      ...base,
      sprites: {
        standing:
          "https://res.cloudinary.com/qs1ntmt1/image/upload/v1/eneden/chuyen-xe/otter.png",
        road: "/images/bus-trip/road.png",
        avatar:
          "https://res.cloudinary.com/qs1ntmt1/image/upload/v1/eneden/chuyen-xe/otter-avatar.png",
      },
    },
    OTTER,
  );
  assert.equal(art.sprites.road, "/images/bus-trip/road.png");
  assert.match(art.sprites.avatar ?? "", /otter-avatar\.png$/);
  // FireCMS writes a cleared image field as null.
  const cleared = parseBusTripSpecies(
    { ...base, sprites: { standing: null, road: "", garden: null } },
    OTTER,
  );
  assert.deepEqual(cleared.sprites, {});
});

test("the chat keeps asked order and only offers questions still open", () => {
  const { chat } = species();
  assert.deepEqual(
    openQuestions(chat).map((entry) => entry.id),
    chat.map((entry) => entry.id),
  );
  const asked = ["food", "name", "removed-by-cms"];
  assert.deepEqual(
    askedEntries(chat, asked).map((entry) => entry.id),
    ["food", "name"],
  );
  assert.ok(
    !openQuestions(chat, asked).some((entry) => asked.includes(entry.id)),
  );
  assert.deepEqual(
    openQuestions(
      chat,
      chat.map((entry) => entry.id),
    ),
    [],
  );
  assert.equal(typingDelay(""), 700);
  assert.equal(typingDelay("x".repeat(MAX_ANSWER)), 2200);
  assert.ok(typingDelay("x".repeat(100)) < typingDelay("x".repeat(150)));
});

test("the player's name is cleaned like a pledge signature", () => {
  assert.equal(normalizePlayerName("  Nguyễn\n  Lan "), "Nguyễn Lan");
  assert.equal(normalizePlayerName("🦦".repeat(40)), "🦦".repeat(40));
  for (const bad of ["", "   ", "x".repeat(41), 7, null])
    assert.equal(normalizePlayerName(bad), null, JSON.stringify(bad));
});

test("the route board has five provinces and marks the species' ones correct", () => {
  const board = buildRouteBoard(otter);
  assert.equal(board.length, 5);
  assert.equal(new Set(board.map((route) => route.busNo)).size, 5);
  assert.deepEqual(correctRegionSlugs(otter), [
    "can-tho",
    "an-giang",
    "ca-mau",
  ]);
  assert.deepEqual(
    board.filter((route) => !route.correct).map((route) => route.regionSlug),
    ["vinh-long", "dong-thap"],
  );
  assert.deepEqual(
    recordedSites(otter, "ca-mau").map((site) => site.siteVi),
    ["U Minh Hạ"],
  );
  assert.deepEqual(recordedSites(otter, "dong-thap"), []);
});

test("only enabled species with a correct route can be drawn", () => {
  assert.ok(isPlayableSpecies(species(), otter));
  assert.ok(!isPlayableSpecies({ ...species(), enabled: false }, otter));
  assert.ok(
    !isPlayableSpecies(species(), { ...otter, regionSlugs: ["kien-giang"] }),
  );
  assert.equal(drawSpecies([], 0.5), null);
  assert.equal(drawSpecies(["b", "a", "c"], 0), "a");
  assert.equal(drawSpecies(["b", "a", "c"], 0.99), "c");
  assert.equal(
    drawSpecies(["c", "b", "a"], 0.5),
    drawSpecies(["a", "b", "c"], 0.5),
  );
});

const config: BusTripRoadConfig = BUS_TRIP_ROAD;
const blank = (state: RoadState, items: RoadItem[] = []): RoadState => ({
  ...state,
  items,
});
const item = (patch: Partial<RoadItem>): RoadItem => ({
  id: 1,
  itemId: "freshwater-fish",
  kind: "food",
  lane: 1,
  d: 10,
  taken: false,
  ...patch,
});
function drive(
  state: RoadState,
  seconds: number,
  steerer?: (s: RoadState) => RoadState,
) {
  let s = state;
  const events: RoadState["events"] = [];
  for (let t = 0; t < seconds * 60 && s.status === "driving"; t++) {
    if (steerer) s = steerer(s);
    s = stepRoad(config, s, 1 / 60);
    events.push(...s.events);
  }
  return { ...s, events };
}

test("the road is seeded and always leaves a lane clear", () => {
  const a = createRoad(config, species().items, 7);
  assert.deepEqual(a, createRoad(config, species().items, 7));
  assert.notDeepEqual(a.items, createRoad(config, species().items, 8).items);
  const rows = new Map<number, number>();
  for (const entry of a.items) rows.set(entry.d, (rows.get(entry.d) ?? 0) + 1);
  assert.ok([...rows.values()].every((count) => count <= 2));
  assert.ok(a.items.length >= 30);
  for (const kind of ["food", "wrong-food", "trash", "obstacle"] as const)
    assert.ok(
      a.items.some((entry) => entry.kind === kind),
      kind,
    );
});

test("food scores with a growing streak; anything else breaks it", () => {
  const start = createRoad(config, species().items, 1);
  const foods = [10, 20, 30].map((d, i) => item({ id: i + 1, d }));
  const fed = drive(blank(start, foods), 1);
  assert.deepEqual(
    fed.events.filter((e) => e.kind === "collect").map((e) => e.points),
    [10, 12, 14],
  );
  assert.equal(fed.bestStreak, 3);
  const spoiled = drive(
    blank(start, [
      ...foods,
      item({ id: 9, d: 40, kind: "trash", itemId: "can" }),
    ]),
    1,
  );
  assert.equal(spoiled.streak, 0);
  assert.equal(spoiled.score, 36 + config.points.trash);
  const missed = drive(blank(start, [item({ lane: 0 })]), 1);
  assert.equal(missed.score, 0);
});

test("hitting an obstacle costs points and slows the bus", () => {
  const start = createRoad(config, species().items, 1);
  const clear = drive(blank(start), 1);
  const hit = drive(
    blank(start, [item({ kind: "obstacle", itemId: "pothole", d: 5 })]),
    1,
  );
  assert.equal(hit.score, config.points.obstacle);
  assert.equal(hit.tally.obstacle, 1);
  assert.ok(hit.distance < clear.distance - 10);
});

test("steering stays on the three lanes and the run ends on time", () => {
  let s = createRoad(config, species().items, 1);
  s = steer(steer(steer(s, -1), -1), -1);
  assert.equal(s.targetLane, 0);
  s = setLane(s, 9);
  assert.equal(s.targetLane, 2);
  const done = drive(s, config.durationSeconds + 1);
  assert.equal(done.status, "finished");
  assert.equal(done.time, config.durationSeconds);
  assert.ok(done.events.some((e) => e.kind === "finished"));
  assert.deepEqual(stepRoad(config, done, 1).events, []);
});

/** Re-reads the road every `reaction` seconds and steers to the best-looking lane ahead. */
function attentive(reaction: number) {
  let next = 0;
  return (s: RoadState): RoadState => {
    if (s.time < next) return s;
    next = s.time + reaction;
    const value = [0, 0, 0];
    for (const entry of s.items) {
      const ahead = entry.d - s.distance;
      if (entry.taken || ahead < -4 || ahead > 32) continue;
      const weight = entry.kind === "food" ? 1 : -1.6;
      value[entry.lane] += weight / (1 + Math.max(0, ahead) / 8);
    }
    const best = value.indexOf(Math.max(...value));
    return value[best] > value[s.targetLane] + 0.05 ? setLane(s, best) : s;
  };
}

function careless(seed: number) {
  const roller = seededRoller(seed);
  let next = 0;
  return (s: RoadState) => {
    if (s.time < next) return s;
    next = s.time + 0.4 + roller.roll() * 0.6;
    return setLane(s, Math.floor(roller.roll() * 3));
  };
}

test("careful drivers clearly outscore careless ones", () => {
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const scores = (steerer: (seed: number) => (s: RoadState) => RoadState) =>
    seeds.map(
      (seed) =>
        drive(createRoad(config, species().items, seed), 40, steerer(seed))
          .score,
    );
  const mean = (list: number[]) =>
    list.reduce((sum, value) => sum + value, 0) / list.length;
  const sharp = scores(() => attentive(0));
  const careful = scores(() => attentive(0.3));
  const slow = scores(() => attentive(0.45));
  const random = scores(careless);
  assert.ok(
    Math.min(...careful) > Math.max(...random),
    `${careful} vs ${random}`,
  );
  assert.ok(mean(random) < mean(careful) * 0.3, `${careful} vs ${random}`);
  // Real difficulty: slower reactions cost a lot, not just a few points.
  // Eased from 0.6 on 2026-10-31 with the slower road (adults at the booth):
  // a 0.45 s reaction now keeps about 70% of a perfect run.
  assert.ok(mean(slow) < mean(sharp) * 0.75, `${sharp} vs ${slow}`);
});

test("bus routes are the five post-merger provinces", () => {
  assert.deepEqual(BUS_ROUTES.map((route) => route.regionSlug).sort(), [
    "an-giang",
    "ca-mau",
    "can-tho",
    "dong-thap",
    "vinh-long",
  ]);
});
