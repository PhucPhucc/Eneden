import { createHash } from "node:crypto";

/** Hashed client address for per-visitor rate limits; null when unknown. */
export function getClientKey(request: Request): string | null {
  const forwardedFor = request.headers
    .get("x-forwarded-for")
    ?.split(",", 1)[0]
    ?.trim();
  const address = forwardedFor || request.headers.get("x-real-ip")?.trim();
  if (!address) return null;

  return createHash("sha256").update(address).digest("hex");
}
