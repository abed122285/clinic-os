import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { requireUserWith } from "@/server/auth/guard";
import { automationRulesRepository, branchesRepository } from "@/server/data/repository";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";
import { TriggerType, AutomationCondition, AutomationAction } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

async function readId(params: Promise<{ id: string }> | { params: Promise<{ id: string }> }): Promise<string> {
  const p = "params" in params ? await params.params : await params;
  return p.id ?? "";
}

export async function GET(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("automation.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const id = await readId(params);
  const rule = await automationRulesRepository.get(session.org, id);
  if (!rule) {
    return NextResponse.json({ ok: false, error: "Rule not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, rule });
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("automation.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const id = await readId(params);
  const existing = await automationRulesRepository.get(session.org, id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Rule not found" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  // Branch IDOR validation if branchId is modified
  const branchId = typeof body.branchId === "string" ? body.branchId.trim() : body.branchId === null ? null : undefined;
  if (branchId) {
    const branch = await branchesRepository.get(session.org, branchId);
    if (!branch) {
      return NextResponse.json(
        { ok: false, error: "Branch not found or does not belong to your organization" },
        { status: 400 }
      );
    }
  }

  const updated = await automationRulesRepository.update(session.org, id, {
    name: typeof body.name === "string" ? body.name.trim() : undefined,
    description: typeof body.description === "string" ? body.description.trim() : body.description === null ? null : undefined,
    triggerType: body.triggerType ? (body.triggerType as TriggerType) : undefined,
    conditions: Array.isArray(body.conditions) ? (body.conditions as AutomationCondition[]) : undefined,
    actions: Array.isArray(body.actions) ? (body.actions as AutomationAction[]) : undefined,
    branchId,
    isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
  });

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorEmail: session.email,
    actorName: session.name,
    action: "automation_rule.updated",
    entityType: "automation_rule",
    entityId: id,
    metadata: { updates: body },
    ...extractClientContext(request),
  });

  return NextResponse.json({ ok: true, rule: updated });
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("automation.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const id = await readId(params);
  const existing = await automationRulesRepository.get(session.org, id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Rule not found" }, { status: 404 });
  }

  const success = await automationRulesRepository.delete(session.org, id);

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorEmail: session.email,
    actorName: session.name,
    action: "automation_rule.deleted",
    entityType: "automation_rule",
    entityId: id,
    metadata: { name: existing.name },
    ...extractClientContext(request),
  });

  return NextResponse.json({ ok: success });
}
