import type { TileKind } from "@/types/ranger";
import type {
  AreaDefinition,
  AreaId,
  Beat,
  Rect,
  WorldThing,
} from "@/types/so-tay";

/**
 * The walkable world of chapter 1 (docs/so-tay-cua-ngoai-chuong-1.md,
 * sections 3 and 9). Maps are text, one character per tile:
 *
 *   .  grass             ,  rice paddy or sedge (walkable)
 *   T  trees             ~  canal or pond (blocked)
 *   :  dirt path, dike   b  jetty
 *   H  house or hut      P  start
 *
 * Positions are in tiles; things stand at their feet.
 */
export const AREA_TILES: Readonly<Record<string, TileKind>> = {
  ".": "grass",
  ",": "sedge",
  T: "tree",
  "~": "water",
  ":": "path",
  b: "bridge",
  H: "station",
  P: "path",
};

/** Area A: ông ngoại's house, the porch hammock and the jetty Út lands at. */
const NHA_NGOAI: AreaDefinition = {
  id: "nha-ngoai",
  building: "house",
  rows: [
    "TTTTTTTTTTTTTTTTTTTTTTTTTT",
    "T..T.....T......T....T...T",
    "T...HHHHHHH..........,,..T",
    "T...HHHHHHH....::::..,,,.T",
    "T...HHHHHHH...::::::..,..T",
    "T...:::::::...::::::.....T",
    "T......:.......::::......T",
    "T......:.................T",
    "T......:.................:",
    "T......:::::::::::::::::::",
    "T......:.................:",
    "T......:........T........T",
    "T......P.......TT..,,....T",
    "T~~~~~~bb~~~~~~~~~~~~~~~~T",
    "T~~~~~~bb~~~~~~~~~~~~~~~~T",
    "T~~~~~~~~~~~~~~~~~~~~~~~~T",
  ],
  exits: [
    {
      rect: { x: 25, y: 8, width: 1, height: 3 },
      to: "ruong-co-ba",
      arrive: { x: 2.5, y: 9.5 },
      requires: "intro-notebook",
    },
  ],
};

/** Area B: cô Ba's flooded rice fields, split by dikes, with a field hut. */
const RUONG_CO_BA: AreaDefinition = {
  id: "ruong-co-ba",
  building: "hut",
  rows: [
    "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
    "T..T.....:,,,,,,,,:,,,,,,,,,,T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T..HHH...:,,,,,,,,:,,,,,,,,,,T",
    "T..HHH...:,,,,,,,,:,,,,,,,,,,T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T........::::::::::::::::::::T",
    ":P:::::::::::::::::::::::::::T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T..,,....:,,,,,,,,:,,,,,,,,,,T",
    "T.,,,,...:,,,,,,,,:,,,,,,,,,,T",
    "T..,,....:,,,,,,,,:,,,,,,,,,,T",
    "T........:,,,,,,,,:,,,,,,,,,,T",
    "T.....T..:,,,,,,,,:,,,,,,,,,,T",
    "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~T",
    "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~T",
  ],
  exits: [
    {
      rect: { x: 0, y: 9, width: 1, height: 1 },
      to: "nha-ngoai",
      arrive: { x: 23.5, y: 9.5 },
    },
  ],
};

export const AREAS: Readonly<Record<AreaId, AreaDefinition>> = {
  "nha-ngoai": NHA_NGOAI,
  "ruong-co-ba": RUONG_CO_BA,
};

export const THINGS: readonly WorldThing[] = [
  {
    id: "ongNgoai",
    area: "nha-ngoai",
    at: { x: 9.4, y: 5.9 },
    look: "ongHammock",
    verb: "talk",
    solid: 0.9,
    person: true,
  },
  {
    id: "attic",
    area: "nha-ngoai",
    at: { x: 3.5, y: 4.85 },
    look: "attic",
    verb: "climb",
  },
  {
    id: "coBa",
    area: "ruong-co-ba",
    at: { x: 6.5, y: 7.9 },
    look: "coBa",
    verb: "talk",
    solid: 0.45,
    person: true,
  },
  {
    id: "shells",
    area: "ruong-co-ba",
    at: { x: 7.6, y: 10.9 },
    look: "shells",
    verb: "inspect",
  },
];

/**
 * Chapter 1 so far: the opening and quest 1, then ông's story about the
 * pond (quest 2 starts there). Order matters: the first open beat is the
 * goal on screen.
 */
export const CHAPTER_1_BEATS: readonly Beat[] = [
  {
    id: "intro-arrival",
    area: "nha-ngoai",
    scene: "intro-arrival",
    trigger: { kind: "arrive" },
  },
  {
    id: "intro-notebook",
    area: "nha-ngoai",
    scene: "intro-notebook",
    trigger: { kind: "use", thing: "attic" },
    requires: ["intro-arrival"],
  },
  {
    id: "q1-meet",
    area: "ruong-co-ba",
    scene: "q1-meet",
    trigger: { kind: "use", thing: "coBa" },
    requires: ["intro-notebook"],
  },
  {
    id: "q1-shells",
    area: "ruong-co-ba",
    scene: "q1-shells",
    trigger: { kind: "use", thing: "shells" },
    requires: ["q1-meet"],
  },
  {
    id: "q1-photo",
    area: "ruong-co-ba",
    scene: "q1-photo",
    trigger: { kind: "photo" },
    requires: ["q1-shells"],
  },
  {
    id: "q1-persuade",
    area: "ruong-co-ba",
    scene: "q1-persuade",
    trigger: { kind: "use", thing: "coBa" },
    requires: ["q1-photo"],
  },
  {
    id: "q2-pond",
    area: "nha-ngoai",
    scene: "q2-pond",
    trigger: { kind: "use", thing: "ongNgoai" },
    requires: ["q1-persuade"],
  },
];

/** Edi, the notebook's spirit, walks with Út once this beat is done. */
export const EDI_JOINS_AFTER = "intro-notebook";

/** Seconds the action button is held for each kind of target. */
export const HOLD_SECONDS = {
  talk: 0,
  inspect: 0.6,
  climb: 0.6,
  photo: 1,
} as const;

/** Tiles from a thing (past its `solid` edge) the action button reaches. */
export const USE_REACH = 1.2;

/**
 * The cò ốc flock in cô Ba's fields. It feeds in one paddy; a running
 * player sends it flying to the other, and a quiet one finds it calm
 * enough to photograph mid-meal.
 */
export const FLOCK = {
  area: "ruong-co-ba" as AreaId,
  slug: "co-oc",
  size: 5,
  patches: [
    { x: 10.4, y: 1.5, width: 7.2, height: 5.8 },
    { x: 19.4, y: 10.5, width: 9.2, height: 5 },
  ] satisfies Rect[],
  walkSpeed: 0.5,
  flySpeed: 6.5,
};
