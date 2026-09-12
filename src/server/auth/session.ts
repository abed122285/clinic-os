import { cookies } from "next/headers";
import { createSessionToken, verifySessionToken } from "../session-crypto";
import { db } from "../data/db";
import { sessions } from "../data/schema";
import { eq, and, gt } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { hashToken } from "./security";
import type { Role, SessionPayload } from "@/lib/types";

export const SESSION_COOKIE = "clinicos_session";
export const HOST_SESSION_COOKIE = "__Host-clinicos_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function getActiveSessionCookieName(): string {
  return process.env.NODE_ENV === "production" ? HOST_SESSION_COOKIE : SESSION_COOKIE;
}

function cookieOptions(maxAge: number) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProd,
    path: "/",
    maxAge,
  };
}

function makeSessionId(): string {
  return `ses_${randomBytes(12).toString("hex")}`;
}

export async function issueSessionCookie(
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
    organizationId: string;
  },
  context?: {
    ipAddress?: string | null;
    userAgent?: string | null;
  }
): Promise<{ sessionId: string }> {
  const sessionId = makeSessionId();
  const rawTokenEntropy = randomBytes(32).toString("hex");
  const sessionTokenHash = hashToken(rawTokenEntropy);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  // 1. Persist session state in PostgreSQL
  try {
    await db.insert(sessions).values({
      id: sessionId,
      userId: user.id,
      organizationId: user.organizationId,
      sessionTokenHash,
      expiresAt,
      createdAt: new Date(),
      lastActiveAt: new Date(),
      ipAddress: context?.ipAddress || null,
      userAgent: context?.userAgent ? context.userAgent.slice(0, 255) : null,
    });
  } catch (err) {
    console.error("Failed to persist session to database:", err);
  }

  // 2. Create signed HMAC session token containing sid for edge & server validation
  const token = await createSessionToken(
    {
      sub: user.id,
      org: user.organizationId,
      role: user.role,
      name: user.name,
      email: user.email,
      sid: sessionId,
    },
    SESSION_TTL_SECONDS
  );

  // 3. Set HTTP-only secure cookie (with __Host- prefix in production)
  try {
    const store = await cookies();
    const cookieName = getActiveSessionCookieName();
    store.set(cookieName, token, cookieOptions(SESSION_TTL_SECONDS));
  } catch {
    // Outside Next.js request scope
  }

  return { sessionId };
}

export async function clearSessionCookie(): Promise<void> {
  try {
    const store = await cookies();
    const token = store.get(HOST_SESSION_COOKIE)?.value || store.get(SESSION_COOKIE)?.value;
    if (token) {
      const payload = await verifySessionToken(token);
      if (payload?.sid) {
        // Delete server-side session from database
        await db
          .delete(sessions)
          .where(eq(sessions.id, payload.sid))
          .catch(() => {});
      }
    }
    // Clear both possible cookie names safely
    store.set(HOST_SESSION_COOKIE, "", cookieOptions(0));
    store.set(SESSION_COOKIE, "", cookieOptions(0));
  } catch {
    // Outside Next.js request scope
  }
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  try {
    await db.delete(sessions).where(eq(sessions.userId, userId));
  } catch (err) {
    console.error("Failed to revoke user sessions:", err);
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const store = await cookies();
    const rawToken = store.get(HOST_SESSION_COOKIE)?.value || store.get(SESSION_COOKIE)?.value;
    const payload = await verifySessionToken(rawToken);
    if (!payload) return null;

    // Database Authority: sid MUST exist on every authenticated session (VULN-04)
    if (!payload.sid) {
      return null;
    }

    const [record] = await db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        expiresAt: sessions.expiresAt,
        lastActiveAt: sessions.lastActiveAt,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.id, payload.sid),
          gt(sessions.expiresAt, new Date())
        )
      );

    if (!record) {
      // Session was deleted, revoked, or expired in PostgreSQL
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
