import { type DocumentData, Timestamp } from "firebase-admin/firestore";

import {
  type AnalyticsEventRecord,
  type AnalyticsSummary,
  isAnalyticsAction,
  isAnalyticsFeature,
  isDeviceType,
  summarizeAnalytics,
} from "@/lib/analytics";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";

export const ANALYTICS_COLLECTION = "analyticsEvents";
/** Upper bound on events read per dashboard load (one Firestore read each). */
const MAX_SUMMARY_EVENTS = 20_000;

export type AdminCheck =
  { ok: true; uid: string } | { ok: false; status: 401 | 403 };

/** Checks the `Authorization: Bearer <Firebase ID token>` carries `admin`. */
export async function verifyAdminRequest(req: Request): Promise<AdminCheck> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return { ok: false, status: 401 };

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    return decoded.admin === true
      ? { ok: true, uid: decoded.uid }
      : { ok: false, status: 403 };
  } catch {
    return { ok: false, status: 401 };
  }
}

export interface TrackedIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
}

/** Identity from an optional ID token; an invalid token tracks anonymously. */
export async function identityFromToken(
  idToken: string | null,
): Promise<TrackedIdentity | null> {
  if (!idToken) return null;
  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      displayName: typeof decoded.name === "string" ? decoded.name : null,
    };
  } catch {
    return null;
  }
}

const readString = (value: unknown) =>
  typeof value === "string" && value ? value : null;

function toRecord(data: DocumentData): AnalyticsEventRecord | null {
  const { feature, action, device } = data;
  const createdAt = data.createdAt;
  if (
    !isAnalyticsFeature(feature) ||
    !isAnalyticsAction(action) ||
    !isDeviceType(device) ||
    !(createdAt instanceof Timestamp)
  ) {
    return null;
  }
  const visitorId = readString(data.visitorId);
  const sessionId = readString(data.sessionId);
  if (!visitorId || !sessionId) return null;

  return {
    feature,
    action,
    visitorId,
    sessionId,
    uid: readString(data.uid),
    email: readString(data.email),
    displayName: readString(data.displayName),
    device,
    os: readString(data.os) ?? "Other",
    browser: readString(data.browser) ?? "Other",
    createdAt: createdAt.toMillis(),
  };
}

export async function loadAnalyticsSummary(
  rangeDays: number,
): Promise<AnalyticsSummary> {
  const now = Date.now();
  const since = Timestamp.fromMillis(now - rangeDays * 86_400_000);
  const snapshot = await getAdminDb()
    .collection(ANALYTICS_COLLECTION)
    .where("createdAt", ">=", since)
    .orderBy("createdAt", "desc")
    .limit(MAX_SUMMARY_EVENTS)
    .get();

  const events = snapshot.docs
    .map((doc) => toRecord(doc.data()))
    .filter((event): event is AnalyticsEventRecord => event !== null);

  return summarizeAnalytics(events, {
    rangeDays,
    now,
    truncated: snapshot.size >= MAX_SUMMARY_EVENTS,
  });
}
