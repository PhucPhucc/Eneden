/**
 * Script types for "Sổ Tay Của Ngoại" (docs/so-tay-cua-ngoai-chuong-1.md).
 * A chapter is a set of scenes; a scene is a list of steps the dialogue
 * runner walks through (src/lib/so-tay-dialogue.ts). Words live in
 * `messages/{vi,en}/game/so-tay`, keyed by the same line ids.
 */

/** People with portraits. */
export type Speaker = "ut" | "ongNgoai" | "edi" | "coBa" | "chuTu" | "chiMai";

/**
 * Who a line belongs to: a person, a page of the notebook, stage narration,
 * or the "in real life" card that closes a chapter.
 */
export type Voice = Speaker | "notebook" | "narration" | "fact";

/** Portrait names, matching the art files (`ong-ngoai_nghen.webp`, …). */
export type Expression =
  | "vui"
  | "met"
  | "soc"
  | "ha-hoc"
  | "hoang"
  | "hon-ho"
  | "cuoi"
  | "ke-chuyen"
  | "tram-ngam"
  | "nghen"
  | "cuoi-lon"
  | "nguong"
  | "gian"
  | "kho-chiu"
  | "ngac-nhien"
  | "giat-minh"
  | "xau-ho"
  | "nho-lai"
  | "khoc"
  | "cuoi-meo"
  | "vay-tay"
  | "nghiem"
  | "cuoi-mat-do"
  | "buon"
  | "thi-tham"
  | "quyet-tam"
  | "run"
  | "hao-hung"
  | "phan-khich"
  | "hanh-phuc";

/** Story flags; see the flag table in the chapter doc. */
export type StoryFlag =
  | "coBa.lessSpray"
  | "tu.reported"
  | "tu.newJob"
  | "tu.ignoredOnce"
  | "nest.disturbed";

export interface LineStep {
  /** Line id inside the chapter, e.g. "q3.C5" → `soTay.c1.q3.C5`. */
  line: string;
  by: Voice;
  face?: Expression;
  /** A fact card links to this species page ("Đọc thêm"). */
  species?: string;
}

export interface ChoiceOption {
  /** Line id of the option text, e.g. "q3.cA". */
  option: string;
  /** Scene to play when chosen. */
  go: string;
  /** Hidden once this flag is set, e.g. "look away" after it backfired. */
  unless?: StoryFlag;
}

export interface ChoiceStep {
  choose: ChoiceOption[];
}

export interface SetStep {
  set: StoryFlag[];
}

export interface GoStep {
  go: string;
}

/** Branches on a flag without showing anything. */
export interface WhenStep {
  when: StoryFlag;
  go: string;
  else?: string;
}

export type ScriptStep = LineStep | ChoiceStep | SetStep | GoStep | WhenStep;

export interface Chapter {
  /** Messages prefix, e.g. "c1". */
  id: string;
  /** Scene ids → steps. A scene that runs out hands control back to play. */
  scenes: Record<string, ScriptStep[]>;
}

/* ---- The walkable world (src/lib/so-tay-world.ts, so-tay-quest.ts) ---- */

export type AreaId = "nha-ngoai" | "gac-xep" | "ruong-co-ba" | "dong-nang";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How a thing is drawn; people without world art yet are drawn in code. */
export type ThingLook =
  | "ongHammock"
  | "attic"
  | "coBa"
  | "chiMai"
  | "chuTu"
  | "shells"
  | "hatch"
  | "shelf"
  | "crates"
  | "chest"
  | "window"
  | "seedling"
  | "plot"
  | "net"
  | "boat"
  | "pen"
  | "spot"
  | "cage"
  | "dance"
  | "tuBoat";

/** The prompt the action button shows next to a thing. */
export type ThingVerb =
  | "talk"
  | "inspect"
  | "search"
  | "climb"
  | "climbDown"
  | "pick"
  | "plant"
  | "untangle"
  | "open"
  | "snap";

/** Someone or something in an area the player can walk up to. */
export interface WorldThing {
  /** Also the `soTay.world.things.<id>` name key. */
  id: string;
  area: AreaId;
  /** Where it stands, in tiles (feet). */
  at: { x: number; y: number };
  look: ThingLook;
  verb: ThingVerb;
  /** Nobody walks closer than this (tiles); omit for things on the ground. */
  solid?: number;
  /** People can be talked to between beats: Edi then repeats the goal. */
  person?: boolean;
  /** Using it says a line about it (`soTay.world.notes.<id>`) when no beat plays. */
  note?: boolean;
  /** No "!" over it: the player has to find it (the notebook's chest). */
  secret?: boolean;
  /** Water lily ("sung") or lotus ("sen"): a seedling, or what a plot grows. */
  plant?: "sung" | "sen";
  /** A pond plot: where its leaves float once planted (on the water). */
  pad?: { x: number; y: number };
  /** In the world only once this beat is done (chú Tư after the boat). */
  after?: string;
  /** Gone once this beat is done (chú Tư and his boat leave). */
  until?: string;
  /** Only with this story flag set… */
  flag?: StoryFlag;
  /** …or only without it. */
  withoutFlag?: StoryFlag;
  /** Moves back and forth along x between these tiles (a passing boat). */
  drift?: { from: number; to: number; seconds: number };
  /** A one-off task (a net to take down), open once this beat is done. */
  task?: { after: string };
  /** Hard to see: drawn only within this many tiles (a fine bird net). */
  lurk?: number;
  /** A bird (catalog slug) caught in it until it is used. */
  caught?: string;
  /** A ladder or hatch: using it takes the player to another area. */
  leadsTo?: {
    area: AreaId;
    arrive: { x: number; y: number };
    /** Closed until this beat is done. */
    requires?: string;
  };
}

/** A decoration sprite standing in an area. */
export interface AreaProp {
  /** Sprite name in public/images/games/so-tay/sprites. */
  sprite: string;
  /** Where it stands (bottom centre), in tiles. */
  at: { x: number; y: number };
  /** Drawn width in tiles. */
  width: number;
  flip?: boolean;
  /** Blocks walking within this many tiles, like a solid thing. */
  solid?: number;
  /** Lies flat on the ground or water: drawn under people and birds. */
  flat?: boolean;
}

/** An edge of an area that leads into another. */
export interface AreaExit {
  /** Stepping into this rect leaves the area. */
  rect: Rect;
  to: AreaId;
  /** Where the player appears in the next area. */
  arrive: { x: number; y: number };
  /** Closed until this beat is done (the next area is not built yet if absent from the beats). */
  requires?: string;
}

export interface AreaDefinition {
  id: AreaId;
  /** Text map, one character per tile (legend in src/data/so-tay/world.ts). */
  rows: readonly string[];
  /** The building on the "H" tiles, if any. */
  building?: "house" | "hut" | "station";
  /** Ground texture of its "," tiles: rice paddy or sedge meadow. */
  field?: "ruong-lua" | "dong-nang";
  /** Sprites for its "T" tiles, picked per tile; absent: drawn cajuputs. */
  trees?: readonly string[];
  /** Things that only dress the area (pots, fences, water hyacinth). */
  props?: readonly AreaProp[];
  /** Indoors: dim, lit by a window. */
  indoor?: boolean;
  /** A pond that is murky until its plots are planted. */
  pond?: Rect;
  /**
   * Nesting trees with a limit ring: stepping inside `ring` tiles of `at`
   * scares the nesting birds off (flag `nest.disturbed`).
   */
  nest?: { at: { x: number; y: number }; ring: number };
  /** Electricity poles, wired in order (the line the crane flew into). */
  poles?: readonly { x: number; y: number }[];
  exits: readonly AreaExit[];
}

/** What sets a beat off. */
export type BeatTrigger =
  /** Plays as soon as the player is in the area. */
  | { kind: "arrive" }
  /** Holding the action button next to a thing. */
  | { kind: "use"; thing: string }
  /** A calm photo of this species (a flock of the area). */
  | {
      kind: "photo";
      species: string;
      /** Only while the flock is in this patch (the jacana on the pads). */
      patch?: number;
    }
  /** Plays once all these one-off tasks (thing ids) are done. */
  | { kind: "tasks"; tasks: readonly string[] }
  /** Walking within `radius` tiles of a spot. */
  | { kind: "near"; at: { x: number; y: number }; radius: number }
  /** Standing still near a spot for a while. */
  | {
      kind: "wait";
      at: { x: number; y: number };
      radius: number;
      seconds: number;
    };

/**
 * One step of a quest: a trigger in an area that plays a dialogue scene.
 * Beats unlock in order through `requires`; the first open one is the goal
 * shown in the notebook (`soTay.objectives.<id>`).
 */
export interface Beat {
  id: string;
  area: AreaId;
  scene: string;
  trigger: BeatTrigger;
  requires?: readonly string[];
  /** A side beat (a warning, an extra photo): never the goal on screen. */
  optional?: boolean;
  /** Plays every time and is never marked done (a wrong release site). */
  repeat?: boolean;
  /** Closed once this beat is done. */
  until?: string;
  /** Opens only once these one-off tasks are done (the last nets down). */
  needs?: readonly string[];
  /** Closed for good once this flag is set (a photo the nest scare lost). */
  without?: StoryFlag;
}

/** Saved chapter state: where the player is and what has happened. */
export interface ChapterProgress {
  area: AreaId;
  done: readonly string[];
  flags: readonly StoryFlag[];
  /** One-off tasks done, by thing id: seedlings pulled, plots planted. */
  tasks: readonly string[];
  /** Where Út stood when the game was left, in `area` (tiles). */
  at?: { x: number; y: number };
}

/**
 * Birds of one species in an area. Startled, the whole group moves to the
 * patch farthest from the player; near a quiet player they stay calm.
 */
export interface FlockConfig {
  id: string;
  area: AreaId;
  /** Catalog slug: its photo is the standee, its name the photo beat. */
  slug: string;
  size: number;
  patches: readonly Rect[];
  walkSpeed: number;
  /** How fast it moves when startled (flying, or running for cover). */
  fleeSpeed: number;
  /** Walks on lily pads, so water does not stop it. */
  onWater?: boolean;
  /** Seconds of calm before a flock that moved away returns to patch 0. */
  homeAfter?: number;
  /** Where it starts while held: the jacana waits in the reeds. */
  startPatch?: number;
  /** Held in `startPatch` until this beat is done (or a wait calls it out). */
  heldUntil?: string;
  /** In the area only once this beat is done. */
  after?: string;
  /** Gone once this beat is done (the lone crane, once its mate is out). */
  until?: string;
  /** Calls with its neck up: ink waves rise over it (the lone crane). */
  calls?: boolean;
  /** After this many calm seconds in patch 0 it moves to patch 1 by itself
   * (pelicans going out to fish), and `homeAfter` brings it back. */
  roamAfter?: number;
  /** Startled, it runs for cover instead of flying (the jacana). */
  runs?: boolean;
  /** Perched this many tiles up while in this patch (pelicans in the trees). */
  perch?: { patch: number; height: number };
  /** Nests in the area's nesting trees: leaves them if the ring is crossed. */
  nesting?: boolean;
}

/**
 * A rescued bird walking behind Út, from the beat that frees it to the
 * beat that hands it over (the swamphen to chị Mai's station).
 */
export interface EscortConfig {
  slug: string;
  after: string;
  until: string;
}
