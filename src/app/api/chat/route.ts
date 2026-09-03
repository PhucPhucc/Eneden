import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";

import { getAiSystemPrompt } from "@/lib/ai-catalog";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 64 * 1024;
const MAX_MESSAGES = 20;

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function hasValidMessageShape(value: unknown): value is UIMessage[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= MAX_MESSAGES &&
    value.every(
      (message) =>
        typeof message === "object" &&
        message !== null &&
        "role" in message &&
        typeof message.role === "string" &&
        "parts" in message &&
        Array.isArray(message.parts),
    )
  );
}

export async function POST(req: Request) {
  const apiKey = process.env.AI_MODEL_API_KEY;
  if (!apiKey) {
    return errorResponse("AI assistant is temporarily unavailable.", 503);
  }

  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return errorResponse("Request body is too large.", 413);
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("messages" in payload) ||
    !hasValidMessageShape(payload.messages)
  ) {
    return errorResponse("Invalid chat messages.", 400);
  }

  if (JSON.stringify(payload.messages).length > MAX_BODY_BYTES) {
    return errorResponse("Request body is too large.", 413);
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const [system, messages] = await Promise.all([
      getAiSystemPrompt(),
      convertToModelMessages(payload.messages),
    ]);

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system,
      messages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error: unknown) {
    console.error("[Chat API Error]", error);
    return errorResponse("Unable to process the chat request.", 500);
  }
}
