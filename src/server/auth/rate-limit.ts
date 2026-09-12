import { db } from "../data/db";
import { authLockouts, rateLimits } from "../data/schema";
import { eq, sql } from "drizzle-orm";

const MAX_PAIR_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 30;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function getLockRemainingSeconds(key: string): Promise<number> {
  const [attempt] = await db.select().from(authLockouts).where(eq(authLockouts.key, key));
  if (!attempt) return 0;
  const now = Date.now();
  if (attempt.lockedUntil > now) {
    return Math.ceil((attempt.lockedUntil - now) / 1000);
  }
  return 0;
}

export async function registerFailure(
  key: string,
  maxAttempts = MAX_PAIR_ATTEMPTS,
  lockDurationMs = LOCK_DURATION_MS
): Promise<void> {
  const now = Date.now();
  await db.insert(authLockouts).values({
    key,
    count: 1,
    lockedUntil: 0
  }).onConflictDoUpdate({
    target: authLockouts.key,
    set: {
      count: sql`auth_lockouts.count + 1`,
      lockedUntil: sql`CASE WHEN auth_lockouts.count + 1 >= ${maxAttempts} THEN ${now + lockDurationMs} ELSE auth_lockouts.locked_until END`
    }
  });
}

export async function clearFailures(key: string): Promise<void> {
  await db.delete(authLockouts).where(eq(authLockouts.key, key));
}

/**
 * Checks login rate limiting / lockout across two dimensions (SEC-FIND-01):
 * 1. IP + Email pair lockout (5 failed attempts) — blocks brute-force from a specific IP
 * 2. IP horizontal spraying lockout (30 failed attempts across all emails) — blocks password spraying
 *
 * Note: A global email-only lockout dimension was intentionally removed because it
 * allowed external attackers to deny service to any account by flooding failed logins
 * from their own IP. The pair key already prevents brute-force per-IP, and the IP key
 * prevents horizontal spraying.
 */
export async function checkLoginLockout(
  ip: string,
  email: string
): Promise<{ locked: boolean; remainingSeconds: number; reason?: string }> {
  const pairKey = `login:pair:${ip}:${email}`;
  const ipKey = `login:ip:${ip}`;

  const [pairRemaining, ipRemaining] = await Promise.all([
    getLockRemainingSeconds(pairKey),
    getLockRemainingSeconds(ipKey),
  ]);

  if (pairRemaining > 0) {
    return { locked: true, remainingSeconds: pairRemaining, reason: "pair" };
  }
  if (ipRemaining > 0) {
    return { locked: true, remainingSeconds: ipRemaining, reason: "ip" };
  }

  return { locked: false, remainingSeconds: 0 };
}

/**
 * Records a failed login attempt across pair and IP dimensions.
 */
export async function recordLoginFailure(ip: string, email: string): Promise<void> {
  const pairKey = `login:pair:${ip}:${email}`;
  const ipKey = `login:ip:${ip}`;

  await Promise.all([
    registerFailure(pairKey, MAX_PAIR_ATTEMPTS, LOCK_DURATION_MS),
    registerFailure(ipKey, MAX_IP_ATTEMPTS, LOCK_DURATION_MS),
  ]);
}

/**
 * Clears failed login attempts for an authenticated user.
 */
export async function recordLoginSuccess(ip: string, email: string): Promise<void> {
  const pairKey = `login:pair:${ip}:${email}`;
  await clearFailures(pairKey);
}

/**
 * General window-based rate limiter using the PostgreSQL rateLimits table.
 */
export async function checkWindowRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number; retryAfterSeconds: number }> {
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
      retryAfterSeconds: Math.ceil(Math.max(0, result.resetAt - now) / 1000),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - result.count),
    resetAt: result.resetAt,
    retryAfterSeconds: 0,
  };
}

/**
 * Rate limit registration attempts: max 5 registrations per 15 minutes per IP.
 */
export async function checkRegisterRateLimit(ip: string) {
  return checkWindowRateLimit(`register:ip:${ip}`, 5, 15 * 60 * 1000);
}

/**
 * Rate limit password reset requests:
 * - max 3 requests per 15 minutes per email (prevents inbox spamming & quota exhaustion)
 * - max 10 requests per 15 minutes per IP
 */
export async function checkForgotPasswordRateLimit(ip: string, email: string) {
  const ipCheck = await checkWindowRateLimit(`forgot:ip:${ip}`, 10, 15 * 60 * 1000);
  if (!ipCheck.allowed) return ipCheck;

  const emailCheck = await checkWindowRateLimit(`forgot:email:${email}`, 3, 15 * 60 * 1000);
  return emailCheck;
}

/**
 * Rate limit password reset token attempts: max 10 attempts per 15 minutes per IP.
 */
export async function checkResetPasswordRateLimit(ip: string) {
  return checkWindowRateLimit(`reset:ip:${ip}`, 10, 15 * 60 * 1000);
}
