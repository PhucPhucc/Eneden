/**
 * World sprites cut from the approved sheets in `characters/game/`
 * (naming in `characters/README.md`). Every bird sprite faces right; the
 * renderer flips it. A species without art keeps its catalog photo as an
 * M1 paper standee.
 */
const DIR = "/images/games/so-tay/sprites";

export const spriteUrl = (name: string) => `${DIR}/${name}.webp`;

/** What a bird is doing, as the renderer sees it. */
export type BirdPose = "stand" | "walk" | "feed" | "fly";

export interface BirdArt {
  /** Drawn height in tiles, crown to feet (Út is 1.55). */
  height: number;
  poses: { stand: string } & Partial<Record<BirdPose, string>>;
}

export const BIRD_ART: Readonly<Record<string, BirdArt>> = {
  "seu-dau-do": {
    height: 1.75,
    poses: {
      // Neck up, calling for its mate; digging sedge tubers when calm.
      stand: "seu-dau-do_goi",
      walk: "seu-dau-do_di",
      feed: "seu-dau-do_dao-cu-nang",
      fly: "seu-dau-do_vo-canh",
    },
  },
  "co-oc": { height: 0.9, poses: { stand: "co-oc_dung" } },
  "ga-loi-nuoc-an-do": {
    height: 0.55,
    poses: {
      stand: "ga-loi-nuoc-an-do_dung",
      walk: "ga-loi-nuoc-an-do_di",
      feed: "ga-loi-nuoc-an-do_kiem-an",
      fly: "ga-loi-nuoc-an-do_dang-canh",
    },
  },
  "giang-sen": { height: 1.15, poses: { stand: "giang-sen_dung" } },
  "trich-co": { height: 0.6, poses: { stand: "trich-co_dung" } },
  "bo-nong-chan-xam": {
    height: 1.1,
    poses: {
      stand: "bo-nong-chan-xam_dung",
      walk: "bo-nong-chan-xam_nghieng",
      feed: "bo-nong-chan-xam_ria-long",
      fly: "bo-nong-chan-xam_dang-canh",
    },
  },
};

/** People standing in the world, by thing look. */
export const PERSON_ART = {
  coBa: { sprite: "co-ba_dung", height: 2 },
  chiMai: { sprite: "chi-mai_dung", height: 2.05 },
  chuTu: { sprite: "chu-tu_truoc", height: 2.1 },
} as const;

/** Quest 4 props: the crane in its pen, in the cage, then the cage empty. */
export const PROP_ART = {
  pen: { sprite: "seu-dau-do_bang-canh", height: 1.75 },
  cage: { sprite: "seu-dau-do_trong-long", height: 1.6 },
  cageEmpty: { sprite: "dao-cu_long-van-chuyen", height: 1.1 },
} as const;

/** The pair dancing after the release: jump, wings open, bow, toss grass. */
export const CRANE_DANCE = {
  frames: [
    "seu-dau-do_mua-1",
    "seu-dau-do_mua-2",
    "seu-dau-do_mua-3",
    "seu-dau-do_mua-4",
  ],
  // Frames share one box with room for the jump: taller than a standing bird.
  height: 2.5,
  /** Seconds per frame. */
  frameSeconds: 0.32,
} as const;

/** Every sprite name above, for the loading screen to fetch up front. */
export const WORLD_SPRITES: readonly string[] = [
  ...Object.values(BIRD_ART).flatMap(({ poses }) => Object.values(poses)),
  ...Object.values(PERSON_ART).map(({ sprite }) => sprite),
  ...Object.values(PROP_ART).map(({ sprite }) => sprite),
  ...CRANE_DANCE.frames,
];
