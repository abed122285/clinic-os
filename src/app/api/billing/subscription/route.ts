import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getEffectiveSubscription } from "@/server/billing/entitlements";
import { subscriptionsRepository } from "@/server/data/repository";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { getTrustedClientIp } from "@/server/auth/security";

export async function GET() {
  const gate = await requireUserWith("billing.read");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  try {
    const data = await getEffectiveSubscription(gate.user.organizationId);
    return NextResponse.json({ ok: true, ...data });
  } catch (error) {
    console.error("[billing/subscription] GET error", error);
    return NextResponse.json({ ok: false, error: "Failed to retrieve subscription." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const gate = await requireUserWith("billing.manage");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "You do not have permission to manage billing." },
      { status: gate.status }
    );
  }

  let body: {
    planId?: unknown;
    status?: unknown;
    cancelAtPeriodEnd?: unknown;
    organizationId?: unknown;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  // Security Defense: Check for explicit IDOR tampering attempt
  if (typeof body.organizationId === "string" && body.organizationId !== gate.user.organizationId) {
    return NextResponse.json(
      { ok: false, error: "Cross-tenant billing modification is strictly forbidden." },
      { status: 403 }
    );
  }

  // Security Defense against Self-Service Plan Privilege Escalation (VULN-01):
  // The browser / client must NEVER be authoritative for plan tier or subscription status.
  // Real paid entitlement mutations require verified payment provider webhooks (e.g., Moyasar, Stripe).
  if (body.planId !== undefined || body.status !== undefined) {
    return NextResponse.json(
      {
        ok: false,
        code: "PAYMENT_PROVIDER_REQUIRED",
        error: "Plan upgrades and subscription status changes cannot be self-assigned. Verified payment checkout is required.",
      },
      { status: 403 }
    );
  }

  const current = await getEffectiveSubscription(gate.user.organizationId);
  const patch: Partial<{
    cancelAtPeriodEnd: boolean;
  }> = {};

  if (typeof body.cancelAtPeriodEnd === "boolean") {
    patch.cancelAtPeriodEnd = body.cancelAtPeriodEnd;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: false, error: "No valid update fields provided." }, { status: 400 });
  }

  const updatedSub = await subscriptionsRepository.update(gate.user.organizationId, patch);
  if (!updatedSub) {
    return NextResponse.json({ ok: false, error: "Subscription record not found." }, { status: 404 });
  }

  // Audit logging
  const ip = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;

  if (typeof patch.cancelAtPeriodEnd === "boolean") {
    await recordAuditEvent({
      organizationId: gate.user.organizationId,
      actorUserId: gate.user.id,
      actorName: gate.user.name,
      actorEmail: gate.user.email,
      action: "billing.cancel_at_period_end_changed",
      entityType: "subscription",
      entityId: updatedSub.id,
      metadata: {
        cancelAtPeriodEnd: patch.cancelAtPeriodEnd,
      },
      ipAddress: ip,
      userAgent,
    });
  }

  return NextResponse.json({
    ok: true,
    subscription: updatedSub,
    plan: current.plan,
  });
}
