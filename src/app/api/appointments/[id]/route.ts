import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { appointmentsRepository, contactsRepository, servicesRepository } from "@/server/data/repository";
import { isSlotAvailable } from "@/server/appointments/availability";
import { checkRateLimit, RATE_LIMITS, getClientIp } from "@/server/lib/rate-limit";
import { logger, generateRequestId } from "@/server/lib/logger";
import { emitDomainEvent } from "@/server/events/domain-events";

const ID_PATTERN = /^[a-z0-9_-]{4,64}$/i;

type Params = { params: Promise<{ id: string }> };

async function readId(params: Promise<{ id: string }> | { params: Promise<{ id: string }> }): Promise<string> {
  const p = "params" in params ? await params.params : await params;
  return p.id ?? "";
}

export async function GET(request: Request, params: Params) {
  const gate = await requireUserWith("bookings.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const id = await readId(params);
  if (!ID_PATTERN.test(id)) return NextResponse.json({ ok: false, error: "Invalid appointment ID." }, { status: 400 });
  const appointment = (await appointmentsRepository.get(gate.user.organizationId, id));
  if (!appointment) return NextResponse.json({ ok: false, error: "Appointment not found." }, { status: 404 });

  const contact = (await contactsRepository.get(gate.user.organizationId, appointment.contactId));
  const service = appointment.serviceId ? (await servicesRepository.get(gate.user.organizationId, appointment.serviceId)) : null;

  return NextResponse.json({
    ok: true,
    appointment: {
      ...appointment,
      contactName: contact?.displayName ?? contact?.phone ?? "Unknown",
      contactPhone: contact?.phone ?? "",
      serviceNameDisplay: service?.name ?? appointment.serviceName ?? "",
    },
  });
}

export async function PATCH(request: Request, { params }: Params) {
  const requestId = generateRequestId();
  const gate = await requireUserWith("bookings.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`appointments:patch:${gate.user.organizationId}:${ip}`, RATE_LIMITS.appointments.limit, RATE_LIMITS.appointments.windowMs);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)) } });
  }
  const id = await readId(params);
  if (!ID_PATTERN.test(id)) return NextResponse.json({ ok: false, error: "Invalid appointment ID." }, { status: 400 });
  const appointment = (await appointmentsRepository.get(gate.user.organizationId, id));
  if (!appointment) return NextResponse.json({ ok: false, error: "Appointment not found." }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action : null;
  const contact = await contactsRepository.get(gate.user.organizationId, appointment.contactId);
  const patientName = contact?.displayName || contact?.phone || "Unknown";
  const patientPhone = contact?.phone || "";

  if (action === "confirm") {
    if (appointment.status !== "REQUESTED") return NextResponse.json({ ok: false, error: "Only requested appointments can be confirmed." }, { status: 400 });
    const updated = (await appointmentsRepository.update(gate.user.organizationId, id, { status: "CONFIRMED" }));
    logger.info("appointment_confirmed", { requestId, organizationId: gate.user.organizationId, userId: gate.user.id, appointmentId: id });

    emitDomainEvent({
      type: "APPOINTMENT_CONFIRMED",
      organizationId: gate.user.organizationId,
      branchId: updated?.branchId ?? appointment.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: id,
        contactId: appointment.contactId,
        patientName,
        patientPhone,
        appointmentDate: appointment.date,
        appointmentTime: appointment.startTime,
        serviceId: appointment.serviceId,
        serviceName: appointment.serviceName,
        branchId: appointment.branchId,
        reference: appointment.reference,
      },
    }).catch(() => {});

    return NextResponse.json({ ok: true, appointment: updated });
  }

  if (action === "cancel") {
    if (appointment.status === "CANCELLED") return NextResponse.json({ ok: false, error: "Already cancelled." }, { status: 400 });
    if (appointment.status === "COMPLETED" || appointment.status === "NO_SHOW") return NextResponse.json({ ok: false, error: "Cannot cancel completed appointment." }, { status: 400 });
    const updated = (await appointmentsRepository.update(gate.user.organizationId, id, { status: "CANCELLED" }));
    logger.info("appointment_cancelled", { requestId, organizationId: gate.user.organizationId, userId: gate.user.id, appointmentId: id });

    emitDomainEvent({
      type: "APPOINTMENT_CANCELLED",
      organizationId: gate.user.organizationId,
      branchId: updated?.branchId ?? appointment.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: id,
        contactId: appointment.contactId,
        patientName,
        patientPhone,
        appointmentDate: appointment.date,
        appointmentTime: appointment.startTime,
        serviceId: appointment.serviceId,
        serviceName: appointment.serviceName,
        branchId: appointment.branchId,
        reference: appointment.reference,
      },
    }).catch(() => {});

    return NextResponse.json({ ok: true, appointment: updated });
  }

  if (action === "complete") {
    if (appointment.status !== "CONFIRMED" && appointment.status !== "REQUESTED") return NextResponse.json({ ok: false, error: "Only confirmed/requested appointments can be completed." }, { status: 400 });
    const updated = (await appointmentsRepository.update(gate.user.organizationId, id, { status: "COMPLETED" }));
    logger.info("appointment_completed", { requestId, organizationId: gate.user.organizationId, userId: gate.user.id, appointmentId: id });

    emitDomainEvent({
      type: "APPOINTMENT_COMPLETED",
      organizationId: gate.user.organizationId,
      branchId: updated?.branchId ?? appointment.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: id,
        contactId: appointment.contactId,
        patientName,
        patientPhone,
        appointmentDate: appointment.date,
        appointmentTime: appointment.startTime,
        serviceId: appointment.serviceId,
        serviceName: appointment.serviceName,
        branchId: appointment.branchId,
        reference: appointment.reference,
      },
    }).catch(() => {});

    return NextResponse.json({ ok: true, appointment: updated });
  }

  if (action === "reschedule") {
    const newDate = typeof body.date === "string" ? body.date.trim() : "";
    const newTime = typeof body.startTime === "string" ? body.startTime.trim() : "";
    if (!newDate || !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return NextResponse.json({ ok: false, error: "Valid date required." }, { status: 400 });
    if (!newTime || !/^\d{2}:\d{2}$/.test(newTime)) return NextResponse.json({ ok: false, error: "Valid startTime required." }, { status: 400 });
    if (appointment.status === "CANCELLED") return NextResponse.json({ ok: false, error: "Cannot reschedule cancelled appointment." }, { status: 400 });

    const service = appointment.serviceId ? (await servicesRepository.get(gate.user.organizationId, appointment.serviceId)) : null;
    const duration = service?.durationMinutes ?? 30;
    const availability = await isSlotAvailable(gate.user.organizationId, newDate, newTime, duration);
    if (!availability.available) {
      return NextResponse.json({ ok: false, error: availability.reason ?? "Slot not available." }, { status: 409 });
    }
    const [h, m] = newTime.split(":").map(Number);
    const endMinutes = h * 60 + m + duration;
    const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
    const updated = (await appointmentsRepository.update(gate.user.organizationId, id, { date: newDate, startTime: newTime, endTime, status: "REQUESTED" }));

    emitDomainEvent({
      type: "APPOINTMENT_RESCHEDULED",
      organizationId: gate.user.organizationId,
      branchId: updated?.branchId ?? appointment.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: id,
        contactId: appointment.contactId,
        patientName,
        patientPhone,
        appointmentDate: newDate,
        appointmentTime: newTime,
        serviceId: appointment.serviceId,
        serviceName: appointment.serviceName,
        branchId: appointment.branchId,
        reference: appointment.reference,
      },
    }).catch(() => {});

    return NextResponse.json({ ok: true, appointment: updated });
  }

  return NextResponse.json({ ok: false, error: "Invalid action. Use confirm|cancel|complete|reschedule." }, { status: 400 });
}

export async function DELETE(_request: Request, { params }: Params) {
  const gate = await requireUserWith("bookings.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const id = await readId(params);
  if (!ID_PATTERN.test(id)) return NextResponse.json({ ok: false, error: "Invalid appointment ID." }, { status: 400 });
  const appointment = (await appointmentsRepository.get(gate.user.organizationId, id));
  if (!appointment) return NextResponse.json({ ok: false, error: "Appointment not found." }, { status: 404 });

  // Soft delete via cancel
  const updated = (await appointmentsRepository.update(gate.user.organizationId, id, { status: "CANCELLED" }));
  return NextResponse.json({ ok: true, appointment: updated });
}
