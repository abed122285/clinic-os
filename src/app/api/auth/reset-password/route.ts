import { NextResponse } from "next/server";
import { verifySameOrigin, hashToken, getTrustedClientIp } from "@/server/auth/security";
import { checkResetPasswordRateLimit } from "@/server/auth/rate-limit";
import { hashPassword, getUserById } from "@/server/data/seed";
import { db } from "@/server/data/db";
import { passwordResetTokens, users, sessions } from "@/server/data/schema";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { eq, and, isNull, gt } from "drizzle-orm";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Cross-origin requests are not allowed." },
      { status: 403 }
    );
  }

  let body: { token?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!token) {
    return NextResponse.json(
      { ok: false, code: "INVALID_TOKEN", error: "Password reset token is required." },
      { status: 400 }
    );
  }

  if (!password || password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  // SEC-FIND-04: Upper-bound length limits before expensive operations
  if (token.length > 256) {
    return NextResponse.json(
      { ok: false, code: "INVALID_TOKEN", error: "This password reset link is invalid or has expired. Please request a new one." },
      { status: 400 }
    );
  }
  if (password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Password must not exceed 128 characters." },
      { status: 400 }
    );
  }

  const ip = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;

  // Rate Limiting (VULN-05): Prevent token brute force and endpoint abuse
  const rate = await checkResetPasswordRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many password reset attempts. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        retryAfter: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const hashed = hashToken(token);
    const now = new Date();

    // Verify token validity in database
    const [tokenRecord] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, hashed),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, now)
        )
      );

    if (!tokenRecord) {
      return NextResponse.json(
        {
          ok: false,
          code: "INVALID_TOKEN",
          error: "This password reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    const user = await getUserById(tokenRecord.userId);
    if (!user) {
      return NextResponse.json(
        { ok: false, code: "USER_NOT_FOUND", error: "User account no longer exists." },
        { status: 400 }
      );
    }

    const newPasswordHash = hashPassword(password);

    // Atomically update password, consume reset token, and revoke ALL active sessions across devices
    await db.transaction(async (tx) => {
      // 1. Update user password hash
      await tx
        .update(users)
        .set({ passwordHash: newPasswordHash })
        .where(eq(users.id, user.id));

      // 2. Mark token as consumed
      await tx
        .update(passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(eq(passwordResetTokens.id, tokenRecord.id));

      // 3. Revoke all active sessions for this user across all browsers/devices
      await tx
        .delete(sessions)
        .where(eq(sessions.userId, user.id));
    });

    // Record immutable audit event
    await recordAuditEvent({
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: "auth.password_reset_success",
      entityType: "auth",
      ipAddress: ip,
      userAgent,
    });

    console.log(
      JSON.stringify({
        event: "password_reset_succeeded",
        userId: user.id,
        ts: new Date().toISOString(),
      })
    );

    return NextResponse.json({
      ok: true,
      message: "Your password has been successfully reset. You can now sign in.",
    });
  } catch (err) {
    console.error("Password reset error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: "An unexpected error occurred during password reset. Please try again." },
      { status: 500 }
    );
  }
}
