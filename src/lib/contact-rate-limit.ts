export interface ContactRateLimitOptions {
  maxRequests: number;
  windowMs: number;
  maxTrackedClients: number;
}

export interface ContactRateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export function createContactRateLimiter(options: ContactRateLimitOptions) {
  const entries = new Map<string, RateLimitEntry>();

  const pruneEntries = (now: number) => {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= now) entries.delete(key);
    }

    while (entries.size >= options.maxTrackedClients) {
      const oldestKey = entries.keys().next().value as string | undefined;
      if (!oldestKey) break;
      entries.delete(oldestKey);
    }
  };

  return {
    consume(key: string, now = Date.now()): ContactRateLimitResult {
      const current = entries.get(key);

      if (!current || current.resetAt <= now) {
        if (entries.size >= options.maxTrackedClients) pruneEntries(now);

        entries.set(key, { count: 1, resetAt: now + options.windowMs });
        return {
          allowed: true,
          remaining: Math.max(0, options.maxRequests - 1),
          retryAfterSeconds: Math.ceil(options.windowMs / 1000),
        };
      }

      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((current.resetAt - now) / 1000),
      );

      if (current.count >= options.maxRequests) {
        return { allowed: false, remaining: 0, retryAfterSeconds };
      }

      current.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - current.count),
        retryAfterSeconds,
      };
    },
  };
}

export const contactRateLimiter = createContactRateLimiter({
  maxRequests: 5,
  windowMs: 10 * 60 * 1000,
  maxTrackedClients: 5_000,
});
