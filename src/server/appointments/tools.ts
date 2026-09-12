import { appointmentsRepository, bookingRulesRepository, servicesRepository, contactsRepository } from "@/server/data/repository";
import { getAvailableSlots, isSlotAvailable, resolveRiyadhDate, getClinicWorkingHours, getClinicWorkingHoursForOrg } from "./availability";
import type { AppointmentItem } from "@/lib/types";
import { emitDomainEvent } from "@/server/events/domain-events";

export async function getServiceDetails(organizationId: string, serviceName: string) {
  const services = (await servicesRepository.list(organizationId)).filter((s) => s.status === "active");
  const normalized = serviceName.toLowerCase().trim();
  const found = services.find(
    (s) =>
      s.name.toLowerCase() === normalized ||
      s.aliases?.some((a) => a.toLowerCase() === normalized) ||
      s.name.toLowerCase().includes(normalized)
  );
  return found ?? null;
}

export async function getAvailableSlotsForAI(
  organizationId: string,
  serviceName: string | null,
  dateInput: string | null,
  branchId?: string | null
): Promise<{ slots: string[]; service: Awaited<ReturnType<typeof getServiceDetails>>; date: string | null; reason: string | null; closed: boolean }> {
  let service: Awaited<ReturnType<typeof getServiceDetails>> = null;
  if (serviceName) {
    service = await getServiceDetails(organizationId, serviceName);
    if (!service) {
      return { slots: [], service: null, date: null, reason: "Service not found.", closed: false };
    }
  }

  let date: string | null = null;
  if (dateInput) {
    date = resolveRiyadhDate(dateInput);
    if (!date) {
      // Try to parse as provided if already YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) date = dateInput;
    }
  }

  // Default to tomorrow if no date provided for appointment requests
  if (!date) {
    const riyadhNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Riyadh" }));
    const tomorrow = new Date(riyadhNow);
    tomorrow.setDate(tomorrow.getDate() + 1);
    // Skip Friday closure
    while (getClinicWorkingHours(`${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`).closed) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }
    date = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
  }

  const serviceId = service?.id ?? null;
  const result = await getAvailableSlots(organizationId, serviceId, date, branchId);
  return { slots: result.slots, service, date, reason: result.reason, closed: result.closed };
}

export async function createAppointmentForAI(params: {
  organizationId: string;
  contactId: string;
  conversationId: string | null;
  branchId?: string | null;
  serviceName: string;
  date: string;
  startTime: string;
  source: "whatsapp" | "dashboard";
  notes?: string;
}): Promise<{ ok: true; appointment: AppointmentItem } | { ok: false; error: string; reason: string }> {
  const { organizationId, contactId, conversationId, branchId, serviceName, date, startTime, source, notes } = params;

  const service = await getServiceDetails(organizationId, serviceName);
  if (!service) {
    return { ok: false, error: "Service not found.", reason: "invalid_service" };
  }

  const normalizedDate = resolveRiyadhDate(date) ?? date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) {
    return { ok: false, error: "Invalid date.", reason: "invalid_date" };
  }

  if (!/^\d{2}:\d{2}$/.test(startTime)) {
    return { ok: false, error: "Invalid time format.", reason: "invalid_time" };
  }

  const workingHours = await getClinicWorkingHoursForOrg(organizationId, normalizedDate, branchId);
  if (workingHours.closed) {
    return { ok: false, error: "Clinic is closed on this date.", reason: "clinic_closed" };
  }

  // Idempotency / duplicate check
  const existingAppointments = await appointmentsRepository.listByContact(organizationId, contactId);
  const duplicate = existingAppointments.find(
    (a) => a.date === normalizedDate && a.startTime === startTime && a.status !== "CANCELLED"
  );
  if (duplicate) {
    return { ok: false, error: "An appointment already exists for this date and time.", reason: "duplicate_booking" };
  }

  // Booking rules validation
  const rules = await bookingRulesRepository.getOrCreateDefault(organizationId);
  const now = new Date();
  const apptDateTime = new Date(`${normalizedDate}T${startTime}:00+03:00`);
  if (!isNaN(apptDateTime.getTime())) {
    const diffHours = (apptDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (rules.minNoticeHours > 0 && diffHours < rules.minNoticeHours) {
      return {
        ok: false,
        error: `Appointments must be booked at least ${rules.minNoticeHours} hours in advance.`,
        reason: "insufficient_notice",
      };
    }
    const diffDays = (apptDateTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (rules.maxAdvanceDays > 0 && diffDays > rules.maxAdvanceDays) {
      return {
        ok: false,
        error: `Appointments can only be booked up to ${rules.maxAdvanceDays} days in advance.`,
        reason: "exceeds_max_advance",
      };
    }
  }

  const duration = service.durationMinutes;
  const availability = await isSlotAvailable(organizationId, normalizedDate, startTime, duration, branchId);
  if (!availability.available) {
    return { ok: false, error: availability.reason ?? "Slot not available.", reason: "slot_unavailable" };
  }

  const [h, m] = startTime.split(":").map(Number);
  const endMinutes = h * 60 + m + duration;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;

  const bookResult = await appointmentsRepository.bookSlotAtomic(organizationId, {
    contactId,
    conversationId,
    branchId: branchId ?? null,
    serviceId: service.id,
    serviceName: service.name,
    departmentId: service.departmentId,
    date: normalizedDate,
    startTime,
    endTime,
    status: "REQUESTED",
    source,
    providerId: null,
    notes: notes ?? null,
  });

  if (!bookResult.ok) {
    return { ok: false, error: bookResult.error, reason: bookResult.reason };
  }

  const appointment = bookResult.appointment;

  // Emit APPOINTMENT_BOOKED event
  contactsRepository.get(organizationId, contactId).then((c) => {
    emitDomainEvent({
      type: "APPOINTMENT_BOOKED",
      organizationId,
      branchId: appointment.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: appointment.id,
        contactId: appointment.contactId,
        patientName: c?.displayName || c?.phone || "Unknown",
        patientPhone: c?.phone || "",
        appointmentDate: appointment.date,
        appointmentTime: appointment.startTime,
        serviceId: appointment.serviceId,
        serviceName: appointment.serviceName,
        branchId: appointment.branchId,
        reference: appointment.reference,
      },
    }).catch(() => {});
  }).catch(() => {});

  return { ok: true, appointment };
}

export async function cancelAppointmentForAI(
  organizationId: string,
  appointmentId: string,
  contactId: string
): Promise<{ ok: true; appointment: AppointmentItem } | { ok: false; error: string; reason: string }> {
  const appointment = await appointmentsRepository.get(organizationId, appointmentId);
  if (!appointment) return { ok: false, error: "Appointment not found.", reason: "not_found" };
  if (appointment.contactId !== contactId) return { ok: false, error: "Not authorized to cancel this appointment.", reason: "not_owner" };
  if (appointment.status === "CANCELLED") return { ok: false, error: "Appointment already cancelled.", reason: "already_cancelled" };
  if (appointment.status === "COMPLETED" || appointment.status === "NO_SHOW") return { ok: false, error: "Cannot cancel completed appointment.", reason: "invalid_status" };

  // Cancellation window enforcement
  const rules = await bookingRulesRepository.getOrCreateDefault(organizationId);
  if (rules.cancellationWindowHours > 0) {
    const now = new Date();
    const apptDateTime = new Date(`${appointment.date}T${appointment.startTime}:00+03:00`);
    if (!isNaN(apptDateTime.getTime())) {
      const diffHours = (apptDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      if (diffHours < rules.cancellationWindowHours) {
        return {
          ok: false,
          error: `Cancellation window of ${rules.cancellationWindowHours} hours has passed. Please contact clinic staff.`,
          reason: "cancellation_window_passed",
        };
      }
    }
  }

  const updated = await appointmentsRepository.update(organizationId, appointmentId, { status: "CANCELLED" });
  if (!updated) return { ok: false, error: "Failed to cancel.", reason: "failure" };

  // Emit APPOINTMENT_CANCELLED
  contactsRepository.get(organizationId, contactId).then((c) => {
    emitDomainEvent({
      type: "APPOINTMENT_CANCELLED",
      organizationId,
      branchId: updated.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: updated.id,
        contactId: updated.contactId,
        patientName: c?.displayName || c?.phone || "Unknown",
        patientPhone: c?.phone || "",
        appointmentDate: updated.date,
        appointmentTime: updated.startTime,
        serviceId: updated.serviceId,
        serviceName: updated.serviceName,
        branchId: updated.branchId,
        reference: updated.reference,
      },
    }).catch(() => {});
  }).catch(() => {});

  return { ok: true, appointment: updated };
}

export async function rescheduleAppointmentForAI(params: {
  organizationId: string;
  appointmentId: string;
  contactId: string;
  newDate: string;
  newTime: string;
}): Promise<{ ok: true; appointment: AppointmentItem } | { ok: false; error: string; reason: string }> {
  const { organizationId, appointmentId, contactId, newDate, newTime } = params;
  const appointment = await appointmentsRepository.get(organizationId, appointmentId);
  if (!appointment) return { ok: false, error: "Appointment not found.", reason: "not_found" };
  if (appointment.contactId !== contactId) return { ok: false, error: "Not authorized.", reason: "not_owner" };
  if (appointment.status === "CANCELLED") return { ok: false, error: "Cannot reschedule cancelled appointment.", reason: "invalid_status" };

  const normalizedDate = resolveRiyadhDate(newDate) ?? newDate;
  const service = appointment.serviceId ? await servicesRepository.get(organizationId, appointment.serviceId) : null;
  const duration = service?.durationMinutes ?? 30;

  const availability = await isSlotAvailable(organizationId, normalizedDate, newTime, duration);
  if (!availability.available) {
    return { ok: false, error: availability.reason ?? "Slot not available.", reason: "slot_unavailable" };
  }

  const [h, m] = newTime.split(":").map(Number);
  const endMinutes = h * 60 + m + duration;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;

  const updated = await appointmentsRepository.update(organizationId, appointmentId, {
      date: normalizedDate,
      startTime: newTime,
      endTime,
      status: "REQUESTED",
    });
  if (!updated) return { ok: false, error: "Failed to reschedule.", reason: "failure" };

  // Emit APPOINTMENT_RESCHEDULED
  contactsRepository.get(organizationId, contactId).then((c) => {
    emitDomainEvent({
      type: "APPOINTMENT_RESCHEDULED",
      organizationId,
      branchId: updated.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: updated.id,
        contactId: updated.contactId,
        patientName: c?.displayName || c?.phone || "Unknown",
        patientPhone: c?.phone || "",
        appointmentDate: updated.date,
        appointmentTime: updated.startTime,
        serviceId: updated.serviceId,
        serviceName: updated.serviceName,
        branchId: updated.branchId,
        reference: updated.reference,
      },
    }).catch(() => {});
  }).catch(() => {});

  return { ok: true, appointment: updated };
}
