import type { WheelPrize } from "@/lib/lucky-wheel";

/**
 * Prizes on the lucky wheel page (`/vong-quay`), one slice each, in rim
 * order. `weight` is the relative chance per spin: the four everyday gifts
 * split 100 as 10/35/35/20, and the keycap adds about 1% until its single
 * unit (`stock`) is won, after which the spin is back to exactly 10/35/35/20.
 * Names live in `luckyWheel.prizes.<id>`; pictures in `/images/lucky-wheel/prizes/`.
 */
export const LUCKY_WHEEL_PRIZES = [
  {
    id: "keychain",
    weight: 10,
    image: "/images/lucky-wheel/prizes/keychain.webp",
  },
  {
    id: "mascotSticker",
    weight: 35,
    image: "/images/lucky-wheel/prizes/mascot-sticker.webp",
  },
  {
    id: "envSticker",
    weight: 35,
    image: "/images/lucky-wheel/prizes/env-sticker.webp",
  },
  {
    id: "bookmark",
    weight: 20,
    image: "/images/lucky-wheel/prizes/bookmark.webp",
  },
  {
    id: "keycap",
    weight: 1,
    stock: 1,
    image: "/images/lucky-wheel/prizes/keycap.webp",
  },
] as const satisfies readonly WheelPrize[];

export type LuckyWheelPrize = (typeof LUCKY_WHEEL_PRIZES)[number];

export type LuckyWheelPrizeId = LuckyWheelPrize["id"];
