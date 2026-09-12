import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { workingHoursRepository } from "@/server/data/repository";
import { validateWorkingHour } from "@/server/data/validation";
import { recordAuditEvent } from "@/server/audit/audit-service";

const DEFAULT_HOURS = [
  { dayOfWeek: 0, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Sunday
  { dayOfWeek: 1, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Monday
  { dayOfWeek: 2, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Tuesday
  { dayOfWeek: 3, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Wednesday
  { dayOfWeek: 4, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Thursday
  { dayOfWeek: 5, openTime: "", closeTime: "", isClosed: true }, // Friday closed
  { dayOfWeek: 6, openTime: "09:00", closeTime: "21:00", isClosed: false }, // Saturday
];

export async function GET() {
  const gate = await requireUserWith("services.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  let hours = await workingHoursRepository.list(gate.user.organizationId);
  if (hours.length === 0) {
    // Populate defaults for the organization
    hours = await workingHoursRepository.setWeek(gate.user.organizationId, DEFAULT_HOURS);
  }

  return NextResponse.json({ ok: true, hours });
}

export async function PUT(request: Request) {
  const gate = await requireUserWith("services.manage");
  if (!gate.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage working hours.",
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

  if (Array.isArray(body)) {
    const validatedDays = [];
    for (const day of body) {
      const res = validateWorkingHour(day);
      if (!res.ok) {
        return NextResponse.json({ ok: false, errors: res.errors }, { status: 400 });
      }
      validatedDays.push(res.value);
    }
    const hours = await workingHoursRepository.setWeek(gate.user.organizationId, validatedDays);
    await recordAuditEvent({
      organizationId: gate.user.organizationId,
      actorUserId: gate.user.id,
      actorName: gate.user.name,
      actorEmail: gate.user.email,
      action: "settings.working_hours_updated",
      entityType: "settings",
      metadata: { daysUpdated: validatedDays.length },
    });
    return NextResponse.json({ ok: true, hours });
  } else {
    const res = validateWorkingHour(body);
    if (!res.ok) {
      return NextResponse.json({ ok: false, errors: res.errors }, { status: 400 });
    }
    const hour = await workingHoursRepository.setDay(gate.user.organizationId, res.value);
    await recordAuditEvent({
      organizationId: gate.user.organizationId,
      actorUserId: gate.user.id,
      actorName: gate.user.name,
      actorEmail: gate.user.email,
      action: "settings.working_hours_updated",
      entityType: "settings",
      metadata: { dayOfWeek: res.value.dayOfWeek },
    });
    return NextResponse.json({ ok: true, hour });
  }
}
