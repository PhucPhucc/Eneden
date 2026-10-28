import { isOneOf, isPositive, isRecord } from "@/lib/guards";

/** A prize on the lucky wheel; `weight` is its share of spins, in percent. */
export interface WheelPrize {
  id: string;
  weight: number;
}

/** Full turns the wheel makes before it settles, so every spin looks fair. */
export const SPIN_TURNS = 6;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const mod = (value: number, base: number) => ((value % base) + base) % base;

/**
 * Lays the prizes out as equal slices: each weight divided by their common
 * factor (10/35/35/20 → 2/7/7/4 of 20 slices), so the wheel shows the true
 * odds and a uniform pick of one slice wins each prize at its weight. Slices
 * of one prize are spread round the rim with a smooth weighted round robin.
 */
export function wheelSlots<P extends WheelPrize>(prizes: readonly P[]): P[] {
  if (!prizes.length) return [];
  for (const prize of prizes) {
    if (!Number.isInteger(prize.weight) || prize.weight <= 0) {
      throw new RangeError(`Prize "${prize.id}" needs a positive whole weight`);
    }
  }
  const divisor = prizes.reduce((value, prize) => gcd(value, prize.weight), 0);
  const counts = prizes.map((prize) => prize.weight / divisor);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const credit = counts.map(() => 0);
  const slots: P[] = [];
  for (let slot = 0; slot < total; slot++) {
    let best = 0;
    counts.forEach((count, index) => {
      credit[index] += count;
      if (credit[index] > credit[best]) best = index;
    });
    credit[best] -= total;
    slots.push(prizes[best]);
  }
  return slots;
}

/** The slice a roll in [0, 1) lands on; every slice is equally likely. */
export function pickSlot(slotCount: number, roll: number): number {
  return Math.min(slotCount - 1, Math.floor(roll * slotCount));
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

/** Where the next spin stops: the winning slice and how far into it. */
export interface SpinDraw {
  slot: number;
  offset: number;
}

/**
 * Draws the result before the wheel moves; the animation only plays it back.
 * A server draw, if the booth ever gets one, would replace this call.
 */
export function drawSpin(
  slotCount: number,
  random: () => number = Math.random,
): SpinDraw {
  const slot = pickSlot(slotCount, random());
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
