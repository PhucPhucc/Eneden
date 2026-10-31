import type { WheelPrize } from "@/lib/lucky-wheel";

/**
 * Prizes on the lucky wheel page (`/vong-quay`), one slice each, in rim
 * order. `weight` is the relative chance per spin: the four everyday gifts
 * split 100 as 20/35/30/15. The keycap is switched off (weight 0, no stock):
 * its slice stays on the wheel but it is never drawn.
 * Names live in `luckyWheel.prizes.<id>`; pictures in `/images/lucky-wheel/prizes/`.
 */
export const LUCKY_WHEEL_PRIZES = [
  {
    id: "keychain",
    weight: 20,
    image: "/images/lucky-wheel/prizes/keychain.webp",
  },
  {
    id: "mascotSticker",
    weight: 35,
    image: "/images/lucky-wheel/prizes/mascot-sticker.webp",
  },
  {
    id: "envSticker",
    weight: 30,
    image: "/images/lucky-wheel/prizes/env-sticker.webp",
  },
  {
    id: "bookmark",
    weight: 15,
    image: "/images/lucky-wheel/prizes/bookmark.webp",
  },
  {
    id: "keycap",
    weight: 0,
    stock: 0,
    image: "/images/lucky-wheel/prizes/keycap.webp",
  },
] as const satisfies readonly WheelPrize[];

export type LuckyWheelPrize = (typeof LUCKY_WHEEL_PRIZES)[number];

export type LuckyWheelPrizeId = LuckyWheelPrize["id"];
