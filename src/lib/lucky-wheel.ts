import { isOneOf, isPositive, isRecord } from "@/lib/guards";

/** A prize on the lucky wheel; `weight` is its relative chance per spin. */
export interface WheelPrize {
  id: string;
  weight: number;
  /** Units to give away in total; unlimited when absent. */
  stock?: number;
  /** Picture of the prize, shown on its slice and tiles. */
  image?: string;
}

/** How many of each prize have been handed out (never trimmed, unlike the history). */
export type WheelClaims = Partial<Record<string, number>>;

/** Units of a prize still to give away; Infinity when it has no stock limit. */
export function remainingStock(prize: WheelPrize, claims: WheelClaims): number {
  if (prize.stock === undefined) return Infinity;
  return Math.max(0, prize.stock - (claims[prize.id] ?? 0));
}

/** Full turns the wheel makes before it settles, so every spin looks fair. */
export const SPIN_TURNS = 6;

const mod = (value: number, base: number) => ((value % base) + base) % base;

/**
 * The prize a roll in [0, 1) wins: each prize owns a stretch of [0, 1) as
 * wide as its share of the weights, and prizes with weight 0 or out of
 * stock own none. The wheel shows one equal slice per prize, so the odds
 * live only here and are never drawn on screen.
 */
export function pickPrize(
  prizes: readonly WheelPrize[],
  roll: number,
  claims: WheelClaims = {},
): number {
  for (const prize of prizes) {
    if (!(prize.weight >= 0) || !Number.isFinite(prize.weight)) {
      throw new RangeError(`Prize "${prize.id}" needs a non-negative weight`);
    }
  }
  const weights = prizes.map((prize) =>
    remainingStock(prize, claims) > 0 ? prize.weight : 0,
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total === 0) throw new RangeError("No prize can be won");
  let reach = 0;
  let last = 0;
  for (let index = 0; index < prizes.length; index++) {
    if (!weights[index]) continue;
    last = index;
    reach += weights[index] / total;
    if (roll < reach) return index;
  }
  return last;
}

/**
 * Wheel rotation (degrees, clockwise) that brings `slotIndex` under the
 * pointer at 12 o'clock after `turns` full turns from `current`. `offset` is
 * where inside the slice it stops (0..1), kept off the edges by the caller.
 */
export function spinTarget(
  current: number,
  slotIndex: number,
  slotCount: number,
  offset = 0.5,
  turns = SPIN_TURNS,
): number {
  const angle = ((slotIndex + offset) * 360) / slotCount;
  return current + turns * 360 + mod(-angle - current, 360);
}

/** The slice under the pointer for a wheel rotated by `rotation` degrees. */
export function slotAt(rotation: number, slotCount: number): number {
  return Math.floor((mod(-rotation, 360) * slotCount) / 360) % slotCount;
}

/** Share of a slice kept clear at each edge, so the pointer never sits on a line. */
export const SLICE_MARGIN = 0.15;

/** Where the next spin stops: the winning prize's slice and how far into it. */
export interface SpinDraw {
  slot: number;
  offset: number;
}

/**
 * Draws the result before the wheel moves; the animation only plays it back.
 * A server draw, if the booth ever gets one, would replace this call.
 */
export function drawSpin(
  prizes: readonly WheelPrize[],
  claims: WheelClaims = {},
  random: () => number = Math.random,
): SpinDraw {
  const slot = pickPrize(prizes, random(), claims);
  const offset = SLICE_MARGIN + random() * (1 - 2 * SLICE_MARGIN);
  return { slot, offset };
}

/** One prize handed out on this device. */
export interface WheelWin<Id extends string = string> {
  prizeId: Id;
  /** Epoch milliseconds. */
  at: number;
}

/** Wins kept in the device's prize history. */
export const MAX_WHEEL_WINS = 200;

/** Adds a win to the front of the history, dropping the oldest past the cap. */
export function addWin<Id extends string>(
  history: readonly WheelWin<Id>[],
  win: WheelWin<Id>,
  limit = MAX_WHEEL_WINS,
): WheelWin<Id>[] {
  return [win, ...history].slice(0, limit);
}

/** Stored history, keeping only well-formed wins for prizes still on the wheel. */
export function normalizeWins<Id extends string>(
  value: unknown,
  prizeIds: readonly Id[],
): WheelWin<Id>[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (entry): entry is WheelWin<Id> =>
        isRecord(entry) &&
        isOneOf(prizeIds, entry.prizeId) &&
        isPositive(entry.at),
    )
    .map(({ prizeId, at }) => ({ prizeId, at }))
    .slice(0, MAX_WHEEL_WINS);
}

/** Stored claim counts, keeping whole non-negative counts for known prizes. */
export function normalizeClaims(
  value: unknown,
  prizeIds: readonly string[],
): WheelClaims {
  if (!isRecord(value)) return {};
  const claims: WheelClaims = {};
  for (const id of prizeIds) {
    const count = value[id];
    if (Number.isInteger(count) && (count as number) > 0) {
      claims[id] = count as number;
    }
  }
  return claims;
}

/** How many of each prize the history holds. */
export function countWins(
  history: readonly WheelWin[],
  prizeIds: readonly string[],
): Record<string, number> {
  const counts = Object.fromEntries(prizeIds.map((id) => [id, 0]));
  for (const { prizeId } of history) {
    if (prizeId in counts) counts[prizeId] += 1;
  }
  return counts;
}
