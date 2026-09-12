import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { departmentsRepository, servicesRepository } from "@/server/data/repository";
import { validateService } from "@/server/data/validation";
import { recordAuditEvent } from "@/server/audit/audit-service";
import type { ContentStatus } from "@/lib/types";

export async function GET(request: Request) {
  const gate = await requireUserWith("services.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const url = new URL(request.url);
  const status = (url.searchParams.get("status") as ContentStatus) || undefined;
  const departmentId = url.searchParams.get("departmentId") || undefined;
  const search = url.searchParams.get("search") || undefined;
  const services = await servicesRepository.list(gate.user.organizationId, { status, departmentId, search });
  return NextResponse.json({ ok: true, services });
}

export async function POST(request: Request) {
  const gate = await requireUserWith("services.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage services." }, { status: gate.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const departmentIds = (await departmentsRepository.list(gate.user.organizationId)).map((d) => d.id);
  const parsed = validateService(body, departmentIds);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const item = (await servicesRepository.create(gate.user.organizationId, parsed.value));
  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "service.created",
    entityType: "service",
    entityId: item.id,
    metadata: { name: item.name, price: item.price, priceType: item.priceType },
  });
  return NextResponse.json({ ok: true, item }, { status: 201 });
}
