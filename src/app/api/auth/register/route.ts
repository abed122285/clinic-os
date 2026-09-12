import { NextResponse } from "next/server";
import { issueSessionCookie } from "@/server/auth/session";
import { verifySameOrigin, getTrustedClientIp } from "@/server/auth/security";
import { checkRegisterRateLimit } from "@/server/auth/rate-limit";
import { findUserByEmail, hashPassword } from "@/server/data/seed";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { db } from "@/server/data/db";
import {
  organizations,
  users,
  branches,
  branchMemberships,
  branchBookingRules,
  subscriptions,
} from "@/server/data/schema";
import { plansRepository } from "@/server/data/repository";
import { randomBytes } from "node:crypto";

function makeId(prefix: string) {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Cross-origin requests are not allowed." },
      { status: 403 }
    );
  }

  let body: {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    clinicName?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const clinicName = typeof body.clinicName === "string" ? body.clinicName.trim() : "";

  // SEC-FIND-04: Upper-bound length limits before any expensive cryptographic operations
  if (name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Name must not exceed 100 characters." },
      { status: 400 }
    );
  }
  if (clinicName.length > 150) {
    return NextResponse.json(
      { ok: false, error: "Clinic name must not exceed 150 characters." },
      { status: 400 }
    );
  }
  if (email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "Email address is too long." },
      { status: 400 }
    );
  }
  if (password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Password must not exceed 128 characters." },
      { status: 400 }
    );
  }

  // Validation
  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name (minimum 2 characters)." },
      { status: 400 }
    );
  }

  if (!clinicName || clinicName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your clinic name (minimum 2 characters)." },
      { status: 400 }
    );
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid work email address." },
      { status: 400 }
    );
  }

  if (!password || password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  const ip = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;

  // Rate Limiting (SEC-FIND-02): Apply rate limit BEFORE email lookup
  // to prevent unlimited account enumeration via 409 short-circuit.
  const rate = await checkRegisterRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many registration attempts. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        retryAfter: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  // Pre-check for duplicate email to avoid unnecessary db write transactions
  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      {
        ok: false,
        code: "EMAIL_EXISTS",
        error: "An account with this email already exists. Please sign in.",
      },
      { status: 409 }
    );
  }

  try {
    const orgId = makeId("org");
    const userId = makeId("usr");
    const branchId = makeId("brn");
    const passwordHash = hashPassword(password);
    const now = new Date();
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await plansRepository.seedDefaultPlans();

    // Atomic transaction ensures complete rollback if any insert fails or if email conflicts concurrently
    await db.transaction(async (tx) => {
      // 1. Create Organization
      await tx.insert(organizations).values({
        id: orgId,
        name: clinicName,
        plan: "Starter",
        createdAt: now,
      });

      // 2. Provision Subscription
      await tx.insert(subscriptions).values({
        id: makeId("sub"),
        organizationId: orgId,
        planId: "plan_starter",
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd,
        cancelAtPeriodEnd: false,
        createdAt: now,
        updatedAt: now,
      });

      // 3. Create Default Primary Branch
      await tx.insert(branches).values({
        id: branchId,
        organizationId: orgId,
        name: "Main Branch",
        code: "MAIN",
        city: "Riyadh",
        country: "SA",
        timezone: "Asia/Riyadh",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      // 4. Configure Default Booking Rules
      await tx.insert(branchBookingRules).values({
        id: makeId("bbr"),
        organizationId: orgId,
        branchId,
        timezone: "Asia/Riyadh",
        slotIntervalMinutes: 30,
        minNoticeHours: 2,
        maxAdvanceDays: 30,
        autoConfirm: true,
        createdAt: now,
        updatedAt: now,
      });

      // 5. Create Owner User
      await tx.insert(users).values({
        id: userId,
        email,
        name,
        role: "owner",
        organizationId: orgId,
        passwordHash,
        createdAt: now,
      });

      // 6. Bind Owner to Primary Branch
      await tx.insert(branchMemberships).values({
        id: makeId("brm"),
        organizationId: orgId,
        branchId,
        userId,
        isPrimary: true,
        createdAt: now,
      });
    });

    // 7. Record Immutable Audit Event
    await recordAuditEvent({
      organizationId: orgId,
      actorUserId: userId,
      actorName: name,
      actorEmail: email,
      action: "auth.register",
      entityType: "organization",
      metadata: { clinicName, branchId, role: "owner" },
      ipAddress: ip,
      userAgent,
    });

    // 8. Issue Secure Session Cookie
    const newUser = {
      id: userId,
      email,
      name,
      role: "owner" as const,
      organizationId: orgId,
      passwordHash,
    };
    await issueSessionCookie(newUser, { ipAddress: ip, userAgent });

    console.log(
      JSON.stringify({
        event: "user_registered",
        userId,
        orgId,
        clinicName,
        ts: new Date().toISOString(),
      })
    );

    return NextResponse.json({ ok: true, next: "/app" });
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string };
    if (
      errorObj?.code === "23505" ||
      errorObj?.message?.includes("users_email_unique") ||
      errorObj?.message?.includes("duplicate key")
    ) {
      return NextResponse.json(
        {
          ok: false,
          code: "EMAIL_EXISTS",
          error: "An account with this email already exists. Please sign in.",
        },
        { status: 409 }
      );
    }

    console.error("Registration error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: "An unexpected error occurred during registration. Please try again." },
      { status: 500 }
    );
  }
}
