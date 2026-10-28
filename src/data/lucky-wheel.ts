import type { WheelPrize } from "@/lib/lucky-wheel";

/**
 * Prizes on the lucky wheel page (`/vong-quay`), with their odds in percent.
 * Weights must add up to 100; names live in `luckyWheel.prizes.<id>`.
 */
export const LUCKY_WHEEL_PRIZES = [
  { id: "keychain", weight: 10 },
  { id: "mascotSticker", weight: 35 },
  { id: "envSticker", weight: 35 },
  { id: "bookmark", weight: 20 },
] as const satisfies readonly WheelPrize[];

export type LuckyWheelPrizeId = (typeof LUCKY_WHEEL_PRIZES)[number]["id"];
