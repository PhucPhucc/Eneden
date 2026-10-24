import type { TileKind } from "@/types/ranger";
import type {
  AreaDefinition,
  AreaId,
  Beat,
  EscortConfig,
  FlockConfig,
  WorldThing,
} from "@/types/so-tay";

/**
 * The walkable world of chapter 1 (docs/so-tay-cua-ngoai-chuong-1.md,
 * sections 3 and 9). Maps are text, one character per tile:
 *
 *   .  grass             ,  rice paddy or sedge (walkable)
 *   T  trees             ~  canal or pond (blocked)
 *   :  dirt path, dike   b  jetty
 *   H  house, hut or station   P  start (in the attic: the hatch)
 *   =  plank floor       W  wall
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
  "=": "floor",
  W: "wall",
};

/**
 * Area A: ông ngoại's house, the porch hammock, the jetty Út lands at and
 * the murky pond quest 2 brings back to life.
 */
const NHA_NGOAI: AreaDefinition = {
  id: "nha-ngoai",
  building: "house",
  pond: { x: 14, y: 3, width: 6, height: 4 },
  rows: [
    "TTTTTTTTTTTTTTTTTTTTTTTTTT",
    "T..T.....T......T....T...T",
    "T...HHHHHHH..........,,..T",
    "T...HHHHHHH....~~~~..,,,.T",
    "T...HHHHHHH...~~~~~~..,..T",
    "T...:::::::...~~~~~~.....T",
    "T......:.......~~~~......T",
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
      requires: "intro-grandpa",
    },
  ],
};

/**
 * The attic over the house: dusty, lit by one window. The notebook is in
 * the chest; the shelf and the crates hold other things of ông's.
 */
const GAC_XEP: AreaDefinition = {
  id: "gac-xep",
  indoor: true,
  rows: [
    "WWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWW",
    "W============W",
    "W============W",
    "W============W",
    "W============W",
    "W============W",
    "W=====P======W",
    "WWWWWWWWWWWWWW",
  ],
  exits: [],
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
    ":P::::::::::::::::::::::::::::",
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
    {
      rect: { x: 29, y: 9, width: 1, height: 1 },
      to: "dong-nang",
      arrive: { x: 2.5, y: 9.5 },
      requires: "q2-photo",
    },
  ],
};

/**
 * Area C: the Tràm Chim sedge meadow. The ranger station by the entrance,
 * a shallow lake, the nesting trees with their limit ring, cajuput along
 * the canal where a sampan is tied.
 */
const DONG_NANG: AreaDefinition = {
  id: "dong-nang",
  building: "hut",
  nest: { at: { x: 28.5, y: 4.2 }, ring: 3 },
  rows: [
    "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
    "T.........,,,,,,,,,,,,,,,,,,,,,,,T",
    "T..HHHHH..,,,,,,,,,,,,,,,,,,,,,,,T",
    "T..HHHHH..,,,,~~~~~~~,,,,,,TTT,,,T",
    "T..HHHHH..,,,~~~~~~~~~,,,,,TTT,,,T",
    "T....:....,,,~~~~~~~~~,,,,,,,,,,,T",
    "T....:....,,,,~~~~~~~,,,,,,,,,,,,T",
    "T....:....,,,,,,,,,,,,,,,,,,,,,,,T",
    "T....:...T,,,,,,,,,,,,,,,,,,,,,,,T",
    ":P::::::::::::::::::::::::::,,,,,T",
    "T........,,,,,,,,,,,,,,,,,,,,,,,,T",
    "T..T.....,,,,,,,,,,,,,,,,,,,,,,,,T",
    "T.TT.....,,,,,,,,,,,,,,,,,,,,,TT,T",
    "T........,,,,,,,,,,,,,,,,,,,,,TTTT",
    "T........,,,,,,,,,,,,,,,,,,,,,,TTT",
    "T..T.....,,,,,,,,,,,,,,,,,,,,,,,TT",
    "TT.......,,,,,,,,,,,,,,,,,,,,,,,,T",
    "TTT..T...,,,,,,,,,,,,,,,,,,,,,,,,T",
    "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T",
    "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T",
  ],
  exits: [
    {
      rect: { x: 0, y: 9, width: 1, height: 1 },
      to: "ruong-co-ba",
      arrive: { x: 27.5, y: 9.5 },
    },
  ],
};

export const AREAS: Readonly<Record<AreaId, AreaDefinition>> = {
  "nha-ngoai": NHA_NGOAI,
  "gac-xep": GAC_XEP,
  "ruong-co-ba": RUONG_CO_BA,
  "dong-nang": DONG_NANG,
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
    leadsTo: {
      area: "gac-xep",
      arrive: { x: 6.5, y: 6.7 },
      requires: "intro-arrival",
    },
  },
  {
    id: "hatch",
    area: "gac-xep",
    at: { x: 6.5, y: 7.6 },
    look: "hatch",
    verb: "climbDown",
    leadsTo: { area: "nha-ngoai", arrive: { x: 3.5, y: 6 } },
  },
  {
    id: "window",
    area: "gac-xep",
    at: { x: 7.5, y: 2.25 },
    look: "window",
    verb: "inspect",
    note: true,
  },
  {
    id: "shelf",
    area: "gac-xep",
    at: { x: 3, y: 2.7 },
    look: "shelf",
    verb: "search",
    solid: 0.6,
    note: true,
  },
  {
    id: "crates",
    area: "gac-xep",
    at: { x: 11, y: 3.6 },
    look: "crates",
    verb: "search",
    solid: 0.7,
    note: true,
  },
  {
    id: "chest",
    area: "gac-xep",
    at: { x: 2.4, y: 6.3 },
    look: "chest",
    verb: "search",
    solid: 0.55,
    note: true,
    secret: true,
  },
  // Pond plots on the bank; their leaves float at `pad` once planted.
  {
    id: "plot-1",
    area: "nha-ngoai",
    at: { x: 14.5, y: 2.6 },
    look: "plot",
    verb: "plant",
    plant: "sung",
    pad: { x: 15.7, y: 3.7 },
  },
  {
    id: "plot-2",
    area: "nha-ngoai",
    at: { x: 20.5, y: 4.6 },
    look: "plot",
    verb: "plant",
    plant: "sen",
    pad: { x: 18.9, y: 4.6 },
  },
  {
    id: "plot-3",
    area: "nha-ngoai",
    at: { x: 13.5, y: 5.6 },
    look: "plot",
    verb: "plant",
    plant: "sen",
    pad: { x: 14.8, y: 5.4 },
  },
  {
    id: "plot-4",
    area: "nha-ngoai",
    at: { x: 17.5, y: 7.6 },
    look: "plot",
    verb: "plant",
    plant: "sung",
    pad: { x: 17.2, y: 6.4 },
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
  // Water lily and lotus clumps on the canal bank: one seedling each.
  ...(
    [
      [1, 2.5, "sung"],
      [2, 4.5, "sen"],
      [3, 7.5, "sung"],
      [4, 11.5, "sen"],
    ] as const
  ).map(([n, x, plant]): WorldThing => ({
    id: `seedling-${n}`,
    area: "ruong-co-ba",
    at: { x, y: 15.75 },
    look: "seedling",
    verb: "pick",
    plant,
  })),
  {
    id: "chiMai",
    area: "dong-nang",
    at: { x: 6.6, y: 5.7 },
    look: "chiMai",
    verb: "talk",
    solid: 0.45,
    person: true,
  },
  // Fine nylon bird nets in the sedge: seen only up close. The swamphen
  // is caught in the second, which the dike leads past after the first.
  {
    id: "net-1",
    area: "dong-nang",
    at: { x: 12.5, y: 11.6 },
    look: "net",
    verb: "untangle",
    solid: 0.8,
    task: { after: "q3-arrive" },
    secret: true,
    lurk: 2.6,
  },
  {
    id: "net-2",
    area: "dong-nang",
    at: { x: 20.5, y: 14.2 },
    look: "net",
    verb: "untangle",
    solid: 0.8,
    secret: true,
    lurk: 2.6,
    caught: "trich-co",
  },
  {
    id: "net-3",
    area: "dong-nang",
    at: { x: 24.5, y: 6.6 },
    look: "net",
    verb: "untangle",
    solid: 0.8,
    task: { after: "q3-arrive" },
    secret: true,
    lurk: 2.6,
  },
  {
    id: "boat",
    area: "dong-nang",
    at: { x: 6.5, y: 17.55 },
    look: "boat",
    verb: "inspect",
    solid: 0.6,
    note: true,
    until: "q3-tu",
  },
  {
    id: "chuTu",
    area: "dong-nang",
    at: { x: 9.5, y: 16.6 },
    look: "chuTu",
    verb: "talk",
    solid: 0.45,
    after: "q3-boat",
    until: "q3-tu",
  },
];

/**
 * Chapter 1 so far: the opening, quests 1–2 and quest 3 in the sedge
 * meadow. Order matters: the first open beat that is not optional is the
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
    area: "gac-xep",
    scene: "intro-notebook",
    trigger: { kind: "use", thing: "chest" },
    requires: ["intro-arrival"],
  },
  {
    id: "intro-grandpa",
    area: "nha-ngoai",
    scene: "intro-grandpa",
    trigger: { kind: "use", thing: "ongNgoai" },
    requires: ["intro-notebook"],
  },
  {
    id: "q1-meet",
    area: "ruong-co-ba",
    scene: "q1-meet",
    trigger: { kind: "use", thing: "coBa" },
    requires: ["intro-grandpa"],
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
    trigger: { kind: "photo", species: "co-oc" },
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
  {
    id: "q2-plant",
    area: "nha-ngoai",
    scene: "q2-wait",
    trigger: { kind: "tasks", tasks: ["plot-1", "plot-2", "plot-3", "plot-4"] },
    requires: ["q2-pond"],
  },
  {
    id: "q2-jacana",
    area: "nha-ngoai",
    scene: "q2-jacana",
    trigger: { kind: "wait", at: { x: 17, y: 5 }, radius: 4.5, seconds: 6 },
    requires: ["q2-plant"],
  },
  {
    id: "q2-snap",
    area: "nha-ngoai",
    scene: "q2-snap",
    trigger: { kind: "photo", species: "ga-loi-nuoc-an-do" },
    requires: ["q2-jacana"],
  },
  {
    id: "q2-photo",
    area: "nha-ngoai",
    scene: "q2-photo",
    trigger: { kind: "use", thing: "ongNgoai" },
    requires: ["q2-snap"],
  },
  {
    id: "q3-arrive",
    area: "dong-nang",
    scene: "q3-arrive",
    trigger: { kind: "arrive" },
    requires: ["q2-photo"],
  },
  {
    id: "q3-net",
    area: "dong-nang",
    scene: "q3-net",
    trigger: { kind: "use", thing: "net-2" },
    requires: ["q3-arrive"],
  },
  {
    // Chị Mai takes the swamphen in; feeding it is a choice in her scene.
    id: "q3-station",
    area: "dong-nang",
    scene: "q3-station",
    trigger: { kind: "use", thing: "chiMai" },
    requires: ["q3-net"],
  },
  {
    id: "q3-boat",
    area: "dong-nang",
    scene: "q3-boat",
    trigger: { kind: "use", thing: "boat" },
    requires: ["q3-station"],
  },
  {
    // Chú Tư wades out of the sedge as soon as Út has looked in the boat.
    id: "q3-tu",
    area: "dong-nang",
    scene: "q3-tu",
    trigger: { kind: "arrive" },
    requires: ["q3-boat"],
  },
  {
    id: "q3-nest-warning",
    area: "dong-nang",
    scene: "q3-nest-warning",
    trigger: { kind: "near", at: { x: 28.5, y: 4.2 }, radius: 5.5 },
    requires: ["q3-arrive"],
    optional: true,
  },
  {
    id: "q3-snap-bo-nong",
    area: "dong-nang",
    scene: "q3-snap-bo-nong",
    trigger: { kind: "photo", species: "bo-nong-chan-xam" },
    requires: ["q3-arrive"],
    optional: true,
  },
  {
    id: "q3-snap-giang-sen",
    area: "dong-nang",
    scene: "q3-snap-giang-sen",
    trigger: { kind: "photo", species: "giang-sen" },
    requires: ["q3-arrive"],
    optional: true,
  },
];

/** The swamphen freed from the net walks behind Út to chị Mai. */
export const ESCORT: EscortConfig = {
  slug: "trich-co",
  after: "q3-net",
  until: "q3-station",
};

/** Seedlings are pulled in quest 2, while this beat is the open one. */
export const PLANTING_BEAT = "q2-plant";

/** Edi, the notebook's spirit, walks with Út once this beat is done. */
export const EDI_JOINS_AFTER = "intro-notebook";

/** Seconds the action button is held for each kind of target. */
export const HOLD_SECONDS = {
  talk: 0,
  inspect: 0.6,
  search: 0.8,
  climb: 0.6,
  climbDown: 0.6,
  pick: 0.7,
  plant: 0.9,
  untangle: 1.2,
  photo: 1,
} as const;

/** Tiles from a thing (past its `solid` edge) the action button reaches. */
export const USE_REACH = 1.2;

/**
 * Birds in the world. The cò ốc feed in one paddy; a running player sends
 * them flying to the other, a quiet one finds them calm enough to
 * photograph mid-meal, and after a calm spell they fly back. The jacana
 * hides in the reeds until the planted pond and a patient wait bring it
 * out onto the lily pads.
 */
export const FLOCKS: readonly FlockConfig[] = [
  {
    id: "co-oc",
    area: "ruong-co-ba",
    slug: "co-oc",
    size: 5,
    patches: [
      { x: 10.4, y: 1.5, width: 7.2, height: 5.8 },
      { x: 19.4, y: 10.5, width: 9.2, height: 5 },
    ],
    walkSpeed: 0.5,
    fleeSpeed: 6.5,
    homeAfter: 8,
  },
  {
    id: "ga-loi-nuoc",
    area: "nha-ngoai",
    slug: "ga-loi-nuoc-an-do",
    size: 1,
    patches: [
      // On the lily pads, then the reeds at the pond's corner.
      { x: 14.8, y: 3.4, width: 4.4, height: 2.9 },
      { x: 21.2, y: 2.5, width: 1.8, height: 1.6 },
    ],
    walkSpeed: 0.35,
    fleeSpeed: 2.4,
    onWater: true,
    homeAfter: 5,
    startPatch: 1,
    heldUntil: "q2-jacana",
    photoPatch: 0,
    after: "q2-plant",
    runs: true,
  },
  {
    // Perched on the nesting trees; scared off, they swim on the lake.
    id: "bo-nong",
    area: "dong-nang",
    slug: "bo-nong-chan-xam",
    size: 3,
    patches: [
      { x: 27.3, y: 3.4, width: 2.4, height: 1.2 },
      { x: 14.6, y: 4.1, width: 6, height: 1.6 },
    ],
    walkSpeed: 0.15,
    fleeSpeed: 5,
    onWater: true,
    homeAfter: 14,
    perch: { patch: 0, height: 1.5 },
    nesting: true,
  },
  {
    // Wading in the shallow lake; startled, they fly over the sedge.
    id: "giang-sen",
    area: "dong-nang",
    slug: "giang-sen",
    size: 2,
    patches: [
      { x: 14.4, y: 3.6, width: 6.2, height: 2.6 },
      { x: 22, y: 15, width: 6, height: 2 },
    ],
    walkSpeed: 0.3,
    fleeSpeed: 5.5,
    onWater: true,
    homeAfter: 9,
  },
];

/** The wait beat calls the jacana out of the reeds at this much progress. */
export const WAIT_CALLS_FLOCK = 0.6;
