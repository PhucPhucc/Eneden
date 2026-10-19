import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  type QuerySnapshot,
} from "firebase/firestore";

import {
  type CompletionRecord,
  parseCompletionRecord,
} from "@/lib/bus-trip-completion";
import { CatalogError } from "@/lib/catalog";
import { getDb } from "@/lib/firebase";

export interface BusTripLive {
  records: CompletionRecord[];
  /** Highest road scores, for the leaderboard; unranked as Firestore returns them. */
  scores: CompletionRecord[];
  count: number;
  /** True while the SDK serves cached data because the connection is down. */
  offline: boolean;
}

/** Most recent arrivals shown on the TV wall. */
export const LIVE_WALL_SIZE = 48;
/** Enough top scores to still give a fresh arrival outside the top rows its rank. */
export const LIVE_SCORES_SIZE = 100;

function parseRecords(snapshot: QuerySnapshot): CompletionRecord[] {
  return snapshot.docs.flatMap((entry) => {
    const record = parseCompletionRecord(
      entry.data({ serverTimestamps: "estimate" }),
      entry.id,
    );
    return record ? [record] : [];
  });
}

/**
 * Live arrivals and ticket count for the TV. The SDK reconnects on its own;
 * `offline` lets the screen say so meanwhile. Returns an unsubscribe.
 */
export function subscribeBusTripLive(
  eventCode: string,
  onData: (live: BusTripLive) => void,
  onError: (error: unknown) => void,
): () => void {
  const db = getDb();
  if (!db) {
    onError(new CatalogError("not-configured"));
    return () => {};
  }
  const event = doc(db, "busTrip", eventCode);
  let live: BusTripLive = { records: [], scores: [], count: 0, offline: false };
  let cacheRecords = false;
  let cacheScores = false;
  let cacheCount = false;
  const emit = () => {
    live = { ...live, offline: cacheRecords || cacheScores || cacheCount };
    onData(live);
  };
  const stopRecords = onSnapshot(
    query(
      collection(event, "completions"),
      orderBy("ticketNo", "desc"),
      limit(LIVE_WALL_SIZE),
    ),
    { includeMetadataChanges: true },
    (snapshot) => {
      cacheRecords = snapshot.metadata.fromCache;
      live = { ...live, records: parseRecords(snapshot) };
      emit();
    },
    onError,
  );
  // Field trips have no `score`, so Firestore leaves them out of this order.
  const stopScores = onSnapshot(
    query(
      collection(event, "completions"),
      orderBy("score", "desc"),
      limit(LIVE_SCORES_SIZE),
    ),
    { includeMetadataChanges: true },
    (snapshot) => {
      cacheScores = snapshot.metadata.fromCache;
      live = { ...live, scores: parseRecords(snapshot) };
      emit();
    },
    onError,
  );
  const stopCount = onSnapshot(
    doc(event, "stats", "tickets"),
    { includeMetadataChanges: true },
    (snapshot) => {
      cacheCount = snapshot.metadata.fromCache;
      const count = snapshot.data()?.count;
      live = { ...live, count: typeof count === "number" ? count : 0 };
      emit();
    },
    onError,
  );
  return () => {
    stopRecords();
    stopScores();
    stopCount();
  };
}
