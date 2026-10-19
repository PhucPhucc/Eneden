import { NextResponse } from "next/server";

import { parseRangeDays } from "@/lib/analytics";
import {
  loadAnalyticsSummary,
  verifyAdminRequest,
} from "@/lib/analytics-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/** Aggregated feature and device usage; admin custom claim required. */
export async function GET(req: Request) {
  const admin = await verifyAdminRequest(req);
  if (!admin.ok) {
    return jsonResponse(
      {
        error: { code: admin.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN" },
      },
      admin.status,
    );
  }

  const days = parseRangeDays(new URL(req.url).searchParams.get("days"));
  try {
    return jsonResponse({ summary: await loadAnalyticsSummary(days) });
  } catch (error: unknown) {
    console.error("[Admin Analytics Error]", error);
    return jsonResponse({ error: { code: "ANALYTICS_UNAVAILABLE" } }, 500);
  }
}
