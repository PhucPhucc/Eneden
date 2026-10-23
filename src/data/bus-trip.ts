import type { BusTripRoadConfig } from "@/types/bus-trip";

/**
 * One route per post-merger Mekong Delta province. Bus numbers are the
 * provinces' licence-plate codes so the paper tables can use the same board.
 */
export const BUS_ROUTES = [
  { regionSlug: "can-tho", busNo: "65" },
  { regionSlug: "vinh-long", busNo: "64" },
  { regionSlug: "dong-thap", busNo: "66" },
  { regionSlug: "an-giang", busNo: "67" },
  { regionSlug: "ca-mau", busNo: "69" },
] as const;

/**
 * Stage 3: about 30 seconds that get faster and denser towards the end.
 * Tuned with the bots in bus-trip.test.ts: instant reactions clear nearly
 * everything, ~0.3 s still scores well, ~0.45 s hits many bad items.
 */
export const BUS_TRIP_ROAD: BusTripRoadConfig = {
  durationSeconds: 30,
  startSpeed: 45,
  endSpeed: 100,
  startGap: 1,
  endGap: 0.38,
  doubleRowChance: 0.6,
  weights: { food: 0.45, "wrong-food": 0.2, trash: 0.15, obstacle: 0.2 },
  points: { food: 10, "wrong-food": -6, trash: -6, obstacle: -8 },
  streakBonus: 2,
  maxStreakBonus: 3,
  stunSeconds: 0.7,
  stunFactor: 0.3,
};

/** Used when the QR link carries no `?su-kien=`. */
export const BUS_TRIP_DEFAULT_EVENT_CODE = "1";
/** Query parameter that selects the event, so each session keeps its own numbers. */
export const BUS_TRIP_EVENT_PARAM = "su-kien";

/** The game page of one event; the default event keeps the short link. */
export function busTripPath(locale: string, eventCode: string) {
  return eventCode === BUS_TRIP_DEFAULT_EVENT_CODE
    ? `/${locale}/chuyen-xe`
    : `/${locale}/chuyen-xe?${BUS_TRIP_EVENT_PARAM}=${encodeURIComponent(eventCode)}`;
}

/**
 * The Eneden bus, side view (front to the right), shared by every species;
 * a species can still override it with `sprites.busSide` in the CMS.
 */
export const BUS_TRIP_BUS_SIDE = {
  src: "/images/bus-trip/eneden-bus.png",
  width: 960,
  height: 587,
} as const;
