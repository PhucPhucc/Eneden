import type { UIMessage } from "ai";

import { defaultLocale, hasLocale, type Locale } from "@/i18n/config";
import type { ContactRateLimitResult } from "@/lib/contact-rate-limit";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";
import { isOneOf, isRecord, isSlug } from "@/lib/guards";

export const CHAT_MAX_MESSAGES = 20;
/** Body limit for a text-only conversation. */
export const CHAT_TEXT_MAX_BYTES = 64 * 1024;
/** Body limit when the last message carries a photo. */
export const CHAT_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const CHAT_IMAGE_URL_MAX_CHARS = 1.5 * 1024 * 1024;
export const CHAT_MAX_USER_TEXT_CHARS = 2000;
export const CHAT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const PAGE_KINDS = ["animal", "park"] as const;

export interface ChatPageContext {
  kind: (typeof PAGE_KINDS)[number];
  slug: string;
}

export interface ChatRequest {
  messages: UIMessage[];
  locale: Locale;
  context: ChatPageContext | null;
  hasImage: boolean;
}

export type ChatRequestResult =
  | { ok: true; value: ChatRequest }
  | { ok: false; status: 400 | 413; error: string };

const invalid = (error: string): ChatRequestResult => ({
  ok: false,
  status: 400,
  error,
});

/** A page the visitor is on; anything malformed is dropped rather than rejected. */
export function parseChatPageContext(value: unknown): ChatPageContext | null {
  if (!isRecord(value)) return null;
  if (!isOneOf(PAGE_KINDS, value.kind) || !isSlug(value.slug)) return null;

  return { kind: value.kind, slug: value.slug };
}

function isImagePart(part: Record<string, unknown>): boolean {
  return (
    isOneOf(CHAT_IMAGE_TYPES, part.mediaType) &&
    typeof part.url === "string" &&
    part.url.startsWith(`data:${part.mediaType};base64,`) &&
    part.url.length <= CHAT_IMAGE_URL_MAX_CHARS
  );
}

function userTextLength(parts: readonly Record<string, unknown>[]): number {
  return parts.reduce(
    (total, part) =>
      part.type === "text" && typeof part.text === "string"
        ? total + part.text.length
        : total,
    0,
  );
}

/**
 * Validates a `/api/chat` body. Only the visitor's latest message may carry a
 * photo, and clients cannot inject system messages.
 */
export function parseChatRequest(
  payload: unknown,
  bodyBytes: number,
): ChatRequestResult {
  if (bodyBytes > CHAT_IMAGE_MAX_BYTES) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  if (!isRecord(payload) || !Array.isArray(payload.messages)) {
    return invalid("Invalid chat messages.");
  }

  const messages: unknown[] = payload.messages;
  if (messages.length === 0 || messages.length > CHAT_MAX_MESSAGES) {
    return invalid("Invalid chat messages.");
  }

  let imageCount = 0;
  for (const [index, message] of messages.entries()) {
    if (
      !isRecord(message) ||
      (message.role !== "user" && message.role !== "assistant") ||
      !Array.isArray(message.parts) ||
      !message.parts.every(isRecord)
    ) {
      return invalid("Invalid chat messages.");
    }

    const parts: Record<string, unknown>[] = message.parts;
    const isLast = index === messages.length - 1;

    if (isLast && message.role !== "user") {
      return invalid("The last message must come from the visitor.");
    }

    if (message.role !== "user") continue;

    for (const part of parts) {
      if (part.type === "text") continue;
      if (part.type !== "file" || !isLast || !isImagePart(part)) {
        return invalid("Unsupported message content.");
      }
      imageCount += 1;
    }

    if (isLast && userTextLength(parts) > CHAT_MAX_USER_TEXT_CHARS) {
      return invalid("The message is too long.");
    }
  }

  if (imageCount > 1) return invalid("Send one photo at a time.");

  const hasImage = imageCount === 1;
  if (!hasImage && bodyBytes > CHAT_TEXT_MAX_BYTES) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  return {
    ok: true,
    value: {
      messages: messages as UIMessage[],
      locale:
        typeof payload.locale === "string" && hasLocale(payload.locale)
          ? payload.locale
          : defaultLocale,
      context: parseChatPageContext(payload.context),
      hasImage,
    },
  };
}

type RateLimiter = ReturnType<typeof createContactRateLimiter>;

export interface ChatRateLimiters {
  all: RateLimiter;
  image: RateLimiter;
}

// Per-instance brakes on Gemini spend, like the contact form's. Multiple
// serverless instances each keep their own counts.
export const chatRateLimiters: ChatRateLimiters = {
  all: createContactRateLimiter({
    maxRequests: 20,
    windowMs: 10 * 60 * 1000,
    maxTrackedClients: 5_000,
  }),
  image: createContactRateLimiter({
    maxRequests: 5,
    windowMs: 10 * 60 * 1000,
    maxTrackedClients: 5_000,
  }),
};

/** Visitors without a forwarded address share one bucket. */
export const UNKNOWN_CLIENT_KEY = "unknown";

export function consumeChatQuota(
  limiters: ChatRateLimiters,
  clientKey: string,
  hasImage: boolean,
  now = Date.now(),
): ContactRateLimitResult {
  const result = limiters.all.consume(clientKey, now);
  if (!result.allowed || !hasImage) return result;

  return limiters.image.consume(clientKey, now);
}
