import { NextResponse } from "next/server";
import { issueSessionCookie } from "@/server/auth/session";
import {
  checkLoginLockout,
  recordLoginFailure,
  recordLoginSuccess,
} from "@/server/auth/rate-limit";
import { findUserByEmail, verifyPassword, DUMMY_PASSWORD_HASH } from "@/server/data/seed";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { verifySameOrigin, getTrustedClientIp } from "@/server/auth/security";

function maskEmail(email: string): string {
  return email.replace(/^(.{2}).*?(@.*)$/, "$1***$2");
}

function sanitizeNext(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\n") || value.includes("\r")) return null;
  return value;
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Cross-origin requests are not allowed." },
      { status: 403 }
    );
  }

  let body: { email?: unknown; password?: unknown; next?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const next = sanitizeNext(body.next) ?? "/app";

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Enter your email and password." },
      { status: 400 }
    );
  }

  // SEC-FIND-04: Upper-bound length limits before expensive scrypt operations
  if (email.length > 254 || password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 400 }
    );
  }

  const ip = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;

  const lockout = await checkLoginLockout(ip, email);
  if (lockout.locked) {
    console.log(
      JSON.stringify({
        event: "login_locked",
        email: maskEmail(email),
        remainingSeconds: lockout.remainingSeconds,
        reason: lockout.reason,
        ts: new Date().toISOString(),
      })
    );
    const lockedUser = await findUserByEmail(email);
    if (lockedUser) {
      await recordAuditEvent({
        organizationId: lockedUser.organizationId,
        actorUserId: lockedUser.id,
        actorEmail: maskEmail(email),
        action: "auth.lockout",
        entityType: "auth",
        metadata: { remainingSeconds: lockout.remainingSeconds, reason: lockout.reason },
        ipAddress: ip,
        userAgent,
      });
    }
    return NextResponse.json(
      {
        ok: false,
        error: `Too many attempts. Try again in ${Math.ceil(lockout.remainingSeconds / 60)} minute(s).`,
        retryAfter: lockout.remainingSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(lockout.remainingSeconds) },
      }
    );
  }

  const user = (await findUserByEmail(email));

  // SEC-FIND-03: Always perform scrypt verification to eliminate timing side-channel.
  // When user doesn't exist, verify against a dummy hash so both paths take equivalent time.
  const passwordValid = verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!user || !passwordValid) {
    await recordLoginFailure(ip, email);
    console.log(
      JSON.stringify({
        event: "login_failed",
        email: maskEmail(email),
        ts: new Date().toISOString(),
      })
    );
    if (user) {
      await recordAuditEvent({
        organizationId: user.organizationId,
        actorUserId: user.id,
        actorEmail: maskEmail(email),
        action: "auth.login_failed",
        entityType: "auth",
        ipAddress: ip,
        userAgent,
      });
    }
    return NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 401 }
    );
  }

  await recordLoginSuccess(ip, email);
  await issueSessionCookie(user, { ipAddress: ip, userAgent });
  await recordAuditEvent({
    organizationId: user.organizationId,
    actorUserId: user.id,
    actorName: user.name,
    actorEmail: user.email,
    action: "auth.login_success",
    entityType: "auth",
    metadata: { role: user.role },
    ipAddress: ip,
    userAgent,
  });
  console.log(
    JSON.stringify({
      event: "login_succeeded",
      userId: user.id,
      orgId: user.organizationId,
      role: user.role,
      ts: new Date().toISOString(),
    })
  );

  return NextResponse.json({ ok: true, next });
}
