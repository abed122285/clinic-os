import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { bookingRulesRepository } from "@/server/data/repository";
import { validateBookingRules } from "@/server/data/validation";
import { recordAuditEvent } from "@/server/audit/audit-service";

export async function GET() {
  const gate = await requireUserWith("services.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  const rules = await bookingRulesRepository.getOrCreateDefault(gate.user.organizationId);
  return NextResponse.json({ ok: true, rules });
}

export async function PUT(request: Request) {
  const gate = await requireUserWith("services.manage");
  if (!gate.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage booking rules.",
      },
      { status: gate.status }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const res = validateBookingRules(body);
  if (!res.ok) {
    return NextResponse.json({ ok: false, errors: res.errors }, { status: 400 });
  }

  const rules = await bookingRulesRepository.update(gate.user.organizationId, res.value);
  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "settings.booking_rules_updated",
    entityType: "settings",
    metadata: { timezone: rules.timezone, autoConfirm: rules.autoConfirm },
  });
  return NextResponse.json({ ok: true, rules });
}
