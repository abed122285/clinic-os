import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getEffectiveSubscription } from "@/server/billing/entitlements";
import { getOrganizationUsage } from "@/server/billing/usage";

export async function GET() {
  const gate = await requireUserWith("billing.read");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  try {
    const { subscription, plan, effectiveStatus } = await getEffectiveSubscription(
      gate.user.organizationId
    );

    const periodStart = new Date(subscription.currentPeriodStart);
    const periodEnd = new Date(subscription.currentPeriodEnd);

    const usage = await getOrganizationUsage(
      gate.user.organizationId,
      plan.limits,
      periodStart,
      periodEnd
    );

    return NextResponse.json({
      ok: true,
      usage,
      limits: plan.limits,
      features: plan.features,
      effectiveStatus,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        trialEnd: subscription.trialEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      },
      plan: {
        id: plan.id,
        key: plan.key,
        name: plan.name,
        monthlyPrice: plan.monthlyPrice,
        annualPrice: plan.annualPrice,
        currency: plan.currency,
      },
    });
  } catch (error) {
    console.error("[billing/usage] GET error", error);
    return NextResponse.json({ ok: false, error: "Failed to calculate usage." }, { status: 500 });
  }
}
