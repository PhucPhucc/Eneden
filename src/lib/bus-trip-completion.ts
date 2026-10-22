import { eventPhase, normalizePledge } from "@/lib/bus-trip";
import {
  isFiniteNumber,
  isOneOf,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import type {
  BusTripData,
  BusTripPledge,
  BusTripProgress,
  BusTripVia,
} from "@/types/bus-trip";

/** What a finished device sends so the TV can show it and hand out a number. */
export interface CompletionRequest {
  eventCode: string;
  ticketId: string;
  animalSlug: string;
  via: BusTripVia;
  /** Road score; only for `via: "game"`. */
  score?: number;
  /** Written and signed at the safe garden; only for `via: "game"`. */
  pledge?: BusTripPledge;
}

export const COMPLETION_ENDPOINT = "/api/bus-trip";
/** Room for a full pledge in Vietnamese (up to 3 bytes a letter) or emoji. */
export const COMPLETION_MAX_BYTES = 2048;
/** Far outside what a 30-second drive can score; anything beyond is tampering. */
const SCORE_RANGE = [-1000, 2000] as const;
const TICKET_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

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
  const base = {
    eventCode: value.eventCode,
    ticketId: value.ticketId,
    animalSlug: value.animalSlug,
  };
  // Field-trip players signed on paper, so only web players send a pledge.
  if (value.via === "field")
    return value.score === undefined && value.pledge === undefined
      ? { ...base, via: "field" }
      : null;
  const pledge =
    value.pledge === undefined ? undefined : normalizePledge(value.pledge);
  if (pledge === null) return null;
  if (
    !isFiniteNumber(value.score) ||
    !Number.isInteger(value.score) ||
    value.score < SCORE_RANGE[0] ||
    value.score > SCORE_RANGE[1]
  )
    return null;
  return {
    ...base,
    via: "game",
    score: value.score,
    ...(pledge ? { pledge } : {}),
  };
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
): CompletionRequest | null {
  if (!progress.via) return null;
  const base = {
    eventCode: progress.eventCode,
    ticketId: progress.ticketId,
    animalSlug: progress.animalSlug,
  };
  if (progress.via === "field") return { ...base, via: "field" };
  return {
    ...base,
    via: "game",
    score: progress.score ?? 0,
    ...(progress.pledge ? { pledge: progress.pledge } : {}),
  };
}

/**
 * What this device still has to send: the first completion, then once more
 * when a pledge is signed after the ticket already has its number.
 */
export function pendingCompletion(
  progress: BusTripProgress,
): CompletionRequest | null {
  if (progress.ticketNo && (!progress.pledge || progress.pledgeSent))
    return null;
  return completionRequestOf(progress);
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
  /** Signed after arrival, so often missing at first. */
  pledge?: BusTripPledge;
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
  const pledge = normalizePledge(value.pledge);
  return {
    ticketId,
    ticketNo: Number(value.ticketNo),
    animalSlug: value.animalSlug,
    via: value.via,
    ...(isFiniteNumber(value.score) ? { score: value.score } : {}),
    ...(pledge ? { pledge } : {}),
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

export interface LeaderboardEntry {
  record: CompletionRecord;
  /** Shared by equal scores (1, 2, 2, 4). */
  rank: number;
}

/**
 * Web players by road score, highest first; an equal score keeps the earlier
 * ticket on top. Field trips have no score and stay off the board.
 */
export function rankLeaderboard(
  records: readonly CompletionRecord[],
): LeaderboardEntry[] {
  const scored = records
    .filter((record) => record.via === "game" && record.score !== undefined)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.ticketNo - b.ticketNo);
  return scored.map((record) => ({
    record,
    rank: scored.findIndex((other) => other.score === record.score) + 1,
  }));
}

/**
 * The TV wall: recent arrivals newest first, so a player who just finished
 * finds their ticket and pledge at the top. Tickets on the leaderboard keep
 * their rank label.
 */
export function wallOrder(
  board: readonly LeaderboardEntry[],
  recent: readonly CompletionRecord[],
): { record: CompletionRecord; rank?: number }[] {
  const ranks = new Map(
    board.map((entry) => [entry.record.ticketId, entry.rank]),
  );
  return [...recent]
    .sort((a, b) => b.ticketNo - a.ticketNo)
    .map((record) => {
      const rank = ranks.get(record.ticketId);
      return rank === undefined ? { record } : { record, rank };
    });
}
