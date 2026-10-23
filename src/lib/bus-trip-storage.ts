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
      normalizePlayerName(value.playerName) !== value.playerName) ||
    (value.found !== undefined && value.found !== true) ||
    (value.misses !== undefined &&
      !(Number.isInteger(value.misses) && Number(value.misses) >= 0)) ||
    (value.rescued !== undefined && value.rescued !== true)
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
    ...(value.found ? { found: true as const } : {}),
    ...(value.misses !== undefined ? { misses: Number(value.misses) } : {}),
    ...(value.rescued ? { rescued: true as const } : {}),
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
    announceBusTripChange();
    return true;
  } catch {
    return false;
  }
}

/** Same-tab saves; other tabs hear the native `storage` event instead. */
export const BUS_TRIP_CHANGE_EVENT = "eneden:bus-trip";

/**
 * Deferred, so a save made while rendering (the game promoting a rescued
 * ticket) never updates the map or animal page listeners mid-render.
 */
function announceBusTripChange() {
  if (typeof window !== "undefined")
    queueMicrotask(() =>
      window.dispatchEvent(new Event(BUS_TRIP_CHANGE_EVENT)),
    );
}

/**
 * The event whose ticket is being played, so the map and the animal pages
 * (which carry no event code) can find the stage 1 hunt.
 */
export const BUS_TRIP_ACTIVE_KEY = "eneden.busTrip.active";

export function saveActiveBusTrip(
  eventCode: string,
  storage: KeyValueStorage | undefined = globalThis.localStorage,
): void {
  try {
    if (storage?.getItem(BUS_TRIP_ACTIVE_KEY) === eventCode) return;
    storage?.setItem(BUS_TRIP_ACTIVE_KEY, eventCode);
    announceBusTripChange();
  } catch {
    // Blocked storage: the hunt simply does not show outside the event page.
  }
}

export function loadActiveBusTrip(
  storage: KeyValueStorage | undefined = globalThis.localStorage,
): BusTripProgress | null {
  try {
    const eventCode = storage?.getItem(BUS_TRIP_ACTIVE_KEY);
    return eventCode && isSlug(eventCode)
      ? loadBusTripProgress(eventCode, storage)
      : null;
  } catch {
    return null;
  }
}

/** Wrong "?" pins opened before the map points at the animal. */
export const HUNT_HINT_AFTER = 3;

export type HuntStep = "off" | "searching" | "found" | "rescued";

/**
 * Where a ticket stands in the stage 1 hunt: find the animal's "?" on the
 * map, read its page, then agree to take it home.
 */
export function huntStep(progress: BusTripProgress | null): HuntStep {
  if (
    !progress ||
    progress.stage !== "ticket" ||
    progress.revealed === false ||
    !progress.playerName
  )
    return "off";
  if (progress.rescued) return "rescued";
  return progress.found ? "found" : "searching";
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
