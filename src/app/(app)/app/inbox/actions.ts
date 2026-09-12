"use server";

import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { db } from "@/server/data/db";
import * as schema from "@/server/data/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { sendWhatsAppMessage } from "@/server/whatsapp/send-service";
import { instancesRepository } from "@/server/data/repository";
import { recordAuditFromSession } from "@/server/audit/audit-service";

export async function getInboxData(search?: string, statusFilter?: string) {
  const session = await getSession();
  if (!session || !can(session.role, "inbox.view")) return null;

  const query = db.select().from(schema.conversations)
    .where(eq(schema.conversations.organizationId, session.org));
  
  if (statusFilter && statusFilter !== 'all') {
    // We can't use Drizzle dynamic where easily with let query, so we'll just filter in memory for simplicity 
    // unless we need pagination. The prompt says "Avoid loading an unlimited number of conversations/messages into the browser."
    // We will do a basic limit.
  }

  const convsRows = await query.orderBy(desc(schema.conversations.lastMessageAt)).limit(50);
  const contactsRows = await db.select().from(schema.contacts).where(eq(schema.contacts.organizationId, session.org));
  
  let enriched = convsRows.map(c => {
    const contact = contactsRows.find(cnt => cnt.id === c.contactId);
    return {
      ...c,
      contactName: contact?.displayName || contact?.phone || "Unknown",
      contactPhone: contact?.phone || "",
    };
  });

  if (statusFilter && statusFilter !== 'all') {
    enriched = enriched.filter(c => c.status === statusFilter);
  }

  if (search) {
    const q = search.toLowerCase();
    enriched = enriched.filter(c => 
      c.contactName.toLowerCase().includes(q) || c.contactPhone.includes(q)
    );
  }

  return enriched;
}

export async function getConversationDetails(conversationId: string) {
  const session = await getSession();
  if (!session || !can(session.role, "inbox.view")) return null;

  const [conversation] = await db.select().from(schema.conversations)
    .where(and(eq(schema.conversations.organizationId, session.org), eq(schema.conversations.id, conversationId)));
  
  if (!conversation) return null;

  const [contact] = await db.select().from(schema.contacts)
    .where(and(eq(schema.contacts.organizationId, session.org), eq(schema.contacts.id, conversation.contactId)));

  const messages = await db.select().from(schema.messages)
    .where(and(eq(schema.messages.organizationId, session.org), eq(schema.messages.conversationId, conversationId)))
    .orderBy(desc(schema.messages.createdAt))
    .limit(100);

  const appointments = await db.select().from(schema.appointments)
    .where(and(eq(schema.appointments.organizationId, session.org), eq(schema.appointments.contactId, conversation.contactId)))
    .orderBy(desc(schema.appointments.date))
    .limit(10);

  return { conversation, contact, messages: messages.reverse(), appointments };
}

export async function sendMessageAction(conversationId: string, text: string) {
  const session = await getSession();
  if (!session || !can(session.role, "inbox.view")) return { ok: false, error: "Unauthorized" };

  const details = await getConversationDetails(conversationId);
  if (!details || !details.contact) return { ok: false, error: "Not found" };

  const { conversation, contact } = details;
  const instance = await instancesRepository.getById(session.org, conversation.whatsappInstanceId);
  if (!instance) return { ok: false, error: "Instance not found" };

  const sendResult = await sendWhatsAppMessage({
    organizationId: session.org,
    conversationId: conversation.id,
    instanceName: instance.instanceName,
    whatsappInstanceId: instance.id,
    recipientPhone: contact.phone,
    text: text.trim(),
    senderType: "human",
  });

  if (!sendResult.ok) {
    return { ok: false, error: sendResult.error ?? "Send failed." };
  }

  revalidatePath("/app/inbox");
  revalidatePath(`/app/inbox/${conversationId}`);
  return { ok: true };
}

export async function updateConversationStatus(conversationId: string, updates: { status?: string, aiEnabled?: boolean, handoffRequired?: boolean }) {
  const session = await getSession();
  if (!session || !can(session.role, "inbox.view")) return { ok: false, error: "Unauthorized" };

  await db.update(schema.conversations)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(schema.conversations.organizationId, session.org), eq(schema.conversations.id, conversationId)));
  
  let actionName = "conversation.status_updated";
  if (updates.aiEnabled === false && updates.handoffRequired) {
    actionName = "conversation.human_takeover";
  } else if (updates.aiEnabled === true) {
    actionName = "conversation.ai_resumed";
  }

  await recordAuditFromSession(session, {
    action: actionName,
    entityType: "conversation",
    entityId: conversationId,
    metadata: updates,
  });

  revalidatePath("/app/inbox");
  revalidatePath(`/app/inbox/${conversationId}`);
  return { ok: true };
}
