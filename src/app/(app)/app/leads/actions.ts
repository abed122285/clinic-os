"use server";

import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { contactsRepository, tagsRepository, patientNotesRepository, instancesRepository, conversationsRepository } from "@/server/data/repository";
import { recordAuditFromSession } from "@/server/audit/audit-service";
import { sendMessageAction } from "@/app/(app)/app/inbox/actions";
import { createAppointment } from "@/app/(app)/app/bookings/actions";
import { revalidatePath } from "next/cache";

export async function updatePatientAction(
  id: string,
  data: {
    displayName?: string;
    phone?: string;
    email?: string | null;
    source?: string;
    status?: string;
    notes?: string | null;
  }
) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "leads.manage")) return { ok: false, error: "Forbidden" };

  if (data.displayName !== undefined && !data.displayName.trim()) {
    return { ok: false, error: "Display name cannot be empty" };
  }
  if (data.phone !== undefined && !data.phone.trim()) {
    return { ok: false, error: "Phone number cannot be empty" };
  }

  const updated = await contactsRepository.update(session.org, id, {
    ...data,
    displayName: data.displayName ? data.displayName.trim() : undefined,
    phone: data.phone ? data.phone.trim() : undefined,
  });

  if (!updated) return { ok: false, error: "Patient not found" };

  await recordAuditFromSession(session, {
    action: "patient.updated",
    entityType: "patient",
    entityId: id,
    metadata: { displayName: updated.displayName, phone: updated.phone, source: updated.source },
  });

  revalidatePath("/app/leads");
  revalidatePath(`/app/leads/${id}`);
  return { ok: true, contact: updated };
}

export async function addPatientNoteAction(contactId: string, content: string) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "leads.manage")) return { ok: false, error: "Forbidden" };

  if (!content || !content.trim()) {
    return { ok: false, error: "Note content cannot be empty" };
  }

  const note = await patientNotesRepository.create(session.org, contactId, {
    authorId: session.sub,
    authorName: session.name || "Staff",
    content: content.trim(),
  });

  if (!note) return { ok: false, error: "Failed to add note: patient not found" };

  await recordAuditFromSession(session, {
    action: "patient.note_added",
    entityType: "patient",
    entityId: contactId,
    metadata: { noteId: note.id, noteLength: content.trim().length },
  });

  revalidatePath(`/app/leads/${contactId}`);
  return { ok: true, note };
}

export async function deletePatientNoteAction(contactId: string, noteId: string) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "leads.manage")) return { ok: false, error: "Forbidden" };

  const success = await patientNotesRepository.delete(session.org, noteId);
  if (!success) return { ok: false, error: "Failed to delete note" };

  await recordAuditFromSession(session, {
    action: "patient.note_deleted",
    entityType: "patient",
    entityId: contactId,
    metadata: { noteId },
  });

  revalidatePath(`/app/leads/${contactId}`);
  return { ok: true };
}

export async function addPatientTagAction(contactId: string, tagName: string, color?: string) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "leads.manage")) return { ok: false, error: "Forbidden" };

  if (!tagName || !tagName.trim()) {
    return { ok: false, error: "Tag name cannot be empty" };
  }

  const tag = await tagsRepository.create(session.org, {
    name: tagName.trim(),
    color: color || "#3b82f6",
  });

  const assigned = await tagsRepository.addTagToContact(session.org, contactId, tag.id);
  if (!assigned) return { ok: false, error: "Failed to assign tag" };

  await recordAuditFromSession(session, {
    action: "patient.tag_assigned",
    entityType: "patient",
    entityId: contactId,
    metadata: { tagId: tag.id, tagName: tag.name },
  });

  revalidatePath(`/app/leads/${contactId}`);
  revalidatePath("/app/leads");
  return { ok: true, tag };
}

export async function removePatientTagAction(contactId: string, tagId: string) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "leads.manage")) return { ok: false, error: "Forbidden" };

  const removed = await tagsRepository.removeTagFromContact(session.org, contactId, tagId);
  if (!removed) return { ok: false, error: "Failed to remove tag" };

  await recordAuditFromSession(session, {
    action: "patient.tag_removed",
    entityType: "patient",
    entityId: contactId,
    metadata: { tagId },
  });

  revalidatePath(`/app/leads/${contactId}`);
  revalidatePath("/app/leads");
  return { ok: true };
}

export async function quickSendWhatsAppAction(contactId: string, text: string) {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  if (!can(session.role, "inbox.view")) return { ok: false, error: "Forbidden" };

  if (!text || !text.trim()) {
    return { ok: false, error: "Message text cannot be empty" };
  }

  const instances = await instancesRepository.list(session.org);
  if (instances.length === 0) {
    return { ok: false, error: "No WhatsApp instance configured for this clinic." };
  }

  const conv = await conversationsRepository.getOrCreateOpen(session.org, {
    contactId,
    whatsappInstanceId: instances[0].id,
  });

  const res = await sendMessageAction(conv.id, text.trim());
  if (res.ok) {
    revalidatePath(`/app/leads/${contactId}`);
    return { ok: true, conversationId: conv.id };
  }
  return { ok: false, error: res.error || "Failed to send message" };
}

export async function quickBookAppointmentAction(data: {
  contactId: string;
  serviceId: string;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
}) {
  const res = await createAppointment(data);
  return res;
}
