import type { TileKind } from "@/types/ranger";
import type {
  AreaDefinition,
  AreaId,
  AreaProp,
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
const GARDEN_TREES = [
  "dao-cu_dua-1",
  "dao-cu_dua-2",
  "dao-cu_chuoi",
  "dao-cu_cay-vuon",
  "dao-cu_cay-xoai",
] as const;

const hyacinth = (x: number, y: number, width = 1.1): AreaProp => ({
  sprite: "dao-cu_luc-binh",
  at: { x, y },
  width,
  flat: true,
});

const NHA_NGOAI: AreaDefinition = {
  id: "nha-ngoai",
  building: "house",
  field: "dong-nang",
  trees: GARDEN_TREES,
  props: [
    { sprite: "dao-cu_ghe", at: { x: 11.8, y: 14.3 }, width: 4 },
    hyacinth(4.5, 14.3),
    hyacinth(17.5, 14.6, 1.2),
    hyacinth(22.5, 13.9),
    hyacinth(24.2, 15.3, 1),
    { sprite: "dao-cu_chai-cui", at: { x: 2, y: 2.9 }, width: 1.9, solid: 0.6 },
    { sprite: "dao-cu_lu", at: { x: 11.5, y: 4.4 }, width: 0.8, solid: 0.35 },
    {
      sprite: "dao-cu_chau-hoa-1",
      at: { x: 11.4, y: 5.4 },
      width: 0.8,
      solid: 0.3,
    },
    {
      sprite: "dao-cu_chau-hoa-2",
      at: { x: 2.4, y: 5.9 },
      width: 0.8,
      solid: 0.3,
    },
    {
      sprite: "dao-cu_chong-tre",
      at: { x: 4, y: 7.6 },
      width: 1.8,
      solid: 0.55,
    },
    { sprite: "dao-cu_day-phoi", at: { x: 3.6, y: 9.4 }, width: 2.2 },
    { sprite: "dao-cu_gian-bau", at: { x: 11.8, y: 11.5 }, width: 2.4 },
    {
      sprite: "dao-cu_bui-hoa",
      at: { x: 5.2, y: 11.3 },
      width: 1,
      solid: 0.35,
    },
    // Reeds at the pond's corner, where the jacana hides.
    { sprite: "dao-cu_bui-co-1", at: { x: 21.6, y: 2.6 }, width: 1 },
    { sprite: "dao-cu_bui-co-2", at: { x: 22.7, y: 3.7 }, width: 1.1 },
  ],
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
  field: "ruong-lua",
  trees: GARDEN_TREES.slice(0, 4),
  props: [
    {
      sprite: "dao-cu_dong-rom",
      at: { x: 1.8, y: 6.4 },
      width: 1.2,
      solid: 0.45,
    },
    { sprite: "dao-cu_bo-lua", at: { x: 2.5, y: 7.6 }, width: 0.9 },
    { sprite: "dao-cu_lo", at: { x: 6.7, y: 4.6 }, width: 0.6, solid: 0.25 },
    { sprite: "dao-cu_gio", at: { x: 7.4, y: 5 }, width: 0.6 },
    hyacinth(15.5, 16.6),
    hyacinth(21.5, 17),
    hyacinth(26.5, 16.5),
  ],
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
  building: "station",
  field: "dong-nang",
  props: [
    { sprite: "dao-cu_lu", at: { x: 2.2, y: 5.4 }, width: 0.8, solid: 0.35 },
    { sprite: "dao-cu_thung", at: { x: 2.6, y: 6.5 }, width: 0.55 },
    hyacinth(11.5, 18.6),
    hyacinth(19.5, 18.9, 1.2),
    hyacinth(27.5, 18.5),
    hyacinth(31.5, 19.2, 1),
  ],
  nest: { at: { x: 28.5, y: 4.2 }, ring: 3 },
  // The power line along the canal, where the crane was hurt.
  poles: [
    { x: 13.5, y: 17.4 },
    { x: 18.5, y: 17.4 },
    { x: 23.5, y: 17.4 },
    { x: 28.5, y: 17.4 },
  ],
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
    // Below the porch hammock painted on the house (HAMMOCK_ART).
    at: { x: 8.24, y: 5.25 },
    look: "ongHammock",
    verb: "talk",
    solid: 0.6,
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
    // She carries the crane out to the release site.
    until: "q4-right-spot",
  },
  {
    // The injured crane in its pen behind the station.
    id: "cranePen",
    area: "dong-nang",
    at: { x: 8.8, y: 3.6 },
    look: "pen",
    verb: "inspect",
    solid: 0.7,
    note: true,
    after: "q3-tu",
    until: "q4-right-spot",
  },
  // Three release sites; two are near the power line.
  ...(
    [
      [1, 21.5, 16.1],
      [2, 28.5, 15.9],
      [3, 16.5, 12.4],
    ] as const
  ).map(([n, x, y]): WorldThing => ({
    id: `spot-${n}`,
    area: "dong-nang",
    at: { x, y },
    look: "spot",
    verb: "inspect",
    // With nets still up, the site only says what it is.
    note: true,
    // No "!" on any: picking the site away from the power line is the test.
    secret: true,
    after: "q4-crane",
    until: "q4-right-spot",
  })),
  {
    id: "cage",
    area: "dong-nang",
    at: { x: 16.5, y: 12.2 },
    look: "cage",
    verb: "open",
    solid: 0.6,
    after: "q4-right-spot",
  },
  {
    id: "chiMaiField",
    area: "dong-nang",
    at: { x: 14.9, y: 12.9 },
    look: "chiMai",
    verb: "talk",
    solid: 0.45,
    person: true,
    after: "q4-right-spot",
  },
  {
    // With his new job, chú Tư paddled everyone and the cage out here.
    id: "chuTuBoat",
    area: "dong-nang",
    at: { x: 16.6, y: 17.5 },
    look: "tuBoat",
    verb: "talk",
    note: true,
    flag: "tu.newJob",
    after: "q4-right-spot",
  },
  {
    // Without it, he watches from far off on the dike, then leaves.
    id: "chuTuFar",
    area: "dong-nang",
    at: { x: 32.5, y: 9.5 },
    look: "chuTu",
    verb: "talk",
    withoutFlag: "tu.newJob",
    after: "q4-release",
    until: "q4-dance",
  },
  {
    // After the chapter, he takes visitors along the canal past the garden.
    id: "chuTuPass",
    area: "nha-ngoai",
    // On the bank: the boat is drawn out on the canal just below.
    at: { x: 12, y: 12.7 },
    look: "tuBoat",
    verb: "talk",
    flag: "tu.newJob",
    after: "end",
    // Clear of the jetty (x 7–8).
    drift: { from: 10.5, to: 23, seconds: 22 },
  },
  {
    // The pair, reunited, dancing just past the open cage.
    id: "dance",
    area: "dong-nang",
    at: { x: 18.4, y: 13.4 },
    look: "dance",
    verb: "snap",
    solid: 0.9,
    after: "q4-release",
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

/** The scene of photo beats that only file a photo (it has no lines). */
export const SNAP_SCENE = "snap";

/**
 * Chapter 1: the opening, quests 1–4 and the ending at ông's hammock.
 * Order matters: the first open beat that is not optional is the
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
    // Out on the lily pads (patch 0), not hiding in the reeds.
    trigger: { kind: "photo", species: "ga-loi-nuoc-an-do", patch: 0 },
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
    id: "q4-crane",
    area: "dong-nang",
    scene: "q4-crane",
    trigger: { kind: "use", thing: "chiMai" },
    requires: ["q3-tu"],
  },
  {
    // The lone crane calling for its mate, out in the meadow.
    id: "q4-calling",
    area: "dong-nang",
    scene: "q4-calling",
    trigger: { kind: "photo", species: "seu-dau-do" },
    requires: ["q4-crane"],
  },
  {
    // Nets are gone and cô Ba sprays less, so: pick a release site.
    id: "q4-right-spot",
    area: "dong-nang",
    scene: "q4-right-spot",
    trigger: { kind: "use", thing: "spot-3" },
    requires: ["q4-calling"],
    // The fields must really be clear of nets (the swamphen's came down in q3).
    needs: ["net-1", "net-3"],
  },
  {
    id: "q4-release",
    area: "dong-nang",
    scene: "q4-release",
    trigger: { kind: "use", thing: "cage" },
    requires: ["q4-right-spot"],
  },
  {
    id: "q4-dance",
    area: "dong-nang",
    scene: "q4-dance",
    trigger: { kind: "use", thing: "dance" },
    requires: ["q4-release"],
  },
  {
    id: "end",
    area: "nha-ngoai",
    scene: "end",
    trigger: { kind: "use", thing: "ongNgoai" },
    requires: ["q4-dance"],
  },
  ...(["spot-1", "spot-2"] as const).map((spot): Beat => ({
    id: `q4-wrong-${spot}`,
    area: "dong-nang",
    scene: "q4-wrong-spot",
    trigger: { kind: "use", thing: spot },
    requires: ["q4-calling"],
    optional: true,
    repeat: true,
    until: "q4-right-spot",
  })),
  {
    // Once its first photo is in, the crane is seen digging up sedge tubers.
    id: "q4-digging",
    area: "dong-nang",
    scene: "q4-digging",
    trigger: { kind: "photo", species: "seu-dau-do" },
    requires: ["q4-calling"],
    optional: true,
    until: "q4-release",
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
    // Perched on the nesting trees: "Đậu trên cây gần nước".
    trigger: { kind: "photo", species: "bo-nong-chan-xam", patch: 0 },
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
  // More photos for the notebook (section 6). No dialogue: the "snap"
  // scene is empty, so the photo is filed with a notice.
  photo("p-co-oc-common", "ruong-co-ba", "co-oc", ["q1-photo"]),
  // Back on the bank in the reeds: "Đứng trên bờ ao".
  photo("p-ga-loi-common", "nha-ngoai", "ga-loi-nuoc-an-do", ["q2-snap"], 1),
  // Wading in the lake, feeling for food in the muddy water.
  photo(
    "p-giang-sen-behaviour",
    "dong-nang",
    "giang-sen",
    ["q3-snap-giang-sen"],
    0,
  ),
  // Wild swamphens in the sedge, once the rescued one is safe.
  photo("p-trich-co-common", "dong-nang", "trich-co", ["q3-station"]),
  // Out on the lake: scooping fish with the pouch, then the whole group
  // driving fish together. The second is lost if the nests were disturbed.
  photo(
    "p-bo-nong-behaviour",
    "dong-nang",
    "bo-nong-chan-xam",
    ["q3-snap-bo-nong"],
    1,
  ),
  {
    ...photo(
      "p-bo-nong-moment",
      "dong-nang",
      "bo-nong-chan-xam",
      ["p-bo-nong-behaviour"],
      1,
    ),
    without: "nest.disturbed",
  },
];

/** A side beat for one more photo of a species, filed without dialogue. */
function photo(
  id: string,
  area: AreaId,
  species: string,
  requires: readonly string[],
  patch?: number,
): Beat {
  return {
    id,
    area,
    scene: SNAP_SCENE,
    trigger: {
      kind: "photo",
      species,
      ...(patch === undefined ? {} : { patch }),
    },
    requires,
    optional: true,
  };
}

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
  open: 0.8,
  snap: 1,
  photo: 1,
} as const;

/**
 * Út's running speed in tiles per second (a bit brisker than M1's ranger,
 * `PLAYER.speed` 4.2); sneaking scales it down by the input pace.
 */
export const WALK_SPEED = 4.8;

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
    // Every so often the group flies out to fish on the lake by itself.
    roamAfter: 18,
    perch: { patch: 0, height: 1.5 },
    nesting: true,
  },
  {
    // Wild swamphens feeding in the sedge by the lake (after the rescue).
    id: "trich-co",
    area: "dong-nang",
    slug: "trich-co",
    size: 2,
    patches: [
      { x: 21.5, y: 6.3, width: 3, height: 1.2 },
      { x: 10.6, y: 6.6, width: 2.4, height: 1.2 },
    ],
    walkSpeed: 0.3,
    fleeSpeed: 3,
    homeAfter: 8,
    runs: true,
    after: "q3-station",
  },
  {
    // The crane whose mate is in the station: alone in the meadow, calling.
    id: "seu",
    area: "dong-nang",
    slug: "seu-dau-do",
    size: 1,
    patches: [
      { x: 18.6, y: 10.8, width: 4.4, height: 2 },
      { x: 10.5, y: 13.2, width: 3.5, height: 2.2 },
    ],
    walkSpeed: 0.25,
    fleeSpeed: 4,
    homeAfter: 8,
    after: "q4-crane",
    until: "q4-release",
    calls: true,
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
