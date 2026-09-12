import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getSession } from "@/server/auth/session";
import { branchesRepository, branchWorkingHoursRepository, workingHoursRepository } from "@/server/data/repository";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const { id: branchId } = await params;
  const branch = await branchesRepository.get(session.org, branchId);
  if (!branch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  let hours = await branchWorkingHoursRepository.list(session.org, branchId);
  let isOverride = true;

  if (hours.length === 0) {
    // Fall back to organization working hours
    const orgHours = await workingHoursRepository.list(session.org);
    hours = orgHours.map((h) => ({
      id: `fallback_${h.id}`,
      organizationId: session.org,
      branchId,
      dayOfWeek: h.dayOfWeek,
      openTime: h.openTime,
      closeTime: h.closeTime,
      isClosed: h.isClosed,
      createdAt: h.createdAt,
      updatedAt: h.updatedAt,
    }));
    isOverride = false;
  }

  return NextResponse.json({ ok: true, hours, isOverride });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const { id: branchId } = await params;
  const branch = await branchesRepository.get(session.org, branchId);
  if (!branch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  let body: { days: Array<{ dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!Array.isArray(body.days)) {
    return NextResponse.json({ ok: false, error: "days array is required" }, { status: 400 });
  }

  const updatedHours = await branchWorkingHoursRepository.setWeek(session.org, branchId, body.days);

  // Audit event
  const { ipAddress, userAgent } = extractClientContext(request);
  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorName: session.name,
    actorEmail: session.email,
    action: "branch.working_hours_updated",
    entityType: "branch",
    entityId: branchId,
    metadata: {
      branchName: branch.name,
      branchCode: branch.code,
      daysConfigured: body.days.length,
    },
    ipAddress,
    userAgent,
  });

  return NextResponse.json({ ok: true, hours: updatedHours });
}
