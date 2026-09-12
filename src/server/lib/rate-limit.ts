import { db } from "../data/db";
import { rateLimits } from "../data/schema";
import { sql } from "drizzle-orm";
import { getTrustedClientIp } from "../auth/security";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs?: number;
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const resetAt = now + windowMs;

  const [result] = await db.insert(rateLimits).values({
    key,
    count: 1,
    resetAt
  }).onConflictDoUpdate({
    target: rateLimits.key,
    set: {
      count: sql`CASE WHEN rate_limits.reset_at < ${now} THEN 1 ELSE rate_limits.count + 1 END`,
      resetAt: sql`CASE WHEN rate_limits.reset_at < ${now} THEN ${resetAt} ELSE rate_limits.reset_at END`
    }
  }).returning();

  if (result.count > limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: result.resetAt,
      retryAfterMs: Math.max(0, result.resetAt - now),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - result.count),
    resetAt: result.resetAt,
  };
}

export const RATE_LIMITS = {
  auth: { limit: 5, windowMs: 15 * 60 * 1000 },
  ai: { limit: 20, windowMs: 60 * 1000 },
  webhook: { limit: 100, windowMs: 60 * 1000 },
  appointments: { limit: 30, windowMs: 60 * 1000 },
  general: { limit: 60, windowMs: 60 * 1000 },
};

/**
 * Returns the trusted client IP address.
 * Delegates to getTrustedClientIp() which uses a rightmost-XFF strategy
 * to prevent attackers from bypassing rate limits by injecting forged
 * X-Forwarded-For headers.
 */
export function getClientIp(request: Request): string {
  return getTrustedClientIp(request);
}
