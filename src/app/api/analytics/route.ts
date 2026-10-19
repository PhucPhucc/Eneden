import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  ANALYTICS_RETENTION_DAYS,
  parseTrackRequest,
  parseUserAgent,
} from "@/lib/analytics";
import {
  ANALYTICS_COLLECTION,
  identityFromToken,
} from "@/lib/analytics-server";
import { getClientKey } from "@/lib/client-key";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";
import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384;
const rateLimiter = createContactRateLimiter({
  maxRequests: 60,
  windowMs: 60_000,
  maxTrackedClients: 5_000,
});

const empty = (status: number) =>
  new NextResponse(null, { status, headers: { "Cache-Control": "no-store" } });

/** Stores a batch of feature-usage events from `analytics-client.ts`. */
export async function POST(req: Request) {
  const raw = await req.text().catch(() => "");
  if (!raw || Buffer.byteLength(raw) > MAX_BODY_BYTES) return empty(413);

  let payload: unknown;
  try {
    payload = JSON.parse(raw) as unknown;
  } catch {
    return empty(400);
  }
  const parsed = parseTrackRequest(payload);
  if (!parsed.ok) return empty(400);

  if (!rateLimiter.consume(getClientKey(req) ?? "unknown").allowed) {
    return empty(429);
  }

  const device = parseUserAgent(req.headers.get("user-agent") ?? "");
  // Crawlers are accepted but not stored.
  if (!device) return empty(204);

  const { visitorId, sessionId, locale, idToken, events } = parsed.value;
  try {
    const identity = await identityFromToken(idToken);
    const expireAt = Timestamp.fromMillis(
      Date.now() + ANALYTICS_RETENTION_DAYS * 86_400_000,
    );
    const db = getAdminDb();
    const batch = db.batch();
    for (const event of events) {
      batch.set(db.collection(ANALYTICS_COLLECTION).doc(), {
        ...event,
        locale,
        visitorId,
        sessionId,
        uid: identity?.uid ?? null,
        email: identity?.email ?? null,
        displayName: identity?.displayName ?? null,
        device: device.type,
        os: device.os,
        browser: device.browser,
        createdAt: FieldValue.serverTimestamp(),
        expireAt,
      });
    }
    await batch.commit();
    return empty(204);
  } catch (error: unknown) {
    console.error("[Analytics Track Error]", error);
    return empty(500);
  }
}
