import { createHash, randomUUID } from "node:crypto";

import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { contactRateLimiter } from "@/lib/contact-rate-limit";
import {
  CONTACT_REQUEST_MAX_BYTES,
  validateContactSubmission,
} from "@/lib/contact-submission";
import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

class PayloadTooLargeError extends Error {}

function jsonResponse(
  body: unknown,
  status: number,
  additionalHeaders?: HeadersInit,
) {
  const headers = new Headers(additionalHeaders);
  headers.set("Cache-Control", "no-store");

  return NextResponse.json(body, {
    status,
    headers,
  });
}

function errorResponse(
  code: string,
  message: string,
  status: number,
  extra?: { fieldErrors?: unknown; headers?: HeadersInit },
) {
  return jsonResponse(
    {
      success: false,
      error: {
        code,
        message,
        ...(extra?.fieldErrors ? { fieldErrors: extra.fieldErrors } : {}),
      },
    },
    status,
    extra?.headers,
  );
}

const payloadTooLarge = () =>
  errorResponse(
    "PAYLOAD_TOO_LARGE",
    "The contact submission is too large.",
    413,
  );
const invalidJson = () =>
  errorResponse(
    "INVALID_JSON",
    "The request body must contain valid JSON.",
    400,
  );

function getContactClientKey(request: Request): string | null {
  const forwardedFor = request.headers
    .get("x-forwarded-for")
    ?.split(",", 1)[0]
    ?.trim();
  const address = forwardedFor || request.headers.get("x-real-ip")?.trim();
  if (!address) return null;

  return createHash("sha256").update(address).digest("hex");
}

function acceptsJson(request: Request): boolean {
  const contentType = request.headers.get("content-type");
  if (!contentType) return false;

  const mediaType = contentType.split(";", 1)[0]?.trim().toLowerCase();
  return (
    mediaType === "application/json" || Boolean(mediaType?.endsWith("+json"))
  );
}

function declaredBodyIsTooLarge(request: Request): boolean {
  const rawLength = request.headers.get("content-length");
  if (!rawLength) return false;

  const length = Number(rawLength);
  return Number.isFinite(length) && length > CONTACT_REQUEST_MAX_BYTES;
}

async function readBodyWithLimit(request: Request): Promise<string> {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytesRead = 0;
  let body = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    bytesRead += value.byteLength;
    if (bytesRead > CONTACT_REQUEST_MAX_BYTES) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }

    body += decoder.decode(value, { stream: true });
  }

  return body + decoder.decode();
}

export async function POST(request: Request) {
  if (!acceptsJson(request)) {
    return errorResponse(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  }

  if (declaredBodyIsTooLarge(request)) {
    return payloadTooLarge();
  }

  let rawBody: string;
  try {
    rawBody = await readBodyWithLimit(request);
  } catch (error: unknown) {
    if (error instanceof PayloadTooLargeError) {
      return payloadTooLarge();
    }

    return invalidJson();
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    return invalidJson();
  }

  const validation = validateContactSubmission(payload);

  // Return the same successful shape bots see from a real submission so the
  // honeypot cannot be used to tune automated spam. Nothing is persisted.
  if (!validation.ok && validation.reason === "spam") {
    return jsonResponse({ success: true, id: randomUUID() }, 201);
  }

  if (!validation.ok) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Please check the submitted fields.",
      400,
      { fieldErrors: validation.fieldErrors },
    );
  }

  // A lightweight per-instance brake for repeated valid submissions. Vercel
  // may run multiple instances, so durable abuse protection should still use
  // an edge/shared limiter or bot challenge if traffic requires it.
  const clientKey = getContactClientKey(request);
  if (clientKey) {
    const rateLimit = contactRateLimiter.consume(clientKey);
    if (!rateLimit.allowed) {
      return errorResponse(
        "RATE_LIMITED",
        "Too many contact submissions. Please try again later.",
        429,
        { headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }
  }

  try {
    const document = await getAdminDb()
      .collection("contactSubmissions")
      .add({
        ...validation.value,
        status: "new",
        source: "about-us",
        schemaVersion: 1,
        createdAt: FieldValue.serverTimestamp(),
      });

    return jsonResponse({ success: true, id: document.id }, 201);
  } catch (error: unknown) {
    console.error("[Contact Submission Error]", error);
    return errorResponse(
      "SUBMISSION_FAILED",
      "The contact submission could not be saved.",
      500,
    );
  }
}
