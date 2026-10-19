import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";

import { buildInsightsPrompt, parseRangeDays } from "@/lib/analytics";
import {
  loadAnalyticsSummary,
  verifyAdminRequest,
} from "@/lib/analytics-server";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const rateLimiter = createContactRateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60_000,
  maxTrackedClients: 100,
});

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

const errorResponse = (code: string, status: number) =>
  jsonResponse({ error: { code } }, status);

/**
 * Gemini-written analysis of the same summary the dashboard shows. The
 * summary is rebuilt here rather than taken from the client, and names and
 * emails are stripped before it reaches the model (`anonymizeSummary`).
 */
export async function POST(req: Request) {
  const admin = await verifyAdminRequest(req);
  if (!admin.ok) {
    return errorResponse(
      admin.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN",
      admin.status,
    );
  }

  const apiKey = process.env.AI_MODEL_API_KEY;
  if (!apiKey) return errorResponse("AI_UNAVAILABLE", 503);

  if (!rateLimiter.consume(admin.uid).allowed) {
    return errorResponse("RATE_LIMITED", 429);
  }

  const body = (await req.json().catch(() => null)) as {
    days?: unknown;
    locale?: unknown;
  } | null;
  const days = parseRangeDays(body?.days);
  const locale = body?.locale === "en" ? "en" : "vi";

  try {
    const summary = await loadAnalyticsSummary(days);
    if (summary.totals.events === 0) return errorResponse("NO_DATA", 422);

    const google = createGoogleGenerativeAI({ apiKey });
    const { instructions, prompt } = buildInsightsPrompt(summary, locale);
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      instructions,
      prompt,
      maxOutputTokens: 4096,
      abortSignal: req.signal,
    });

    return jsonResponse({ text: text.trim(), generatedAt: Date.now() });
  } catch (error: unknown) {
    console.error("[Admin Analytics Insights Error]", error);
    return errorResponse("AI_FAILED", 500);
  }
}
