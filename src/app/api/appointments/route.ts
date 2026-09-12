import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { appointmentsRepository, contactsRepository, servicesRepository } from "@/server/data/repository";
import { isSlotAvailable } from "@/server/appointments/availability";
import { checkRateLimit, RATE_LIMITS, getClientIp } from "@/server/lib/rate-limit";
import { logger, generateRequestId } from "@/server/lib/logger";
import { emitDomainEvent } from "@/server/events/domain-events";

export async function GET(request?: Request) {
  const gate = await requireUserWith("bookings.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });

  const ip = request ? getClientIp(request) : "127.0.0.1";
  const rate = await checkRateLimit(`appointments:list:${gate.user.organizationId}:${ip}`, RATE_LIMITS.appointments.limit, RATE_LIMITS.appointments.windowMs);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)) } });
  }

  const url = request?.url ? new URL(request.url) : new URL("http://localhost/api/appointments");
  const status = url.searchParams.get("status");
  const date = url.searchParams.get("date");
  const branchId = url.searchParams.get("branchId") || undefined;
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const limitRaw = parseInt(url.searchParams.get("limit") ?? "20", 10) || 20;
  const limit = Math.min(50, Math.max(1, limitRaw));

  if (status && !["REQUESTED", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"].includes(status)) {
    return NextResponse.json({ ok: false, error: "Invalid status filter." }, { status: 400 });
  }
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ ok: false, error: "Invalid date filter." }, { status: 400 });
  }

  let appointments = await appointmentsRepository.list(gate.user.organizationId, { branchId });

  if (status) {
    appointments = appointments.filter((a) => a.status === status);
  }
  if (date) {
    appointments = appointments.filter((a) => a.date === date);
  }

  // Sort by date/time descending for consistent pagination
  appointments = [...appointments].sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`));

  const total = appointments.length;
  const paginated = appointments.slice((page - 1) * limit, page * limit);

  // Enrich with contact and service names for UI
  const enriched = await Promise.all(paginated.map(async (appt) => {
    const contact = await contactsRepository.get(gate.user.organizationId, appt.contactId);
    const service = appt.serviceId ? await servicesRepository.get(gate.user.organizationId, appt.serviceId) : null;
    return {
      ...appt,
      contactName: contact?.displayName ?? contact?.phone ?? "Unknown",
      contactPhone: contact?.phone ?? "",
      serviceNameDisplay: service?.name ?? appt.serviceName ?? "",
    };
  }));

  return NextResponse.json({ ok: true, appointments: enriched, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

export async function POST(request: Request) {
  const requestId = generateRequestId();
  const gate = await requireUserWith("bookings.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`appointments:create:${gate.user.organizationId}:${ip}`, RATE_LIMITS.appointments.limit, RATE_LIMITS.appointments.windowMs);
  if (!rate.allowed) {
    logger.warn("appointments_rate_limited", { requestId, organizationId: gate.user.organizationId, ip });
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)) } });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const contactId = typeof body.contactId === "string" ? body.contactId.trim() : "";
  const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim() : null;
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const startTime = typeof body.startTime === "string" ? body.startTime.trim() : "";
  const branchId = typeof body.branchId === "string" && body.branchId.trim().length > 0 ? body.branchId.trim() : null;
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : null;

  if (!contactId) return NextResponse.json({ ok: false, error: "Contact is required." }, { status: 400 });
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ ok: false, error: "Valid date (YYYY-MM-DD) is required." }, { status: 400 });
  if (!startTime || !/^\d{2}:\d{2}$/.test(startTime)) return NextResponse.json({ ok: false, error: "Valid startTime (HH:mm) is required." }, { status: 400 });

  const contact = await contactsRepository.get(gate.user.organizationId, contactId);
  if (!contact) return NextResponse.json({ ok: false, error: "Contact not found." }, { status: 404 });

  let serviceName: string | null = null;
  let serviceDuration = 30;
  let departmentId: string | null = null;
  if (serviceId) {
    const service = await servicesRepository.get(gate.user.organizationId, serviceId);
    if (!service) return NextResponse.json({ ok: false, error: "Service not found." }, { status: 404 });
    if (service.status !== "active") return NextResponse.json({ ok: false, error: "Service is not active." }, { status: 400 });
    serviceName = service.name;
    serviceDuration = service.durationMinutes;
    departmentId = service.departmentId;
  }

  const availability = await isSlotAvailable(gate.user.organizationId, date, startTime, serviceDuration, branchId);
  if (!availability.available) {
    return NextResponse.json({ ok: false, error: availability.reason ?? "Slot not available." }, { status: 409 });
  }

  const [h, m] = startTime.split(":").map(Number);
  const endMinutes = h * 60 + m + serviceDuration;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;

  const bookResult = await appointmentsRepository.bookSlotAtomic(gate.user.organizationId, {
    contactId,
    conversationId: null,
    branchId,
    serviceId,
    serviceName,
    departmentId,
    date,
    startTime,
    endTime,
    status: "REQUESTED",
    source: "dashboard",
    providerId: null,
    notes,
  });

  if (!bookResult.ok) {
    return NextResponse.json({ ok: false, error: bookResult.error }, { status: 409 });
  }

  const appointment = bookResult.appointment;

  logger.info("appointment_created", { requestId, organizationId: gate.user.organizationId, userId: gate.user.id, appointmentId: appointment.id, serviceId, date, startTime, reference: appointment.reference });

  emitDomainEvent({
    type: "APPOINTMENT_BOOKED",
    organizationId: gate.user.organizationId,
    branchId: appointment.branchId ?? null,
    timestamp: new Date().toISOString(),
    payload: {
      appointmentId: appointment.id,
      contactId: appointment.contactId,
      patientName: contact.displayName || contact.phone,
      patientPhone: contact.phone,
      appointmentDate: appointment.date,
      appointmentTime: appointment.startTime,
      serviceId: appointment.serviceId,
      serviceName: appointment.serviceName,
      branchId: appointment.branchId,
      reference: appointment.reference,
    },
  }).catch(() => {});

  return NextResponse.json({ ok: true, appointment }, { status: 201 });
}
