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

/** Every sprite name above, for the loading screen to fetch up front. */
export const WORLD_SPRITES: readonly string[] = [
  ...Object.values(BIRD_ART).flatMap(({ poses }) => Object.values(poses)),
  ...Object.values(PERSON_ART).map(({ sprite }) => sprite),
];
