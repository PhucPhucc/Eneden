import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { parseBusTrip } from "@/lib/bus-trip";
import {
  checkCompletion,
  COMPLETION_MAX_BYTES,
  type CompletionRequest,
  parseCompletionRequest,
} from "@/lib/bus-trip-completion";
import { CatalogError } from "@/lib/catalog";
import { getClientKey } from "@/lib/client-key";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";
import { getAdminDb } from "@/lib/firebase-admin";
import { isSlug } from "@/lib/guards";
import type { BusTripData } from "@/types/bus-trip";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Players at the venue share one Wi-Fi address, so the per-address limit is
// generous and each ticket gets its own tight limit.
const addressLimiter = createContactRateLimiter({
  maxRequests: 600,
  windowMs: 10 * 60 * 1000,
  maxTrackedClients: 5_000,
});
const ticketLimiter = createContactRateLimiter({
  maxRequests: 10,
  windowMs: 10 * 60 * 1000,
  maxTrackedClients: 20_000,
});

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit) {
  const merged = new Headers(headers);
  merged.set("Cache-Control", "no-store");
  return NextResponse.json(body, { status, headers: merged });
}

const fail = (code: string, status: number, headers?: HeadersInit) =>
  jsonResponse({ error: { code } }, status, headers);

/** Same read as the page's `getBusTrip`, through the Admin SDK. */
async function getBusTrip(eventCode: string): Promise<BusTripData> {
  if (!isSlug(eventCode)) throw new CatalogError("not-found");
  const ref = getAdminDb().collection("busTrip").doc(eventCode);
  const [event, species] = await Promise.all([
    ref.get(),
    ref.collection("species").get(),
  ]);
  if (!event.exists) throw new CatalogError("not-found");
  return parseBusTrip(
    event.data(),
    species.docs.map((d) => ({ id: d.id, data: d.data() })),
    eventCode,
  );
}

/**
 * One number per ticket: a resend (flaky venue Wi-Fi, or a pledge signed
 * later) returns the number the ticket already has instead of taking a new one.
 */
async function allocateTicketNo(request: CompletionRequest): Promise<number> {
  const db = getAdminDb();
  const eventRef = db.collection("busTrip").doc(request.eventCode);
  const ticketRef = eventRef.collection("completions").doc(request.ticketId);
  // Kept apart from the event doc so a CMS save cannot reset the counter.
  const counterRef = eventRef.collection("stats").doc("tickets");
  return db.runTransaction(async (transaction) => {
    const [ticket, counter] = await Promise.all([
      transaction.get(ticketRef),
      transaction.get(counterRef),
    ]);
    const existing = ticket.data()?.ticketNo;
    if (typeof existing === "number") {
      // The pledge is signed after arrival, so a later send only adds it.
      if (request.pledge)
        transaction.update(ticketRef, { pledge: request.pledge });
      return existing;
    }
    const count = counter.data()?.count;
    const ticketNo = (typeof count === "number" ? count : 0) + 1;
    transaction.set(counterRef, { count: ticketNo });
    transaction.set(ticketRef, {
      ticketNo,
      animalSlug: request.animalSlug,
      via: request.via,
      ...(request.score !== undefined ? { score: request.score } : {}),
      ...(request.pledge ? { pledge: request.pledge } : {}),
      createdAt: FieldValue.serverTimestamp(),
    });
    return ticketNo;
  });
}

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > COMPLETION_MAX_BYTES)
    return fail("PAYLOAD_TOO_LARGE", 413);
  const text = await request.text();
  if (text.length > COMPLETION_MAX_BYTES) return fail("PAYLOAD_TOO_LARGE", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return fail("INVALID_JSON", 400);
  }
  const completion = parseCompletionRequest(body);
  if (!completion) return fail("INVALID_COMPLETION", 400);

  const address = getClientKey(request);
  for (const limit of [
    address ? addressLimiter.consume(address) : null,
    ticketLimiter.consume(completion.ticketId),
  ])
    if (limit && !limit.allowed)
      return fail("RATE_LIMITED", 429, {
        "Retry-After": String(limit.retryAfterSeconds),
      });

  try {
    const trip = await getBusTrip(completion.eventCode);
    const rejection = checkCompletion(completion, trip, Date.now());
    if (rejection) return fail(rejection.toUpperCase().replace("-", "_"), 409);
    const ticketNo = await allocateTicketNo(completion);
    return jsonResponse({ ticketNo });
  } catch (error: unknown) {
    if (error instanceof CatalogError && error.code === "not-found")
      return fail("EVENT_CLOSED", 409);
    console.error("[Bus Trip Completion Error]", error);
    return fail("COMPLETION_UNAVAILABLE", 500);
  }
}
