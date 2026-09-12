import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { departmentsRepository, servicesRepository } from "@/server/data/repository";
import { validateService } from "@/server/data/validation";
import { recordAuditEvent } from "@/server/audit/audit-service";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const gate = await requireUserWith("services.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage services." }, { status: gate.status });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const existing = (await servicesRepository.get(gate.user.organizationId, id));
  if (!existing) return NextResponse.json({ ok: false, error: "Service not found." }, { status: 404 });

  const departmentIds = (await departmentsRepository.list(gate.user.organizationId)).map((d) => d.id);
  const parsed = validateService(body, departmentIds);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const item = (await servicesRepository.update(gate.user.organizationId, id, parsed.value));
  if (!item) return NextResponse.json({ ok: false, error: "Service not found." }, { status: 404 });

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "service.updated",
    entityType: "service",
    entityId: id,
    metadata: { name: item.name, price: item.price, priceType: item.priceType },
  });

  return NextResponse.json({ ok: true, item });
}

export async function DELETE(_request: Request, { params }: Params) {
  const gate = await requireUserWith("services.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage services." }, { status: gate.status });
  }
  const { id } = await params;

  const deleted = (await servicesRepository.delete(gate.user.organizationId, id));
  if (!deleted) return NextResponse.json({ ok: false, error: "Service not found." }, { status: 404 });

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "service.deleted",
    entityType: "service",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
