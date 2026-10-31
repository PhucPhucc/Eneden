import { normalizePlayerName, normalizePledge } from "@/lib/bus-trip";
import {
  isFiniteNumber,
  isOneOf,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import type { BusTripProgress, BusTripStage } from "@/types/bus-trip";

const STAGES: readonly BusTripStage[] = ["ticket", "stop", "road", "arrival"];
// Online only: a ticket saved by the old field-trip path is drawn again.
const VIAS = ["game"] as const;
const TICKET_ID = /^[A-Za-z0-9-]{8,64}$/;

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

export const busTripStorageKey = (eventCode: string) =>
  `eneden.busTrip.v1:${eventCode}`;

/** Storage is untrusted: anything malformed counts as no ticket yet. */
export function parseBusTripProgress(
  value: unknown,
  eventCode: string,
): BusTripProgress | null {
  if (
    !isRecord(value) ||
    value.eventCode !== eventCode ||
    !isText(value.ticketId) ||
    !TICKET_ID.test(value.ticketId) ||
    !isSlug(value.animalSlug) ||
    !isOneOf(STAGES, value.stage) ||
    !Number.isInteger(value.seed) ||
    (value.revealed !== undefined && typeof value.revealed !== "boolean") ||
    (value.asked !== undefined &&
      !(
        Array.isArray(value.asked) &&
        value.asked.length <= 20 &&
        value.asked.every(isSlug)
      )) ||
    (value.via !== undefined && !isOneOf(VIAS, value.via)) ||
    (value.score !== undefined && !isFiniteNumber(value.score)) ||
    (value.ticketNo !== undefined &&
      !(Number.isInteger(value.ticketNo) && Number(value.ticketNo) > 0)) ||
    (value.playerName !== undefined &&
      normalizePlayerName(value.playerName) !== value.playerName)
  )
    return null;
  const pledge = normalizePledge(value.pledge);
  return {
    eventCode,
    ticketId: value.ticketId,
    animalSlug: value.animalSlug,
    stage: value.stage,
    seed: Number(value.seed),
    ...(typeof value.revealed === "boolean"
      ? { revealed: value.revealed }
      : {}),
    ...(Array.isArray(value.asked) ? { asked: value.asked as string[] } : {}),
    ...(typeof value.playerName === "string"
      ? { playerName: value.playerName }
      : {}),
    ...(value.via ? { via: value.via } : {}),
    ...(value.score !== undefined ? { score: Number(value.score) } : {}),
    ...(value.ticketNo !== undefined
      ? { ticketNo: Number(value.ticketNo) }
      : {}),
    ...(pledge ? { pledge, pledgeSent: value.pledgeSent === true } : {}),
  };
}

export function loadBusTripProgress(
  eventCode: string,
  storage: KeyValueStorage | undefined = globalThis.localStorage,
): BusTripProgress | null {
  try {
    const raw = storage?.getItem(busTripStorageKey(eventCode));
    return raw ? parseBusTripProgress(JSON.parse(raw), eventCode) : null;
  } catch {
    return null;
  }
}

/** Returns false when storage is unavailable (private mode, blocked site data). */
export function saveBusTripProgress(
  progress: BusTripProgress,
  storage: KeyValueStorage | undefined = globalThis.localStorage,
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(
      busTripStorageKey(progress.eventCode),
      JSON.stringify(progress),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Random v4 UUID. `crypto.randomUUID` needs a secure context, which a phone
 * on the venue's LAN address may not have; `getRandomValues` works anywhere.
 */
export function newTicketId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(""))
    .join("-");
}
