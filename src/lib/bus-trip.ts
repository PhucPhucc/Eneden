import { BUS_ROUTES } from "@/data/bus-trip";
import { mediaUrl } from "@/lib/animal-games";
import {
  isFiniteNumber,
  isOneOf,
  isPositive,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import { lerp } from "@/lib/math";
import { seededRoller } from "@/lib/seeded-random";
import type { Animal, AnimalMekongSite } from "@/types/animal";
import {
  BUS_TRIP_ITEM_KINDS,
  BUS_TRIP_SPRITE_KEYS,
  type BusRoute,
  type BusTripChatEntry,
  type BusTripData,
  type BusTripEvent,
  type BusTripItem,
  type BusTripItemKind,
  type BusTripPledge,
  type BusTripRoadConfig,
  type BusTripSpecies,
} from "@/types/bus-trip";

const MAX_GREETING = 200;
/** Chat bubbles are read on a phone: questions fit a chip, answers a few lines. */
export const MAX_QUESTION = 80;
export const MAX_ANSWER = 320;
const CHAT_SIZE = [3, 8] as const;
const MAX_ITEMS = 24;

/** Cloudinary in production; `/images/...` placeholders while art is pending. */
function imageSource(value: unknown): value is string {
  return (
    mediaUrl(value) ||
    (isText(value) && value.startsWith("/images/") && !value.includes(".."))
  );
}

/** Firestore Timestamp, epoch milliseconds or an ISO string → milliseconds. */
function toMillis(value: unknown): number | null {
  if (isFiniteNumber(value)) return value;
  if (isText(value)) {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  if (isRecord(value) && typeof value.toMillis === "function") {
    const millis: unknown = value.toMillis();
    return isFiniteNumber(millis) ? millis : null;
  }
  return null;
}

export function parseBusTripEvent(
  value: unknown,
  eventCode: string,
): BusTripEvent {
  if (!isSlug(eventCode) || !isRecord(value))
    throw new Error("bus-trip: invalid event");
  const opensAt = toMillis(value.opensAt);
  const closesAt = toMillis(value.closesAt);
  if (
    !isText(value.nameVi) ||
    !isText(value.nameEn) ||
    opensAt === null ||
    closesAt === null ||
    opensAt >= closesAt
  )
    throw new Error("bus-trip: invalid event");
  return {
    eventCode,
    nameVi: value.nameVi,
    nameEn: value.nameEn,
    opensAt,
    closesAt,
  };
}

export type BusTripEventPhase = "upcoming" | "open" | "closed";

export function eventPhase(
  event: BusTripEvent,
  now: number,
): BusTripEventPhase {
  if (now < event.opensAt) return "upcoming";
  return now < event.closesAt ? "open" : "closed";
}

function parseItem(value: unknown): BusTripItem | null {
  if (
    !isRecord(value) ||
    !isSlug(value.id) ||
    !isText(value.nameVi) ||
    !isText(value.nameEn) ||
    !isOneOf(BUS_TRIP_ITEM_KINDS, value.kind) ||
    (value.imageUrl !== undefined && !imageSource(value.imageUrl))
  )
    return null;
  return {
    id: value.id,
    nameVi: value.nameVi,
    nameEn: value.nameEn,
    kind: value.kind,
    ...(value.imageUrl ? { imageUrl: value.imageUrl as string } : {}),
  };
}

function parseChatEntry(value: unknown): BusTripChatEntry | null {
  const short = (text: unknown, max: number): text is string =>
    isText(text) && text.length <= max;
  if (
    !isRecord(value) ||
    !isSlug(value.id) ||
    !short(value.questionVi, MAX_QUESTION) ||
    !short(value.questionEn, MAX_QUESTION) ||
    !short(value.answerVi, MAX_ANSWER) ||
    !short(value.answerEn, MAX_ANSWER)
  )
    return null;
  return {
    id: value.id,
    questionVi: value.questionVi,
    questionEn: value.questionEn,
    answerVi: value.answerVi,
    answerEn: value.answerEn,
  };
}

/** Questions still open, in the order the CMS lists them. Unknown ids are ignored. */
export function openQuestions(
  chat: readonly BusTripChatEntry[],
  asked: readonly string[] = [],
): BusTripChatEntry[] {
  return chat.filter((entry) => !asked.includes(entry.id));
}

/** Answered entries in the order they were asked, skipping ids the CMS removed. */
export function askedEntries(
  chat: readonly BusTripChatEntry[],
  asked: readonly string[] = [],
): BusTripChatEntry[] {
  return asked.flatMap((id) => chat.filter((entry) => entry.id === id));
}

/** How long the animal "types" before an answer appears, by its length. */
export function typingDelay(text: string) {
  return Math.min(2200, Math.max(700, 400 + text.length * 10));
}

/** Limits in characters; the form and the TV wall share them. */
export const PLEDGE_TEXT_MAX = 200;
export const PLEDGE_NAME_MAX = 40;

/** One line of plain text: no control characters, single spaces, trimmed. */
function cleanLine(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\p{Cc}/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The name typed before the draw; it signs the pledge at stage 4. */
export function normalizePlayerName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = cleanLine(value);
  return name.length > 0 && [...name].length <= PLEDGE_NAME_MAX ? name : null;
}

/**
 * A pledge as typed by a player, cleaned up for the TV wall; null when either
 * part is missing or too long.
 */
export function normalizePledge(value: unknown): BusTripPledge | null {
  if (
    !isRecord(value) ||
    typeof value.text !== "string" ||
    typeof value.name !== "string"
  )
    return null;
  const text = cleanLine(value.text);
  const name = cleanLine(value.name);
  const fits = (line: string, max: number) =>
    line.length > 0 && [...line].length <= max;
  return fits(text, PLEDGE_TEXT_MAX) && fits(name, PLEDGE_NAME_MAX)
    ? { text, name }
    : null;
}

/** Throws on anything the four stages could not play with. */
export function parseBusTripSpecies(
  value: unknown,
  animalSlug: string,
): BusTripSpecies {
  if (!isSlug(animalSlug) || !isRecord(value))
    throw new Error(`bus-trip: invalid species ${animalSlug}`);
  const fail = (reason: string) =>
    new Error(`bus-trip: ${animalSlug}: ${reason}`);
  if (typeof value.enabled !== "boolean") throw fail("enabled");
  if (!Number.isInteger(value.version) || !isPositive(value.version))
    throw fail("version");
  for (const key of ["greetingVi", "greetingEn"] as const) {
    const text = value[key];
    if (!isText(text) || text.length > MAX_GREETING) throw fail(key);
  }
  if (
    !Array.isArray(value.chat) ||
    value.chat.length < CHAT_SIZE[0] ||
    value.chat.length > CHAT_SIZE[1]
  )
    throw fail("chat");
  const chat = value.chat.map(parseChatEntry);
  if (chat.some((entry) => entry === null)) throw fail("chat");
  const entries = chat as BusTripChatEntry[];
  if (new Set(entries.map((entry) => entry.id)).size !== entries.length)
    throw fail("duplicate chat id");
  const rawSprites = value.sprites ?? {};
  if (!isRecord(rawSprites)) throw fail("sprites");
  // FireCMS saves a cleared image field as null (or ""): treat it as unset.
  const sprites = Object.fromEntries(
    Object.entries(rawSprites).filter(([, url]) => url !== null && url !== ""),
  );
  if (
    !Object.entries(sprites).every(
      ([key, url]) => isOneOf(BUS_TRIP_SPRITE_KEYS, key) && imageSource(url),
    )
  )
    throw fail("sprites");
  if (!Array.isArray(value.items) || value.items.length > MAX_ITEMS)
    throw fail("items");
  const items = value.items.map(parseItem);
  if (items.some((item) => item === null)) throw fail("items");
  const valid = items as BusTripItem[];
  if (new Set(valid.map((item) => item.id)).size !== valid.length)
    throw fail("duplicate item id");
  for (const kind of BUS_TRIP_ITEM_KINDS)
    if (!valid.some((item) => item.kind === kind)) throw fail(`no ${kind}`);
  return {
    animalSlug,
    enabled: value.enabled,
    version: Number(value.version),
    greetingVi: value.greetingVi as string,
    greetingEn: value.greetingEn as string,
    chat: entries,
    sprites: sprites as BusTripSpecies["sprites"],
    items: valid,
  };
}

/**
 * `busTrip/{eventCode}` and its `species` subcollection, shared by the
 * page (client SDK) and `/api/bus-trip` (Admin SDK).
 */
export function parseBusTrip(
  event: unknown,
  species: { id: string; data: unknown }[],
  eventCode: string,
): BusTripData {
  return {
    event: parseBusTripEvent(event, eventCode),
    species: species.map((entry) => parseBusTripSpecies(entry.data, entry.id)),
  };
}

type RouteAnimal = Pick<Animal, "regionSlugs">;

/** The species' provinces among the five routes; older province slugs drop out. */
export function correctRegionSlugs(animal: RouteAnimal): string[] {
  return BUS_ROUTES.map((route) => route.regionSlug).filter((slug) =>
    animal.regionSlugs.includes(slug),
  );
}

export function buildRouteBoard(animal: RouteAnimal): BusRoute[] {
  const correct = correctRegionSlugs(animal);
  return BUS_ROUTES.map((route) => ({
    ...route,
    correct: correct.includes(route.regionSlug),
  }));
}

/** Sourced places to name after a correct pick. */
export function recordedSites(
  animal: Pick<Animal, "mekongDistribution">,
  regionSlug: string,
): AnimalMekongSite[] {
  return (animal.mekongDistribution ?? []).filter(
    (site) => site.regionSlug === regionSlug,
  );
}

export function isPlayableSpecies(
  species: BusTripSpecies,
  animal: Pick<Animal, "slug" | "regionSlugs">,
): boolean {
  return (
    species.enabled &&
    species.animalSlug === animal.slug &&
    correctRegionSlugs(animal).length > 0
  );
}

/** `roll` in [0, 1). Slugs are sorted so the same roll gives the same animal. */
export function drawSpecies(
  slugs: readonly string[],
  roll: number,
): string | null {
  if (!slugs.length) return null;
  const sorted = [...slugs].sort();
  return sorted[Math.min(sorted.length - 1, Math.floor(roll * sorted.length))];
}

// Stage 3 — the road. The view is 100 units tall, the bus sits at BUS_Y and
// items move down towards it; lanes are 0, 1 and 2.
export const LANE_COUNT = 3;
export const BUS_Y = 80;
/** Half the bus length in world units: items closer than this along the road touch it. */
const BUS_HALF = 6;
const LANE_SPEED = 7;
const LEAD_IN_SECONDS = 1.5;
const TAIL_SECONDS = 0.4;

export interface RoadItem {
  id: number;
  itemId: string;
  kind: BusTripItemKind;
  lane: number;
  /** Distance along the road where the item lies. */
  d: number;
  taken: boolean;
}

export type RoadEvent =
  | {
      kind: "collect";
      item: BusTripItemKind;
      itemId: string;
      points: number;
      streak: number;
    }
  | { kind: "finished" };

export interface RoadState {
  time: number;
  distance: number;
  /** Bus position in lanes; eases towards `targetLane`. */
  busX: number;
  targetLane: number;
  stun: number;
  score: number;
  streak: number;
  bestStreak: number;
  tally: Record<BusTripItemKind, number>;
  items: RoadItem[];
  status: "driving" | "finished";
  events: RoadEvent[];
}

export function speedAt(config: BusTripRoadConfig, time: number) {
  const t = Math.min(1, Math.max(0, time / config.durationSeconds));
  return lerp(config.startSpeed, config.endSpeed, t);
}

/** Distance covered by `time` without stuns: where a row spawned for that moment lies. */
function distanceAt(config: BusTripRoadConfig, time: number) {
  const { startSpeed, endSpeed, durationSeconds } = config;
  return (
    startSpeed * time +
    ((endSpeed - startSpeed) * time * time) / (2 * durationSeconds)
  );
}

function pickKind(config: BusTripRoadConfig, roll: number): BusTripItemKind {
  const total = BUS_TRIP_ITEM_KINDS.reduce(
    (sum, kind) => sum + config.weights[kind],
    0,
  );
  let left = roll * total;
  for (const kind of BUS_TRIP_ITEM_KINDS) {
    left -= config.weights[kind];
    if (left < 0) return kind;
  }
  return "food";
}

export function createRoad(
  config: BusTripRoadConfig,
  items: readonly BusTripItem[],
  seed: number,
): RoadState {
  const { roll } = seededRoller(seed);
  const byKind = (kind: BusTripItemKind) =>
    items.filter((item) => item.kind === kind);
  const road: RoadItem[] = [];
  let id = 0;
  const end = config.durationSeconds - TAIL_SECONDS;
  for (let t = LEAD_IN_SECONDS; t < end;) {
    const d = distanceAt(config, t);
    // At most two items per row, so one lane is always clear.
    const lanes = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(roll() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
    const count = roll() < config.doubleRowChance ? 2 : 1;
    for (const lane of lanes.slice(0, count)) {
      const pool = byKind(pickKind(config, roll()));
      const item = pool[Math.floor(roll() * pool.length)];
      if (item)
        road.push({
          id: ++id,
          itemId: item.id,
          kind: item.kind,
          lane,
          d,
          taken: false,
        });
    }
    const gap = lerp(
      config.startGap,
      config.endGap,
      t / config.durationSeconds,
    );
    t += gap * (0.85 + roll() * 0.3);
  }
  return {
    time: 0,
    distance: 0,
    busX: 1,
    targetLane: 1,
    stun: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    tally: { food: 0, "wrong-food": 0, trash: 0, obstacle: 0 },
    items: road,
    status: "driving",
    events: [],
  };
}

export function steer(state: RoadState, direction: -1 | 1): RoadState {
  return setLane(state, state.targetLane + direction);
}

export function setLane(state: RoadState, lane: number): RoadState {
  const targetLane = Math.min(LANE_COUNT - 1, Math.max(0, Math.round(lane)));
  return targetLane === state.targetLane ? state : { ...state, targetLane };
}

/** Screen y of an item; on screen while between about -10 and 110. */
export function roadItemY(item: RoadItem, state: RoadState) {
  return BUS_Y - (item.d - state.distance);
}

export function stepRoad(
  config: BusTripRoadConfig,
  state: RoadState,
  seconds: number,
): RoadState {
  const s: RoadState = { ...state, events: [] };
  if (s.status === "finished") return s;
  // Long frames (a background tab) must not skip past items.
  const dt = Math.min(Math.max(0, seconds), 0.1);
  s.time = Math.min(config.durationSeconds, s.time + dt);
  const speed = speedAt(config, s.time) * (s.stun > 0 ? config.stunFactor : 1);
  s.stun = Math.max(0, s.stun - dt);
  s.distance += speed * dt;
  const delta = s.targetLane - s.busX;
  s.busX += Math.sign(delta) * Math.min(Math.abs(delta), LANE_SPEED * dt);

  s.items = s.items.map((item) => {
    if (
      item.taken ||
      Math.abs(item.d - s.distance) > BUS_HALF ||
      Math.abs(item.lane - s.busX) >= 0.5
    )
      return item;
    let points = config.points[item.kind];
    if (item.kind === "food") {
      s.streak += 1;
      s.bestStreak = Math.max(s.bestStreak, s.streak);
      points +=
        config.streakBonus * Math.min(s.streak - 1, config.maxStreakBonus);
    } else {
      s.streak = 0;
      if (item.kind === "obstacle") s.stun = config.stunSeconds;
    }
    s.score += points;
    s.tally = { ...s.tally, [item.kind]: s.tally[item.kind] + 1 };
    s.events.push({
      kind: "collect",
      item: item.kind,
      itemId: item.itemId,
      points,
      streak: s.streak,
    });
    return { ...item, taken: true };
  });

  if (s.time >= config.durationSeconds) {
    s.status = "finished";
    s.events.push({ kind: "finished" });
  }
  return s;
}
