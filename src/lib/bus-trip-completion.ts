import { PLEDGE_IDS, type PledgeId } from "@/data/gamification";
import { eventPhase } from "@/lib/bus-trip";
import type { BusTripData } from "@/lib/bus-trip-source";
import {
  isFiniteNumber,
  isOneOf,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import type { BusTripProgress, BusTripVia } from "@/types/bus-trip";

/** What a finished device sends so the TV can show it and hand out a number. */
export interface CompletionRequest {
  eventCode: string;
  ticketId: string;
  animalSlug: string;
  via: BusTripVia;
  /** Road score; only for `via: "game"`. */
  score?: number;
  /** Promises picked at the safe garden, shown on the TV wall. */
  pledges?: PledgeId[];
}

export const COMPLETION_ENDPOINT = "/api/bus-trip";
export const COMPLETION_MAX_BYTES = 1024;
/** Far outside what a 30-second drive can score; anything beyond is tampering. */
const SCORE_RANGE = [-1000, 2000] as const;
const TICKET_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/**
 * Known pledge ids in canonical order; undefined when absent and null when
 * malformed, so a bad list rejects the request instead of being dropped.
 */
function parsePledges(value: unknown): PledgeId[] | null | undefined {
  if (value === undefined) return undefined;
  if (
    !Array.isArray(value) ||
    !value.every((pledge) => isOneOf(PLEDGE_IDS, pledge)) ||
    new Set(value).size !== value.length
  )
    return null;
  return PLEDGE_IDS.filter((pledge) => value.includes(pledge));
}

export function parseCompletionRequest(
  value: unknown,
): CompletionRequest | null {
  if (
    !isRecord(value) ||
    !isSlug(value.eventCode) ||
    !isText(value.ticketId) ||
    !TICKET_ID.test(value.ticketId) ||
    !isSlug(value.animalSlug) ||
    !isOneOf(["game", "field"] as const, value.via)
  )
    return null;
  const pledges = parsePledges(value.pledges);
  if (pledges === null) return null;
  const base = {
    eventCode: value.eventCode,
    ticketId: value.ticketId,
    animalSlug: value.animalSlug,
    ...(pledges?.length ? { pledges } : {}),
  };
  if (value.via === "field")
    return value.score === undefined ? { ...base, via: "field" } : null;
  if (
    !isFiniteNumber(value.score) ||
    !Number.isInteger(value.score) ||
    value.score < SCORE_RANGE[0] ||
    value.score > SCORE_RANGE[1]
  )
    return null;
  return { ...base, via: "game", score: value.score };
}

export type CompletionRejection = "event-closed" | "unknown-species";

/** Server-side check against the event before a number is handed out. */
export function checkCompletion(
  request: CompletionRequest,
  trip: BusTripData,
  now: number,
): CompletionRejection | null {
  if (eventPhase(trip.event, now) !== "open") return "event-closed";
  const species = trip.species.find(
    (entry) => entry.animalSlug === request.animalSlug,
  );
  return species?.enabled ? null : "unknown-species";
}

export function completionRequestOf(
  progress: BusTripProgress,
  pledges: readonly PledgeId[] = [],
): CompletionRequest | null {
  if (!progress.via) return null;
  return {
    eventCode: progress.eventCode,
    ticketId: progress.ticketId,
    animalSlug: progress.animalSlug,
    via: progress.via,
    ...(progress.via === "game" ? { score: progress.score ?? 0 } : {}),
    ...(pledges.length ? { pledges: [...pledges] } : {}),
  };
}

export type CompletionResult =
  | { ok: true; ticketNo: number }
  /** `retry`: worth sending again later (offline, rate limited, server error). */
  | { ok: false; retry: boolean };

/** Sends a completion. The ticket id makes resending safe: the same number comes back. */
export async function submitCompletion(
  request: CompletionRequest,
  fetcher: typeof fetch = fetch,
): Promise<CompletionResult> {
  try {
    const response = await fetcher(COMPLETION_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (response.ok) {
      const body: unknown = await response.json();
      const ticketNo = isRecord(body) ? body.ticketNo : undefined;
      if (Number.isInteger(ticketNo) && Number(ticketNo) > 0)
        return { ok: true, ticketNo: Number(ticketNo) };
      return { ok: false, retry: true };
    }
    return {
      ok: false,
      retry: response.status === 429 || response.status >= 500,
    };
  } catch {
    return { ok: false, retry: true };
  }
}

/** `busTrip/{eventCode}/completions/{ticketId}` as the TV reads it. */
export interface CompletionRecord {
  ticketId: string;
  ticketNo: number;
  animalSlug: string;
  via: BusTripVia;
  score?: number;
  /** Promises picked so far; filled in after arrival, so often empty at first. */
  pledges: PledgeId[];
  /** Epoch ms; 0 while the server timestamp is still pending. */
  createdAt: number;
}

export function parseCompletionRecord(
  value: unknown,
  ticketId: string,
): CompletionRecord | null {
  if (
    !isRecord(value) ||
    !Number.isInteger(value.ticketNo) ||
    Number(value.ticketNo) < 1 ||
    !isSlug(value.animalSlug) ||
    !isOneOf(["game", "field"] as const, value.via)
  )
    return null;
  const created = value.createdAt;
  const createdAt =
    isRecord(created) && typeof created.toMillis === "function"
      ? Number(created.toMillis())
      : 0;
  return {
    ticketId,
    ticketNo: Number(value.ticketNo),
    animalSlug: value.animalSlug,
    via: value.via,
    ...(isFiniteNumber(value.score) ? { score: value.score } : {}),
    pledges: Array.isArray(value.pledges)
      ? PLEDGE_IDS.filter((pledge) =>
          (value.pledges as unknown[]).includes(pledge),
        )
      : [],
    createdAt: Number.isFinite(createdAt) ? createdAt : 0,
  };
}

/** Records the wall has not shown yet, oldest first, so each gets its moment. */
export function newArrivals(
  records: readonly CompletionRecord[],
  seen: ReadonlySet<string>,
): CompletionRecord[] {
  return records
    .filter((record) => !seen.has(record.ticketId))
    .sort((a, b) => a.ticketNo - b.ticketNo);
}
