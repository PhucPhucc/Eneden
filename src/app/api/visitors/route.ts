import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST() {
  try {
    const statsRef = getAdminDb().collection("siteStats").doc("visitors");

    const count = await getAdminDb().runTransaction(async (transaction) => {
      const snapshot = await transaction.get(statsRef);
      const storedCount = snapshot.data()?.count;
      const nextCount = (typeof storedCount === "number" ? storedCount : 0) + 1;

      transaction.set(
        statsRef,
        {
          count: nextCount,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      return nextCount;
    });

    return jsonResponse({ count });
  } catch (error: unknown) {
    console.error("[Visitor Counter Error]", error);
    return jsonResponse({ error: { code: "VISITOR_COUNT_UNAVAILABLE" } }, 500);
  }
}
