/**
 * In-memory rate limiter for API route protection.
 *
 * For production at scale, replace with a Redis-backed solution
 * (e.g., @upstash/ratelimit). This in-memory approach works well
 * for single-instance deployments and Vercel serverless with low traffic.
 */

interface RateLimitRecord {
  count: number;
  lastReset: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

/**
 * Check if a request is within the rate limit.
 *
 * @param identifier - Unique key (e.g., `"register:<ip>"` or `"chat:<userId>"`)
 * @param limit - Maximum number of requests allowed in the window
 * @param windowMs - Time window in milliseconds
 * @returns Object with `success` (boolean) and `remaining` count
 */
export function rateLimit(
  identifier: string,
  limit: number = 10,
  windowMs: number = 60_000
): { success: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now - record.lastReset > windowMs) {
    rateLimitMap.set(identifier, { count: 1, lastReset: now });
    return { success: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    return { success: false, remaining: 0 };
  }

  record.count++;
  return { success: true, remaining: limit - record.count };
}

/**
 * Extract client IP address from a request for use as rate limit key.
 */
export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

// Periodic cleanup of stale entries (every 60 seconds)
if (typeof globalThis !== "undefined") {
  const CLEANUP_INTERVAL = 60_000;
  const MAX_AGE = 300_000; // 5 minutes

  const globalForRateLimit = globalThis as unknown as {
    _rateLimitCleanup?: ReturnType<typeof setInterval>;
  };

  if (!globalForRateLimit._rateLimitCleanup) {
    globalForRateLimit._rateLimitCleanup = setInterval(() => {
      const now = Date.now();
      for (const [key, val] of rateLimitMap.entries()) {
        if (now - val.lastReset > MAX_AGE) {
          rateLimitMap.delete(key);
        }
      }
    }, CLEANUP_INTERVAL);
  }
}
