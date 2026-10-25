import { lerp, smoothstep } from "@/lib/math";

/**
 * The release cutscene of "Sổ Tay Của Ngoại" (docs/so-tay-cua-ngoai-chuong-1.md,
 * quest 4, c1.q4.14–15): the camera leaves Út for the open cage, the crane
 * steps out and calls, its mate flies in from across the sedge and lands
 * facing it, and the pair start to dance. Pure: a time in, a frame out.
 */

interface Point {
  x: number;
  y: number;
}

export interface CutsceneActor {
  /** Sprite name (public/images/games/so-tay/sprites). */
  sprite: string;
  at: Point;
  /** Drawn height, in tiles. */
  height: number;
  /** Faces left (sprites face right). */
  flip: boolean;
  /** Tiles above the ground (flying). */
  lift: number;
  /** Ink waves of a call over its bill. */
  calling: boolean;
}

export interface CutsceneFrame {
  /** What the camera centres on. */
  focus: Point;
  actors: CutsceneActor[];
  /** The pair has met: the dancing pair (a world thing) takes over. */
  dancing: boolean;
  done: boolean;
}

export const RELEASE_CUTSCENE = {
  cage: { x: 16.5, y: 12.2 },
  /** Where the pair dances (the "dance" thing); each stands 0.75 to a side. */
  dance: { x: 18.4, y: 13.4 },
  /** Far out over the sedge, where the mate takes off. */
  mateFrom: { x: 27, y: 11.2 },
  /** Seconds. */
  duration: 7,
  /** When the camera has reached the cage, and when it starts back. */
  panIn: 1.4,
  panOut: 5.8,
  /** The released crane walks out between these times… */
  walk: [0.9, 2.8] as const,
  /** …the mate flies in between these… */
  flight: [2.4, 4.6] as const,
  /** …and from here they dance. */
  dancing: 4.9,
} as const;

const CRANE_HEIGHT = 1.75;

const along = (from: Point, to: Point, t: number): Point => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t),
});

/** The cutscene `time` seconds in, with Út standing at `player`. */
export function releaseFrame(time: number, player: Point): CutsceneFrame {
  const c = RELEASE_CUTSCENE;
  const middle = along(c.cage, c.dance, 0.6);
  const pan =
    smoothstep(0, c.panIn, time) * (1 - smoothstep(c.panOut, c.duration, time));
  const focus = along(player, middle, pan);
  const dancing = time >= c.dancing;
  const done = time >= c.duration;
  if (dancing) return { focus, actors: [], dancing, done };

  const left = { x: c.dance.x - 0.75, y: c.dance.y };
  const right = { x: c.dance.x + 0.75, y: c.dance.y };
  const walked = smoothstep(c.walk[0], c.walk[1], time);
  const flown = smoothstep(c.flight[0], c.flight[1], time);
  const walking = walked > 0 && walked < 1;
  const flying = flown > 0 && flown < 1;
  const actors: CutsceneActor[] = [
    {
      // Steps out of the cage, then stands calling for its mate.
      sprite: walking ? "seu-dau-do_di" : "seu-dau-do_goi",
      at: along(c.cage, left, walked),
      height: CRANE_HEIGHT,
      flip: false,
      lift: 0,
      calling: walked >= 1,
    },
  ];
  if (flown > 0) {
    actors.push({
      // In flight it arcs high, then drops to land facing its mate.
      sprite: flying ? "seu-dau-do_vo-canh" : "seu-dau-do_goi",
      at: along(c.mateFrom, right, flown),
      height: CRANE_HEIGHT,
      flip: true,
      lift: flying ? Math.sin(flown * Math.PI) * 2.2 : 0,
      calling: flown >= 1,
    });
  }
  return { focus, actors, dancing, done };
}
