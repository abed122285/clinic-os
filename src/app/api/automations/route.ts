import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { requireUserWith } from "@/server/auth/guard";
import { automationRulesRepository, branchesRepository } from "@/server/data/repository";
import { checkLimit } from "@/server/billing/entitlements";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";
import { TriggerType, AutomationCondition, AutomationAction } from "@/lib/types";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("automation.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const url = new URL(request.url);
  const branchId = url.searchParams.get("branchId") || undefined;
  const triggerType = (url.searchParams.get("triggerType") as TriggerType) || undefined;
  const isActiveParam = url.searchParams.get("isActive");
  const isActive = isActiveParam !== null ? isActiveParam === "true" : undefined;

  const rules = await automationRulesRepository.list(session.org, {
    branchId,
    triggerType,
    isActive,
  });

  return NextResponse.json({ ok: true, rules });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("automation.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  // 1. Check SaaS Plan Entitlements
  const limitCheck = await checkLimit(session.org, "automationRules");
  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: limitCheck.reason || "Maximum automation rules limit reached for your plan.",
        code: "PLAN_LIMIT_REACHED",
      },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : null;
  const triggerType = typeof body.triggerType === "string" ? body.triggerType.trim() : "";
  const branchId = typeof body.branchId === "string" && body.branchId.trim().length > 0 ? body.branchId.trim() : null;
  const conditions = Array.isArray(body.conditions) ? (body.conditions as AutomationCondition[]) : [];
  const actions = Array.isArray(body.actions) ? (body.actions as AutomationAction[]) : [];
  const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

  if (!name) {
    return NextResponse.json({ ok: false, error: "Rule name is required" }, { status: 400 });
  }

  if (!triggerType) {
    return NextResponse.json({ ok: false, error: "Valid triggerType is required" }, { status: 400 });
  }

  // Branch IDOR validation
  if (branchId) {
    const branch = await branchesRepository.get(session.org, branchId);
    if (!branch) {
      return NextResponse.json(
        { ok: false, error: "Branch not found or does not belong to your organization" },
        { status: 400 }
      );
    }
  }

  const rule = await automationRulesRepository.create(session.org, {
    name,
    description,
    triggerType: triggerType as TriggerType,
    conditions,
    actions,
    branchId,
    isActive,
    createdBy: session.sub,
  });

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorEmail: session.email,
    actorName: session.name,
    action: "automation_rule.created",
    entityType: "automation_rule",
    entityId: rule.id,
    metadata: { name: rule.name, triggerType: rule.triggerType, branchId: rule.branchId },
    ...extractClientContext(request),
  });

  return NextResponse.json({ ok: true, rule }, { status: 201 });
}
