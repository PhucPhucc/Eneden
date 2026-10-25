export type TileKind =
  | "grass"
  | "sedge"
  | "water"
  | "tree"
  | "path"
  | "bridge"
  | "station"
  | "meadow"
  /** Indoor plank floor and walls (the "Sổ Tay Của Ngoại" attic). */
  | "floor"
  | "wall";

export interface ZoneMap {
  width: number;
  height: number;
  tiles: TileKind[];
  /** Tile coordinates of the player's start, at the station door. */
  start: { x: number; y: number };
}

export interface Vec {
  x: number;
  y: number;
}

/** 0 = east, clockwise in steps of 45° (y points down). */
export type Facing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Player extends Vec {
  facing: Facing;
  /** 0 standing, about 0.5 walking slowly, 1 at full speed. */
  pace: number;
  /** Distance walked, for the step animation. */
  stride: number;
}

export type CritterMood = "wander" | "calm" | "flee";

export interface Critter extends Vec {
  id: string;
  slug: string;
  mood: CritterMood;
  /** Where it is heading while wandering or fleeing. */
  target: Vec;
  /** Seconds left in the current mood or wander leg. */
  timer: number;
  /** Fades in on spawn and out when its active hours end. */
  fade: number;
  leaving: boolean;
}
