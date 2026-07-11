import { FieldValue } from "firebase-admin/firestore";

import { getAdminDb } from "@/lib/firebase-admin";

export interface CassoWebhookLogEntry {
  authorized: boolean;
  authMethod?: string;
  transactionCount: number;
  descriptions: string[];
  matchedCodes: string[];
  confirmed: number;
  skippedReasons: string[];
  error?: string;
}

export async function logCassoWebhookEvent(
  entry: CassoWebhookLogEntry,
): Promise<void> {
  try {
    const db = getAdminDb();
    await db.collection("cassoWebhookLogs").add({
      ...entry,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Casso Webhook Log Error]:", message);
  }
}
