/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { appointmentsRepository, contactsRepository } from "@/server/data/repository";
import { recordAuditFromSession } from "@/server/audit/audit-service";
import { revalidatePath } from "next/cache";
import { emitDomainEvent } from "@/server/events/domain-events";

export async function updateAppointmentStatus(id: string, action: "confirm" | "cancel" | "complete") {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "bookings.manage")) return { ok: false, error: "Forbidden" };

  const statusMap = { confirm: "CONFIRMED", cancel: "CANCELLED", complete: "COMPLETED" } as const;
  const status = statusMap[action];

  const updated = await appointmentsRepository.update(session.org, id, { status });
  if (!updated) return { ok: false, error: "Appointment not found" };

  await recordAuditFromSession(session, {
    action: "appointment.status_updated",
    entityType: "appointment",
    entityId: id,
    metadata: { status, actionRequested: action },
  });

  const eventTypeMap = {
    confirm: "APPOINTMENT_CONFIRMED",
    cancel: "APPOINTMENT_CANCELLED",
    complete: "APPOINTMENT_COMPLETED",
  } as const;

  contactsRepository.get(session.org, updated.contactId).then((c) => {
    emitDomainEvent({
      type: eventTypeMap[action],
      organizationId: session.org,
      branchId: updated.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: id,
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

  revalidatePath("/app/bookings");
  revalidatePath("/app/leads");
  return { ok: true, appointment: updated };
}

export async function createAppointment(data: { contactId: string; serviceId: string; date: string; startTime: string; endTime: string; notes?: string }) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "bookings.manage")) return { ok: false, error: "Forbidden" };

  // IDOR protection: Verify contact belongs to this organization
  const contact = await contactsRepository.get(session.org, data.contactId);
  if (!contact) return { ok: false, error: "Patient not found" };

  try {
    const bookResult = await appointmentsRepository.bookSlotAtomic(session.org, {
      ...data,
      serviceName: "Manual Booking",
      status: "CONFIRMED",
      source: "dashboard",
      departmentId: null,
      conversationId: null,
      providerId: null,
      notes: data.notes || null,
      branchId: null,
    });

    if (!bookResult.ok) {
      return { ok: false, error: bookResult.error };
    }

    const appt = bookResult.appointment;

    await recordAuditFromSession(session, {
      action: "appointment.created",
      entityType: "appointment",
      entityId: appt.id,
      metadata: { serviceId: data.serviceId, date: data.date, startTime: data.startTime },
    });

    emitDomainEvent({
      type: "APPOINTMENT_BOOKED",
      organizationId: session.org,
      branchId: appt.branchId ?? null,
      timestamp: new Date().toISOString(),
      payload: {
        appointmentId: appt.id,
        contactId: appt.contactId,
        patientName: contact.displayName || contact.phone,
        patientPhone: contact.phone,
        appointmentDate: appt.date,
        appointmentTime: appt.startTime,
        serviceId: appt.serviceId,
        serviceName: appt.serviceName,
        branchId: appt.branchId,
        reference: appt.reference,
      },
    }).catch(() => {});

    revalidatePath("/app/bookings");
    revalidatePath("/app/leads");
    return { ok: true, appointment: appt };
  } catch (err: any) {
    return { ok: false, error: err.message || "Failed to create" };
  }
}

