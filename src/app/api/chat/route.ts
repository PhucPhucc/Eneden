import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, isStepCount, streamText } from "ai";
import { NextResponse } from "next/server";

import { buildPageContextPrompt, buildSystemPrompt } from "@/lib/ai";
import { getAiCatalog } from "@/lib/ai-catalog";
import {
  CHAT_IMAGE_MAX_BYTES,
  chatRateLimiters,
  consumeChatQuota,
  parseChatRequest,
  UNKNOWN_CLIENT_KEY,
} from "@/lib/chat-request";
import { createChatTools } from "@/lib/chat-tools";
import { getClientKey } from "@/lib/client-key";

export const runtime = "nodejs";
export const maxDuration = 30;

function errorResponse(
  error: string,
  status: number,
  extra?: { code?: string; headers?: HeadersInit },
) {
  const headers = new Headers(extra?.headers);
  headers.set("Cache-Control", "no-store");

  return NextResponse.json(
    { error, ...(extra?.code ? { code: extra.code } : {}) },
    { status, headers },
  );
}

export async function POST(req: Request) {
  const apiKey = process.env.AI_MODEL_API_KEY;
  if (!apiKey) {
    return errorResponse("AI assistant is temporarily unavailable.", 503);
  }

  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > CHAT_IMAGE_MAX_BYTES) {
    return errorResponse("Request body is too large.", 413);
  }

  let rawBody: string;
  let payload: unknown;
  try {
    rawBody = await req.text();
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  const parsed = parseChatRequest(payload, Buffer.byteLength(rawBody));
  if (!parsed.ok) return errorResponse(parsed.error, parsed.status);

  const { messages, locale, context, hasImage } = parsed.value;
  const quota = consumeChatQuota(
    chatRateLimiters,
    getClientKey(req) ?? UNKNOWN_CLIENT_KEY,
    hasImage,
  );
  if (!quota.allowed) {
    return errorResponse("Too many chat requests. Try again later.", 429, {
      code: "RATE_LIMITED",
      headers: { "Retry-After": String(quota.retryAfterSeconds) },
    });
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const [catalog, modelMessages] = await Promise.all([
      getAiCatalog(),
      convertToModelMessages(messages),
    ]);
    const system = [
      buildSystemPrompt(catalog, locale),
      buildPageContextPrompt(context, catalog, locale),
    ]
      .filter(Boolean)
      .join("\n\n");

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system,
      messages: modelMessages,
      tools: createChatTools(catalog, locale),
      stopWhen: isStepCount(3),
      // Gemini 2.5 counts thinking tokens toward the output cap, so the
      // thinking budget is capped too to leave room for the answer.
      maxOutputTokens: 1536,
      providerOptions: {
        google: { thinkingConfig: { thinkingBudget: 512 } },
      },
      abortSignal: req.signal,
    });

    return result.toUIMessageStreamResponse();
  } catch (error: unknown) {
    console.error("[Chat API Error]", error);
    return errorResponse("Unable to process the chat request.", 500);
  }
}
