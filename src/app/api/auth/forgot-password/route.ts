import { NextResponse } from "next/server";
import { verifySameOrigin, generateSecureToken, hashToken, getTrustedClientIp } from "@/server/auth/security";
import { checkForgotPasswordRateLimit } from "@/server/auth/rate-limit";
import { findUserByEmail } from "@/server/data/seed";
import { db } from "@/server/data/db";
import { passwordResetTokens } from "@/server/data/schema";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { eq, and, isNull } from "drizzle-orm";
import { randomBytes } from "node:crypto";

function makeId(prefix: string) {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Cross-origin requests are not allowed." },
      { status: 403 }
    );
  }

  let body: { email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid work email address." },
      { status: 400 }
    );
  }

  // SEC-FIND-04: Upper-bound length limit
  if (email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "Email address is too long." },
      { status: 400 }
    );
  }

  const ip = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;

  // Rate Limiting (VULN-05): Prevent email flooding and provider quota exhaustion
  const rate = await checkForgotPasswordRateLimit(ip, email);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many password reset requests. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        retryAfter: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const user = await findUserByEmail(email);

    // Defense against account enumeration: Always return identical generic success message
    const genericResponse = {
      ok: true,
      message: "If an account exists for this email, you will receive password reset instructions shortly.",
    };

    if (!user) {
      return NextResponse.json(genericResponse);
    }

    // Generate cryptographically secure random token (256 bits entropy)
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    // Invalidate any previously generated unused tokens for this user
    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          isNull(passwordResetTokens.usedAt)
        )
      );

    // Persist new token hash in database
    await db.insert(passwordResetTokens).values({
      id: makeId("rst"),
      userId: user.id,
      tokenHash,
      expiresAt,
      createdAt: new Date(),
    });

    // Record immutable audit event
    await recordAuditEvent({
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: "auth.password_reset_requested",
      entityType: "auth",
      ipAddress: ip,
      userAgent,
    });

    // Log the secure recovery event. In production, this dispatches via email provider.
    console.log(
      JSON.stringify({
        event: "password_reset_requested",
        userId: user.id,
        email: user.email.replace(/^(.{2}).*?(@.*)$/, "$1***$2"),
        expiresAt: expiresAt.toISOString(),
        ts: new Date().toISOString(),
      })
    );

    return NextResponse.json(genericResponse);
  } catch (err) {
    console.error("Forgot password error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
