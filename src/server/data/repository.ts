import { db } from "./db";
import * as schema from "./schema";
import { eq, ne, and, desc, inArray, gte, lte, or, ilike, asc, count, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import {
  CONTENT_STATUSES,
  KNOWLEDGE_CATEGORIES,
  type ContactItem,
  type ContentStatus,
  type ConversationItem,
  type DepartmentItem,
  type FaqItem,
  type KnowledgeCategory,
  type KnowledgeItem,
  type MessageItem,
  type MessageStatus,
  type ServiceItem,
  type WhatsAppInstanceItem,
  type WorkspaceCounts,
  type AppointmentItem,
  type TagItem,
  type PatientNoteItem,
  type CRMContactItem,
  type PatientTimelineEvent,
  type ClinicWorkingHoursItem,
  type ClinicBookingRulesItem,
  type PriceType,
  type AuditLogItem,
  type PlanItem,
  type SubscriptionItem,
  type SubscriptionStatus,
  type BranchItem,
  type BranchMembershipItem,
  type BranchWorkingHoursItem,
  type BranchBookingRulesItem,
  type AutomationRuleItem,
  type AutomationRunItem,
  type NotificationItem,
  type NotificationPreferenceItem,
  type InternalNotificationItem,
  type TriggerType,
  type NotificationChannel,
  type NotificationType,
  type NotificationStatus,
  type AutomationRunStatus,
  type AutomationCondition,
  type AutomationAction,
} from "@/lib/types";
import { DEFAULT_PLANS } from "@/server/billing/plans";

function makeId(prefix: string): string {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

export function isValidContentStatus(value: unknown): value is ContentStatus {
  return typeof value === "string" && (CONTENT_STATUSES as readonly string[]).includes(value);
}

export function isValidKnowledgeCategory(value: unknown): value is KnowledgeCategory {
  return typeof value === "string" && (KNOWLEDGE_CATEGORIES as readonly string[]).includes(value);
}

const mapDate = <T extends {
  createdAt: Date;
  updatedAt?: Date;
  lastSeenAt?: Date;
  lastSyncAt?: Date | null;
  lastConnectedAt?: Date | null;
  lastDisconnectedAt?: Date | null;
  lastMessageAt?: Date;
  startedAt?: Date;
  completedAt?: Date | null;
  scheduledFor?: Date;
  sentAt?: Date | null;
  failedAt?: Date | null;
  readAt?: Date | null;
}>(row: T) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt?.toISOString(),
  lastSeenAt: row.lastSeenAt?.toISOString(),
  lastSyncAt: row.lastSyncAt?.toISOString(),
  lastConnectedAt: row.lastConnectedAt?.toISOString(),
  lastDisconnectedAt: row.lastDisconnectedAt?.toISOString(),
  lastMessageAt: row.lastMessageAt?.toISOString(),
  startedAt: row.startedAt?.toISOString(),
  completedAt: row.completedAt?.toISOString(),
  scheduledFor: row.scheduledFor?.toISOString(),
  sentAt: row.sentAt?.toISOString(),
  failedAt: row.failedAt?.toISOString(),
  readAt: row.readAt?.toISOString(),
});

export const servicesRepository = {
  async list(orgId: string, filters?: { status?: ContentStatus; departmentId?: string; search?: string }): Promise<ServiceItem[]> {
    const conditions = [eq(schema.services.organizationId, orgId)];
    if (filters?.status) conditions.push(eq(schema.services.status, filters.status));
    if (filters?.departmentId) conditions.push(eq(schema.services.departmentId, filters.departmentId));
    const rows = await db.select().from(schema.services).where(and(...conditions));
    let items = rows.map(r => ({
      ...mapDate(r),
      priceType: (r.priceType as PriceType) ?? "fixed",
      requiresConsultation: r.requiresConsultation ?? false,
      depositAmount: r.depositAmount ?? 0,
    }) as ServiceItem);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        (s.aliases && s.aliases.some(a => a.toLowerCase().includes(q)))
      );
    }
    return items;
  },
  async get(orgId: string, id: string): Promise<ServiceItem | null> {
    const [row] = await db.select().from(schema.services).where(and(eq(schema.services.organizationId, orgId), eq(schema.services.id, id)));
    if (!row) return null;
    return {
      ...mapDate(row),
      priceType: (row.priceType as PriceType) ?? "fixed",
      requiresConsultation: row.requiresConsultation ?? false,
      depositAmount: row.depositAmount ?? 0,
    } as ServiceItem;
  },
  async create(orgId: string, data: Omit<ServiceItem, "id" | "organizationId" | "createdAt" | "updatedAt">): Promise<ServiceItem> {
    const id = makeId("svc");
    const [row] = await db.insert(schema.services).values({
      ...data,
      id,
      organizationId: orgId,
    }).returning();
    return {
      ...mapDate(row),
      priceType: (row.priceType as PriceType) ?? "fixed",
      requiresConsultation: row.requiresConsultation ?? false,
      depositAmount: row.depositAmount ?? 0,
    } as ServiceItem;
  },
  async update(orgId: string, id: string, patch: Partial<Omit<ServiceItem, "id" | "organizationId" | "createdAt">>): Promise<ServiceItem | null> {
    const [row] = await db.update(schema.services)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(eq(schema.services.organizationId, orgId), eq(schema.services.id, id)))
      .returning();
    if (!row) return null;
    return {
      ...mapDate(row),
      priceType: (row.priceType as PriceType) ?? "fixed",
      requiresConsultation: row.requiresConsultation ?? false,
      depositAmount: row.depositAmount ?? 0,
    } as ServiceItem;
  },
  async delete(orgId: string, id: string): Promise<boolean> {
    const [result] = await db.delete(schema.services).where(and(eq(schema.services.organizationId, orgId), eq(schema.services.id, id))).returning();
    return !!result;
  },
};

export const faqsRepository = {
  async list(orgId: string, filters?: { status?: ContentStatus; departmentId?: string; search?: string }): Promise<FaqItem[]> {
    const conditions = [eq(schema.faqs.organizationId, orgId)];
    if (filters?.status) conditions.push(eq(schema.faqs.status, filters.status));
    if (filters?.departmentId) conditions.push(eq(schema.faqs.departmentId, filters.departmentId));
    const rows = await db.select().from(schema.faqs).where(and(...conditions));
    let items = rows.map(r => ({
      ...mapDate(r),
      category: r.category ?? "general",
      departmentId: r.departmentId ?? null,
    }) as FaqItem);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(f => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q));
    }
    return items;
  },
  async get(orgId: string, id: string): Promise<FaqItem | null> {
    const [row] = await db.select().from(schema.faqs).where(and(eq(schema.faqs.organizationId, orgId), eq(schema.faqs.id, id)));
    if (!row) return null;
    return {
      ...mapDate(row),
      category: row.category ?? "general",
      departmentId: row.departmentId ?? null,
    } as FaqItem;
  },
  async create(orgId: string, data: { question: string; answer: string; category?: string; departmentId?: string | null; status: ContentStatus }): Promise<FaqItem> {
    const id = makeId("faq");
    const [row] = await db.insert(schema.faqs).values({
      question: data.question,
      answer: data.answer,
      category: data.category ?? "general",
      departmentId: data.departmentId ?? null,
      status: data.status,
      id,
      organizationId: orgId,
    }).returning();
    return {
      ...mapDate(row),
      category: row.category ?? "general",
      departmentId: row.departmentId ?? null,
    } as FaqItem;
  },
  async update(orgId: string, id: string, patch: Partial<Pick<FaqItem, "question" | "answer" | "category" | "departmentId" | "status">>): Promise<FaqItem | null> {
    const [row] = await db.update(schema.faqs)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(eq(schema.faqs.organizationId, orgId), eq(schema.faqs.id, id)))
      .returning();
    if (!row) return null;
    return {
      ...mapDate(row),
      category: row.category ?? "general",
      departmentId: row.departmentId ?? null,
    } as FaqItem;
  },
  async delete(orgId: string, id: string): Promise<boolean> {
    const [result] = await db.delete(schema.faqs).where(and(eq(schema.faqs.organizationId, orgId), eq(schema.faqs.id, id))).returning();
    return !!result;
  },
};

export const knowledgeRepository = {
  async list(orgId: string, filters?: { status?: ContentStatus; departmentId?: string; category?: KnowledgeCategory; search?: string }): Promise<KnowledgeItem[]> {
    const conditions = [eq(schema.knowledge.organizationId, orgId)];
    if (filters?.status) conditions.push(eq(schema.knowledge.status, filters.status));
    if (filters?.departmentId) conditions.push(eq(schema.knowledge.departmentId, filters.departmentId));
    if (filters?.category) conditions.push(eq(schema.knowledge.category, filters.category));
    const rows = await db.select().from(schema.knowledge).where(and(...conditions));
    let items = rows.map(r => ({
      ...mapDate(r),
      departmentId: r.departmentId ?? null,
    }) as KnowledgeItem);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(k => k.title.toLowerCase().includes(q) || k.content.toLowerCase().includes(q));
    }
    return items;
  },
  async get(orgId: string, id: string): Promise<KnowledgeItem | null> {
    const [row] = await db.select().from(schema.knowledge).where(and(eq(schema.knowledge.organizationId, orgId), eq(schema.knowledge.id, id)));
    if (!row) return null;
    return {
      ...mapDate(row),
      departmentId: row.departmentId ?? null,
    } as KnowledgeItem;
  },
  async create(orgId: string, data: { category: KnowledgeCategory; title: string; content: string; departmentId?: string | null; status: ContentStatus }): Promise<KnowledgeItem> {
    const id = makeId("knw");
    const [row] = await db.insert(schema.knowledge).values({
      category: data.category,
      title: data.title,
      content: data.content,
      departmentId: data.departmentId ?? null,
      status: data.status,
      id,
      organizationId: orgId,
    }).returning();
    return {
      ...mapDate(row),
      departmentId: row.departmentId ?? null,
    } as KnowledgeItem;
  },
  async update(orgId: string, id: string, patch: Partial<Omit<KnowledgeItem, "id" | "organizationId" | "createdAt">>): Promise<KnowledgeItem | null> {
    const [row] = await db.update(schema.knowledge)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(eq(schema.knowledge.organizationId, orgId), eq(schema.knowledge.id, id)))
      .returning();
    if (!row) return null;
    return {
      ...mapDate(row),
      departmentId: row.departmentId ?? null,
    } as KnowledgeItem;
  },
  async delete(orgId: string, id: string): Promise<boolean> {
    const [result] = await db.delete(schema.knowledge).where(and(eq(schema.knowledge.organizationId, orgId), eq(schema.knowledge.id, id))).returning();
    return !!result;
  },
};

export const departmentsRepository = {
  async list(orgId: string): Promise<DepartmentItem[]> {
    const rows = await db.select().from(schema.departments).where(eq(schema.departments.organizationId, orgId));
    return rows.map(r => mapDate(r) as DepartmentItem);
  },
  async get(orgId: string, id: string): Promise<DepartmentItem | null> {
    const [row] = await db.select().from(schema.departments).where(and(eq(schema.departments.organizationId, orgId), eq(schema.departments.id, id)));
    return row ? (mapDate(row) as DepartmentItem) : null;
  },
  async create(orgId: string, data: { name: string; description: string; status: ContentStatus }): Promise<DepartmentItem> {
    const id = makeId("dep");
    const [row] = await db.insert(schema.departments).values({ ...data, id, organizationId: orgId }).returning();
    return mapDate(row) as DepartmentItem;
  },
  async update(orgId: string, id: string, patch: Partial<Pick<DepartmentItem, "name" | "description" | "status">>): Promise<DepartmentItem | null> {
    const [row] = await db.update(schema.departments)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(eq(schema.departments.organizationId, orgId), eq(schema.departments.id, id)))
      .returning();
    return row ? (mapDate(row) as DepartmentItem) : null;
  },
  async deleteResult(orgId: string, id: string): Promise<{ ok: boolean; reason?: "in-use"; usedBy: number }> {
    return await db.transaction(async (tx) => {
      const usedBy = await tx.select().from(schema.services).where(and(eq(schema.services.organizationId, orgId), eq(schema.services.departmentId, id)));
      if (usedBy.length > 0) return { ok: false, reason: "in-use", usedBy: usedBy.length };
      await tx.delete(schema.departments).where(and(eq(schema.departments.organizationId, orgId), eq(schema.departments.id, id)));
      return { ok: true, usedBy: 0 };
    });
  },
};

export async function getWorkspaceCounts(orgId: string): Promise<WorkspaceCounts> {
  const activeServices = await db.select().from(schema.services).where(and(eq(schema.services.organizationId, orgId), eq(schema.services.status, "active")));
  const bookingEnabledServices = await db.select().from(schema.services).where(and(eq(schema.services.organizationId, orgId), eq(schema.services.bookingEnabled, true)));
  const knowledgeItems = await db.select().from(schema.knowledge).where(eq(schema.knowledge.organizationId, orgId));
  const faqs = await db.select().from(schema.faqs).where(eq(schema.faqs.organizationId, orgId));
  const departments = await db.select().from(schema.departments).where(eq(schema.departments.organizationId, orgId));
  return { 
    activeServices: activeServices.length, 
    bookingEnabledServices: bookingEnabledServices.length, 
    knowledgeItems: knowledgeItems.length, 
    faqs: faqs.length, 
    departments: departments.length 
  };
}

export const contactsRepository = {
  async list(orgId: string): Promise<ContactItem[]> {
    const rows = await db.select().from(schema.contacts).where(eq(schema.contacts.organizationId, orgId));
    return rows.map(r => mapDate(r) as ContactItem);
  },
  async get(orgId: string, id: string): Promise<ContactItem | null> {
    const [row] = await db.select().from(schema.contacts).where(and(eq(schema.contacts.organizationId, orgId), eq(schema.contacts.id, id)));
    return row ? (mapDate(row) as ContactItem) : null;
  },
  async getByPhone(orgId: string, phone: string): Promise<ContactItem | null> {
    const normalized = phone.replace(/\D/g, "");
    const rows = await db.select().from(schema.contacts).where(eq(schema.contacts.organizationId, orgId));
    const found = rows.find(c => c.phone.replace(/\D/g, "") === normalized);
    return found ? (mapDate(found) as ContactItem) : null;
  },
  async getOrCreate(orgId: string, data: { phone: string; displayName?: string; whatsappJid?: string; source?: string }): Promise<ContactItem> {
    return await db.transaction(async (tx) => {
      const normalized = data.phone.replace(/\D/g, "");
      const rows = await tx.select().from(schema.contacts).where(eq(schema.contacts.organizationId, orgId));
      const existing = rows.find(c => c.phone.replace(/\D/g, "") === normalized);
      if (existing) {
        const [row] = await tx.update(schema.contacts)
          .set({
            displayName: data.displayName || existing.displayName,
            whatsappJid: data.whatsappJid || existing.whatsappJid,
            lastSeenAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(eq(schema.contacts.organizationId, orgId), eq(schema.contacts.id, existing.id)))
          .returning();
        return mapDate(row) as ContactItem;
      }
      const id = makeId("cnt");
      const [row] = await tx.insert(schema.contacts).values({
        ...data,
        displayName: data.displayName || data.phone,
        whatsappJid: data.whatsappJid || `${normalized}@s.whatsapp.net`,
        id,
        organizationId: orgId,
      }).returning();
      return mapDate(row) as ContactItem;
    });
  },
  async update(orgId: string, id: string, data: Partial<{ displayName: string; phone: string; email: string | null; source: string; status: string; notes: string | null }>): Promise<ContactItem | null> {
    const [row] = await db.update(schema.contacts)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(schema.contacts.organizationId, orgId), eq(schema.contacts.id, id)))
      .returning();
    return row ? (mapDate(row) as ContactItem) : null;
  },
  async listCRM(orgId: string, options?: { search?: string; filter?: string }): Promise<CRMContactItem[]> {
    let baseQuery = db.select().from(schema.contacts).where(eq(schema.contacts.organizationId, orgId));
    
    if (options?.search && options.search.trim()) {
      const q = `%${options.search.trim()}%`;
      baseQuery = db.select().from(schema.contacts).where(
        and(
          eq(schema.contacts.organizationId, orgId),
          or(
            ilike(schema.contacts.displayName, q),
            ilike(schema.contacts.phone, q)
          )
        )
      );
    }
    
    const contactRows = await baseQuery.orderBy(desc(schema.contacts.lastSeenAt));
    if (contactRows.length === 0) return [];
    
    const contactIds = contactRows.map(c => c.id);
    
    const allAppointments = await db.select().from(schema.appointments)
      .where(and(
        eq(schema.appointments.organizationId, orgId),
        inArray(schema.appointments.contactId, contactIds)
      ));
      
    const allConversations = await db.select().from(schema.conversations)
      .where(and(
        eq(schema.conversations.organizationId, orgId),
        inArray(schema.conversations.contactId, contactIds)
      ));
      
    const allContactTags = await db.select({
      contactId: schema.contactTags.contactId,
      tag: schema.tags,
    })
    .from(schema.contactTags)
    .innerJoin(schema.tags, eq(schema.contactTags.tagId, schema.tags.id))
    .where(and(
      eq(schema.contactTags.organizationId, orgId),
      inArray(schema.contactTags.contactId, contactIds)
    ));

    const todayStr = new Date().toISOString().slice(0, 10);
    
    const mapped: CRMContactItem[] = contactRows.map(c => {
      const contactAppts = allAppointments.filter(a => a.contactId === c.id);
      const contactConvs = allConversations.filter(cn => cn.contactId === c.id);
      const contactTagList = allContactTags.filter(ct => ct.contactId === c.id).map(ct => mapDate(ct.tag) as TagItem);
      
      const totalAppointments = contactAppts.length;
      const completedAppointments = contactAppts.filter(a => a.status === "COMPLETED").length;
      const isReturning = completedAppointments >= 1 || totalAppointments >= 2;
      
      const upcoming = contactAppts
        .filter(a => a.date >= todayStr && (a.status === "CONFIRMED" || a.status === "REQUESTED"))
        .sort((a, b) => a.date.localeCompare(b.date));
      const nextAppointmentDate = upcoming.length > 0 ? `${upcoming[0].date} ${upcoming[0].startTime}` : null;
      
      const past = contactAppts
        .filter(a => a.date < todayStr || a.status === "COMPLETED" || a.status === "CANCELLED")
        .sort((a, b) => b.date.localeCompare(a.date));
      const lastAppointmentDate = past.length > 0 ? `${past[0].date} ${past[0].startTime}` : null;
      
      const timestamps = [new Date(c.lastSeenAt).getTime()];
      contactConvs.forEach(cn => timestamps.push(new Date(cn.lastMessageAt).getTime()));
      contactAppts.forEach(a => timestamps.push(new Date(a.createdAt).getTime()));
      const maxTs = Math.max(...timestamps);
      const lastInteraction = new Date(maxTs).toISOString();
      
      return {
        ...(mapDate(c) as ContactItem),
        tags: contactTagList,
        totalAppointments,
        totalConversations: contactConvs.length,
        lastAppointmentDate,
        nextAppointmentDate,
        isReturning,
        lastInteraction,
      };
    });
    
    if (options?.filter && options.filter !== "all") {
      switch (options.filter) {
        case "new":
          return mapped.filter(p => !p.isReturning);
        case "returning":
          return mapped.filter(p => p.isReturning);
        case "upcoming_appointment":
          return mapped.filter(p => p.nextAppointmentDate !== null);
        case "no_upcoming_appointment":
          return mapped.filter(p => p.nextAppointmentDate === null);
        case "has_conversation":
          return mapped.filter(p => p.totalConversations > 0);
        case "unconverted":
          return mapped.filter(p => p.totalAppointments === 0);
        default:
          return mapped;
      }
    }
    
    return mapped;
  },
  async getPatient360(orgId: string, contactId: string) {
    const contact = await contactsRepository.get(orgId, contactId);
    if (!contact) return null;

    const tags = await tagsRepository.listForContact(orgId, contactId);
    const notes = await patientNotesRepository.listForContact(orgId, contactId);
    const appointments = await appointmentsRepository.listByContact(orgId, contactId);
    const conversations = await conversationsRepository.listByContact(orgId, contactId);

    const convIds = conversations.map(c => c.id);
    const messages = convIds.length > 0
      ? await db.select().from(schema.messages)
          .where(and(
            eq(schema.messages.organizationId, orgId),
            inArray(schema.messages.conversationId, convIds)
          ))
          .orderBy(desc(schema.messages.createdAt))
          .limit(100)
      : [];

    const todayStr = new Date().toISOString().slice(0, 10);
    const completedAppointments = appointments.filter(a => a.status === "COMPLETED").length;
    const isReturning = completedAppointments >= 1 || appointments.length >= 2;

    const upcomingAppointments = appointments
      .filter(a => a.date >= todayStr && (a.status === "CONFIRMED" || a.status === "REQUESTED"))
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

    const pastAppointments = appointments
      .filter(a => a.date < todayStr || a.status === "COMPLETED" || a.status === "CANCELLED")
      .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));

    const timeline: PatientTimelineEvent[] = [];

    timeline.push({
      id: `evt_cnt_${contact.id}`,
      type: "contact_created",
      date: contact.createdAt,
      title: "Patient record created",
      description: `Phone: ${contact.phone}${contact.source ? ` • Source: ${contact.source}` : ""}`,
    });

    for (const a of appointments) {
      timeline.push({
        id: `evt_apt_create_${a.id}`,
        type: "appointment_created",
        date: a.createdAt,
        title: "Appointment booked",
        description: `${a.serviceName || "Service"} on ${a.date} at ${a.startTime} (${a.status})`,
      });
      if (a.status === "COMPLETED") {
        timeline.push({
          id: `evt_apt_comp_${a.id}`,
          type: "appointment_completed",
          date: a.updatedAt,
          title: "Appointment completed",
          description: `Ref: ${a.reference} • ${a.serviceName || "Service"}`,
        });
      } else if (a.status === "CANCELLED") {
        timeline.push({
          id: `evt_apt_canc_${a.id}`,
          type: "appointment_cancelled",
          date: a.updatedAt,
          title: "Appointment cancelled",
          description: `Ref: ${a.reference} • ${a.serviceName || "Service"}`,
        });
      }
    }

    for (const c of conversations) {
      timeline.push({
        id: `evt_cnv_${c.id}`,
        type: "conversation_opened",
        date: c.createdAt,
        title: "Conversation opened",
        description: `Status: ${c.status}${c.handoffRequired ? " • Handoff required" : ""}`,
      });
    }

    for (const m of messages) {
      const isOutbound = m.direction === "outbound";
      timeline.push({
        id: `evt_msg_${m.id}`,
        type: isOutbound ? "message_outbound" : "message_inbound",
        date: m.createdAt.toISOString(),
        title: isOutbound
          ? (m.senderType === "ai" ? "AI response sent" : "Staff message sent")
          : "Patient message received",
        description: m.content.length > 80 ? `${m.content.slice(0, 80)}...` : m.content,
      });
    }

    for (const n of notes) {
      timeline.push({
        id: `evt_note_${n.id}`,
        type: "note_added",
        date: n.createdAt,
        title: `Note by ${n.authorName}`,
        description: n.content,
      });
    }

    for (const t of tags) {
      timeline.push({
        id: `evt_tag_${t.id}`,
        type: "tag_assigned",
        date: t.createdAt,
        title: "Tag assigned",
        description: t.name,
      });
    }

    timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      contact,
      tags,
      notes,
      appointments,
      upcomingAppointments,
      pastAppointments,
      conversations,
      timeline,
      isReturning,
      nextAppointment: upcomingAppointments[0] ?? null,
      lastAppointment: pastAppointments[0] ?? null,
      stats: {
        totalAppointments: appointments.length,
        completedAppointments,
        totalConversations: conversations.length,
        totalMessages: messages.length,
      },
    };
  },
};

export const tagsRepository = {
  async list(orgId: string): Promise<TagItem[]> {
    const rows = await db.select().from(schema.tags).where(eq(schema.tags.organizationId, orgId));
    return rows.map(r => mapDate(r) as TagItem);
  },
  async create(orgId: string, data: { name: string; color?: string }): Promise<TagItem> {
    const id = makeId("tag");
    const [row] = await db.insert(schema.tags).values({
      id,
      organizationId: orgId,
      name: data.name.trim(),
      color: data.color || "#3b82f6",
    }).onConflictDoUpdate({
      target: [schema.tags.organizationId, schema.tags.name],
      set: { color: data.color || "#3b82f6" },
    }).returning();
    return mapDate(row) as TagItem;
  },
  async delete(orgId: string, tagId: string): Promise<boolean> {
    const res = await db.delete(schema.tags)
      .where(and(eq(schema.tags.organizationId, orgId), eq(schema.tags.id, tagId)));
    return (res.rowCount ?? 0) > 0;
  },
  async listForContact(orgId: string, contactId: string): Promise<TagItem[]> {
    const rows = await db.select({
      id: schema.tags.id,
      organizationId: schema.tags.organizationId,
      name: schema.tags.name,
      color: schema.tags.color,
      createdAt: schema.tags.createdAt,
    })
    .from(schema.contactTags)
    .innerJoin(schema.tags, eq(schema.contactTags.tagId, schema.tags.id))
    .where(and(eq(schema.contactTags.organizationId, orgId), eq(schema.contactTags.contactId, contactId)));
    return rows.map(r => mapDate(r) as TagItem);
  },
  async addTagToContact(orgId: string, contactId: string, tagId: string): Promise<boolean> {
    const [tag] = await db.select().from(schema.tags).where(and(eq(schema.tags.organizationId, orgId), eq(schema.tags.id, tagId)));
    if (!tag) return false;
    const [contact] = await db.select().from(schema.contacts).where(and(eq(schema.contacts.organizationId, orgId), eq(schema.contacts.id, contactId)));
    if (!contact) return false;

    const id = makeId("ctg");
    await db.insert(schema.contactTags).values({
      id,
      organizationId: orgId,
      contactId,
      tagId,
    }).onConflictDoNothing();
    return true;
  },
  async removeTagFromContact(orgId: string, contactId: string, tagId: string): Promise<boolean> {
    const res = await db.delete(schema.contactTags)
      .where(and(
        eq(schema.contactTags.organizationId, orgId),
        eq(schema.contactTags.contactId, contactId),
        eq(schema.contactTags.tagId, tagId)
      ));
    return (res.rowCount ?? 0) > 0;
  }
};

export const patientNotesRepository = {
  async listForContact(orgId: string, contactId: string): Promise<PatientNoteItem[]> {
    const rows = await db.select().from(schema.patientNotes)
      .where(and(eq(schema.patientNotes.organizationId, orgId), eq(schema.patientNotes.contactId, contactId)))
      .orderBy(desc(schema.patientNotes.createdAt));
    return rows.map(r => mapDate(r) as PatientNoteItem);
  },
  async create(orgId: string, contactId: string, data: { authorId?: string | null; authorName?: string; content: string }): Promise<PatientNoteItem | null> {
    const [contact] = await db.select().from(schema.contacts).where(and(eq(schema.contacts.organizationId, orgId), eq(schema.contacts.id, contactId)));
    if (!contact) return null;

    const id = makeId("pnt");
    const [row] = await db.insert(schema.patientNotes).values({
      id,
      organizationId: orgId,
      contactId,
      authorId: data.authorId ?? null,
      authorName: data.authorName || "Staff",
      content: data.content.trim(),
    }).returning();
    return mapDate(row) as PatientNoteItem;
  },
  async delete(orgId: string, noteId: string): Promise<boolean> {
    const res = await db.delete(schema.patientNotes)
      .where(and(eq(schema.patientNotes.organizationId, orgId), eq(schema.patientNotes.id, noteId)));
    return (res.rowCount ?? 0) > 0;
  }
};

export const conversationsRepository = {
  async list(orgId: string, filters?: { branchId?: string | null }): Promise<ConversationItem[]> {
    const conditions = [eq(schema.conversations.organizationId, orgId)];
    if (filters?.branchId) {
      conditions.push(eq(schema.conversations.branchId, filters.branchId));
    }
    const rows = await db.select().from(schema.conversations).where(and(...conditions));
    return rows.map(r => mapDate(r) as ConversationItem);
  },
  async listByContact(orgId: string, contactId: string): Promise<ConversationItem[]> {
    const rows = await db.select().from(schema.conversations).where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.contactId, contactId)));
    return rows.map(r => mapDate(r) as ConversationItem);
  },
  async get(orgId: string, id: string): Promise<ConversationItem | null> {
    const [row] = await db.select().from(schema.conversations).where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.id, id)));
    return row ? (mapDate(row) as ConversationItem) : null;
  },
  async getOrCreateOpen(orgId: string, data: { contactId: string; whatsappInstanceId: string; branchId?: string | null }): Promise<ConversationItem> {
    return await db.transaction(async (tx) => {
      const allRows = await tx.select().from(schema.conversations)
        .where(
          and(
            eq(schema.conversations.organizationId, orgId),
            eq(schema.conversations.contactId, data.contactId),
            eq(schema.conversations.whatsappInstanceId, data.whatsappInstanceId)
          )
        );
      
      const existing = allRows
        .filter(c => c.status !== "closed")
        .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
        
      if (existing.length > 0) return mapDate(existing[0]) as ConversationItem;

      // Inherit branchId from WhatsApp instance if not explicitly provided
      let branchId = data.branchId ?? null;
      if (!branchId) {
        const [inst] = await tx.select({ branchId: schema.whatsappInstances.branchId })
          .from(schema.whatsappInstances)
          .where(and(eq(schema.whatsappInstances.organizationId, orgId), eq(schema.whatsappInstances.id, data.whatsappInstanceId)));
        branchId = inst?.branchId ?? null;
      }

      const id = makeId("cnv");
      const [row] = await tx.insert(schema.conversations).values({
        id,
        organizationId: orgId,
        branchId,
        contactId: data.contactId,
        whatsappInstanceId: data.whatsappInstanceId,
        status: "open",
        aiEnabled: true,
        handoffRequired: false,
      }).returning();
      return mapDate(row) as ConversationItem;
    });
  },
  async touch(orgId: string, id: string): Promise<void> {
    await db.update(schema.conversations)
      .set({ lastMessageAt: new Date(), updatedAt: new Date() })
      .where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.id, id)));
  },
  async markPendingHandoff(orgId: string, id: string, data: { reason: string; priority: "low" | "normal" | "high" | "urgent" }): Promise<ConversationItem | null> {
    const [row] = await db.update(schema.conversations)
      .set({
        status: "pending_handoff",
        handoffRequired: true,
        handoffReason: data.reason,
        handoffPriority: data.priority,
        updatedAt: new Date(),
      })
      .where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.id, id)))
      .returning();
    return row ? (mapDate(row) as ConversationItem) : null;
  },
  async setAiEnabled(orgId: string, instanceId: string, enabled: boolean): Promise<number> {
    const result = await db.update(schema.conversations)
      .set({ aiEnabled: enabled, updatedAt: new Date() })
      .where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.whatsappInstanceId, instanceId)));
    return result.rowCount ?? 0;
  },
  async setPendingBooking(orgId: string, conversationId: string, pending: ConversationItem["pendingBooking"]): Promise<ConversationItem | null> {
    const [row] = await db.update(schema.conversations)
      .set({ pendingBooking: pending, updatedAt: new Date() })
      .where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.id, conversationId)))
      .returning();
    return row ? (mapDate(row) as ConversationItem) : null;
  },
};

export const messagesRepository = {
  async listRecent(orgId: string, conversationId: string, limit: number): Promise<MessageItem[]> {
    const rows = await db.select().from(schema.messages)
      .where(and(eq(schema.messages.organizationId, orgId), eq(schema.messages.conversationId, conversationId)))
      .orderBy(desc(schema.messages.createdAt))
      .limit(limit);
    return rows.reverse().map(r => mapDate(r) as MessageItem);
  },
  async existsByExternalId(orgId: string, externalMessageId: string): Promise<boolean> {
    const [row] = await db.select().from(schema.messages)
      .where(and(eq(schema.messages.organizationId, orgId), eq(schema.messages.externalMessageId, externalMessageId)));
    return !!row;
  },
  async createIfNew(orgId: string, data: Omit<MessageItem, "id" | "organizationId" | "createdAt">): Promise<{ item: MessageItem; created: boolean }> {
    return await db.transaction(async (tx) => {
      if (data.externalMessageId) {
        // Enforce atomic idempotency under high concurrency
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtext(${`msg_ext_${orgId}_${data.externalMessageId}`}))`
        );
        const [existing] = await tx.select().from(schema.messages)
          .where(and(eq(schema.messages.organizationId, orgId), eq(schema.messages.externalMessageId, data.externalMessageId)));
        if (existing) return { item: mapDate(existing) as MessageItem, created: false };
      }
      const id = makeId("msg");
      const [row] = await tx.insert(schema.messages).values({
        ...data,
        id,
        organizationId: orgId,
      }).returning();
      return { item: mapDate(row) as MessageItem, created: true };
    });
  },
  async updateStatus(orgId: string, messageId: string, patch: { status?: MessageStatus; providerMessageId?: string | null; providerError?: string | null }): Promise<MessageItem | null> {
    const [row] = await db.update(schema.messages)
      .set(patch)
      .where(and(eq(schema.messages.organizationId, orgId), eq(schema.messages.id, messageId)))
      .returning();
    return row ? (mapDate(row) as MessageItem) : null;
  },
  async updateStatusByExternalId(orgId: string, externalMessageId: string, status: MessageStatus): Promise<MessageItem | null> {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(schema.messages)
        .where(and(
          eq(schema.messages.organizationId, orgId),
          inArray(schema.messages.externalMessageId, [externalMessageId, null as unknown as string])
        ));
        
      const existing = rows.find(m => m.providerMessageId === externalMessageId || m.externalMessageId === externalMessageId);
      
      if (!existing) return null;
      if (status === "read" && existing.status !== "delivered" && existing.status !== "sent") return mapDate(existing) as MessageItem;
      
      const [row] = await tx.update(schema.messages)
        .set({ status })
        .where(and(eq(schema.messages.organizationId, orgId), eq(schema.messages.id, existing.id)))
        .returning();
      return row ? (mapDate(row) as MessageItem) : null;
    });
  },
};

export const instancesRepository = {
  async list(orgId: string, filters?: { branchId?: string | null }): Promise<WhatsAppInstanceItem[]> {
    const conditions = [eq(schema.whatsappInstances.organizationId, orgId)];
    if (filters?.branchId) {
      conditions.push(eq(schema.whatsappInstances.branchId, filters.branchId));
    }
    const rows = await db.select().from(schema.whatsappInstances).where(and(...conditions));
    return rows.map(r => mapDate(r) as WhatsAppInstanceItem);
  },
  async getById(orgId: string, id: string): Promise<WhatsAppInstanceItem | null> {
    const [row] = await db.select().from(schema.whatsappInstances).where(and(eq(schema.whatsappInstances.organizationId, orgId), eq(schema.whatsappInstances.id, id)));
    return row ? (mapDate(row) as WhatsAppInstanceItem) : null;
  },
  async getByName(instanceName: string): Promise<WhatsAppInstanceItem | null> {
    const [row] = await db.select().from(schema.whatsappInstances).where(eq(schema.whatsappInstances.instanceName, instanceName));
    return row ? (mapDate(row) as WhatsAppInstanceItem) : null;
  },
  async create(orgId: string, data: { instanceName: string; phoneNumber?: string; branchId?: string | null; connectionMetadata?: Record<string, unknown> | null; status?: WhatsAppInstanceItem["status"] }): Promise<WhatsAppInstanceItem> {
    const id = makeId("wai");
    const [row] = await db.insert(schema.whatsappInstances).values({
      id,
      organizationId: orgId,
      branchId: data.branchId ?? null,
      provider: "evolution",
      instanceName: data.instanceName,
      phoneNumber: data.phoneNumber ?? "",
      status: data.status ?? "disconnected",
      connectionMetadata: data.connectionMetadata ?? null,
    }).returning();
    return mapDate(row) as WhatsAppInstanceItem;
  },
  async updateConnectionState(
    instanceName: string,
    status: WhatsAppInstanceItem["status"],
    extra?: {
      errorState?: string | null;
      phoneNumber?: string;
      connectionMetadata?: Record<string, unknown> | null;
    }
  ): Promise<WhatsAppInstanceItem | null> {
    const patch: Record<string, unknown> = {
      status,
      lastSyncAt: new Date(),
      updatedAt: new Date(),
    };
    if (status === "connected") {
      patch.lastConnectedAt = new Date();
      patch.errorState = null;
    } else if (status === "disconnected" || status === "error" || status === "logged_out") {
      patch.lastDisconnectedAt = new Date();
      if (extra?.errorState !== undefined) patch.errorState = extra.errorState;
    } else if (extra?.errorState !== undefined) {
      patch.errorState = extra.errorState;
    }

    if (extra?.phoneNumber) {
      patch.phoneNumber = extra.phoneNumber;
    }
    if (extra?.connectionMetadata !== undefined) {
      patch.connectionMetadata = extra.connectionMetadata;
    }

    const [row] = await db.update(schema.whatsappInstances)
      .set(patch)
      .where(eq(schema.whatsappInstances.instanceName, instanceName))
      .returning();
    return row ? (mapDate(row) as WhatsAppInstanceItem) : null;
  },
  async delete(orgId: string, id: string): Promise<boolean> {
    const result = await db.delete(schema.whatsappInstances)
      .where(and(eq(schema.whatsappInstances.organizationId, orgId), eq(schema.whatsappInstances.id, id)));
    return (result.rowCount ?? 0) > 0;
  },
  async setAiEnabled(orgId: string, id: string, enabled: boolean): Promise<WhatsAppInstanceItem | null> {
    const [row] = await db.update(schema.whatsappInstances)
      .set({ aiEnabled: enabled, updatedAt: new Date() })
      .where(and(eq(schema.whatsappInstances.organizationId, orgId), eq(schema.whatsappInstances.id, id)))
      .returning();
    return row ? (mapDate(row) as WhatsAppInstanceItem) : null;
  },
  async setLastSync(orgId: string, id: string): Promise<WhatsAppInstanceItem | null> {
    const [row] = await db.update(schema.whatsappInstances)
      .set({ lastSyncAt: new Date(), updatedAt: new Date() })
      .where(and(eq(schema.whatsappInstances.organizationId, orgId), eq(schema.whatsappInstances.id, id)))
      .returning();
    return row ? (mapDate(row) as WhatsAppInstanceItem) : null;
  },
};

export const appointmentsRepository = {
  async list(orgId: string, filters?: { branchId?: string | null }): Promise<AppointmentItem[]> {
    const conditions = [eq(schema.appointments.organizationId, orgId)];
    if (filters?.branchId) {
      conditions.push(eq(schema.appointments.branchId, filters.branchId));
    }
    const rows = await db.select().from(schema.appointments).where(and(...conditions));
    return rows.map(r => mapDate(r) as AppointmentItem);
  },
  async get(orgId: string, id: string): Promise<AppointmentItem | null> {
    const [row] = await db.select().from(schema.appointments).where(and(eq(schema.appointments.organizationId, orgId), eq(schema.appointments.id, id)));
    return row ? (mapDate(row) as AppointmentItem) : null;
  },
  async listByContact(orgId: string, contactId: string): Promise<AppointmentItem[]> {
    const rows = await db.select().from(schema.appointments).where(and(eq(schema.appointments.organizationId, orgId), eq(schema.appointments.contactId, contactId)));
    return rows.map(r => mapDate(r) as AppointmentItem);
  },
  async listByDate(orgId: string, date: string, branchId?: string | null): Promise<AppointmentItem[]> {
    const conditions = [
      eq(schema.appointments.organizationId, orgId),
      eq(schema.appointments.date, date),
    ];
    if (branchId) {
      conditions.push(eq(schema.appointments.branchId, branchId));
    }
    const rows = await db.select().from(schema.appointments).where(and(...conditions));
    return rows.map(r => mapDate(r) as AppointmentItem);
  },
  async create(orgId: string, data: Omit<AppointmentItem, "id" | "organizationId" | "createdAt" | "updatedAt" | "reference">): Promise<AppointmentItem> {
    const id = makeId("apt");
    const reference = `APT-${randomBytes(3).toString("hex").toUpperCase()}`;
    const [row] = await db.insert(schema.appointments).values({
      ...data,
      branchId: data.branchId ?? null,
      id,
      reference,
      organizationId: orgId,
    }).returning();
    return mapDate(row) as AppointmentItem;
  },
  async bookSlotAtomic(
    orgId: string,
    data: Omit<AppointmentItem, "id" | "organizationId" | "createdAt" | "updatedAt" | "reference">
  ): Promise<{ ok: true; appointment: AppointmentItem } | { ok: false; error: string; reason: string }> {
    return await db.transaction(async (tx) => {
      // Advisory transaction lock scoped to organization + branch + date + slot
      const branchKey = data.branchId || "root";
      const lockKey = `slot:${orgId}:${branchKey}:${data.date}:${data.startTime}`;
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`);

      const [h, m] = data.startTime.split(":").map(Number);
      const startMin = h * 60 + m;
      const [eh, em] = data.endTime.split(":").map(Number);
      const endMin = eh * 60 + em;

      const conditions = [
        eq(schema.appointments.organizationId, orgId),
        eq(schema.appointments.date, data.date),
        ne(schema.appointments.status, "CANCELLED"),
        ne(schema.appointments.status, "NO_SHOW"),
      ];
      if (data.branchId) {
        conditions.push(eq(schema.appointments.branchId, data.branchId));
      }

      const existingRows = await tx.select().from(schema.appointments).where(and(...conditions));

      const hasOverlap = existingRows.some((appt) => {
        const [ah, am] = appt.startTime.split(":").map(Number);
        const [aeh, aem] = appt.endTime.split(":").map(Number);
        const aStart = ah * 60 + am;
        const aEnd = aeh * 60 + aem;
        return startMin < aEnd && endMin > aStart;
      });

      if (hasOverlap) {
        return { ok: false, error: "Slot is no longer available.", reason: "slot_unavailable" };
      }

      const id = makeId("apt");
      const reference = `APT-${randomBytes(3).toString("hex").toUpperCase()}`;
      const [row] = await tx.insert(schema.appointments).values({
        ...data,
        branchId: data.branchId ?? null,
        id,
        reference,
        organizationId: orgId,
      }).returning();

      return { ok: true, appointment: mapDate(row) as AppointmentItem };
    });
  },
  async update(orgId: string, id: string, patch: Partial<Omit<AppointmentItem, "id" | "organizationId" | "createdAt">>): Promise<AppointmentItem | null> {
    const [row] = await db.update(schema.appointments)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(eq(schema.appointments.organizationId, orgId), eq(schema.appointments.id, id)))
      .returning();
    return row ? (mapDate(row) as AppointmentItem) : null;
  },
  async cancel(orgId: string, id: string): Promise<AppointmentItem | null> {
    return this.update(orgId, id, { status: "CANCELLED" });
  },
};
export interface DashboardMetrics {
  todayAppointments: number;
  upcomingAppointments: number;
  newLeads: number;
  pendingHandoffs: number;
  bookingRequests: number;
}

export async function getDashboardMetrics(orgId: string): Promise<DashboardMetrics> {
  const today = new Date().toISOString().split('T')[0];
  
  const [todayAppts] = await db.select({ count: count() }).from(schema.appointments).where(and(eq(schema.appointments.organizationId, orgId), eq(schema.appointments.date, today)));
  const [upcomingAppts] = await db.select({ count: count() }).from(schema.appointments).where(and(eq(schema.appointments.organizationId, orgId), gte(schema.appointments.date, today), inArray(schema.appointments.status, ['REQUESTED', 'CONFIRMED'])));
  
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const [newLeads] = await db.select({ count: count() }).from(schema.contacts).where(and(eq(schema.contacts.organizationId, orgId), gte(schema.contacts.createdAt, sevenDaysAgo)));
  const [pendingHandoffs] = await db.select({ count: count() }).from(schema.conversations).where(and(eq(schema.conversations.organizationId, orgId), eq(schema.conversations.handoffRequired, true)));
  const [bookingRequests] = await db.select({ count: count() }).from(schema.appointments).where(and(eq(schema.appointments.organizationId, orgId), eq(schema.appointments.status, 'REQUESTED')));

  return {
    todayAppointments: Number(todayAppts?.count || 0),
    upcomingAppointments: Number(upcomingAppts?.count || 0),
    newLeads: Number(newLeads?.count || 0),
    pendingHandoffs: Number(pendingHandoffs?.count || 0),
    bookingRequests: Number(bookingRequests?.count || 0),
  };
}

export interface ActivityRow {
  label: string;
  status: string;
  tone: 'success' | 'navy' | 'default';
  createdAt: Date;
}

export async function getRecentActivityLog(orgId: string): Promise<ActivityRow[]> {
  const appts = await db.select().from(schema.appointments).where(eq(schema.appointments.organizationId, orgId)).orderBy(desc(schema.appointments.createdAt)).limit(5);
  const contacts = await db.select().from(schema.contacts).where(eq(schema.contacts.organizationId, orgId)).orderBy(desc(schema.contacts.createdAt)).limit(5);
  
  const activities: ActivityRow[] = [];
  appts.forEach(a => activities.push({ label: `Appointment ${a.reference} created`, status: a.status, tone: a.status === 'CONFIRMED' ? 'success' : 'navy', createdAt: a.createdAt }));
  contacts.forEach(c => activities.push({ label: `New contact: ${c.displayName || c.phone}`, status: 'New', tone: 'default', createdAt: c.createdAt }));
  
  return activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5);
}

export const workingHoursRepository = {
  async list(orgId: string): Promise<ClinicWorkingHoursItem[]> {
    const rows = await db.select().from(schema.clinicWorkingHours)
      .where(eq(schema.clinicWorkingHours.organizationId, orgId))
      .orderBy(asc(schema.clinicWorkingHours.dayOfWeek));
    return rows.map(r => mapDate(r) as ClinicWorkingHoursItem);
  },
  async getForDay(orgId: string, dayOfWeek: number): Promise<ClinicWorkingHoursItem | null> {
    const [row] = await db.select().from(schema.clinicWorkingHours)
      .where(and(eq(schema.clinicWorkingHours.organizationId, orgId), eq(schema.clinicWorkingHours.dayOfWeek, dayOfWeek)));
    return row ? (mapDate(row) as ClinicWorkingHoursItem) : null;
  },
  async setDay(orgId: string, data: { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }): Promise<ClinicWorkingHoursItem> {
    const existing = await this.getForDay(orgId, data.dayOfWeek);
    if (existing) {
      const [row] = await db.update(schema.clinicWorkingHours)
        .set({
          openTime: data.openTime,
          closeTime: data.closeTime,
          isClosed: data.isClosed,
          updatedAt: new Date(),
        })
        .where(and(eq(schema.clinicWorkingHours.organizationId, orgId), eq(schema.clinicWorkingHours.dayOfWeek, data.dayOfWeek)))
        .returning();
      return mapDate(row) as ClinicWorkingHoursItem;
    } else {
      const id = makeId("wh");
      const [row] = await db.insert(schema.clinicWorkingHours)
        .values({
          id,
          organizationId: orgId,
          dayOfWeek: data.dayOfWeek,
          openTime: data.openTime,
          closeTime: data.closeTime,
          isClosed: data.isClosed,
        })
        .returning();
      return mapDate(row) as ClinicWorkingHoursItem;
    }
  },
  async setWeek(orgId: string, days: Array<{ dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }>): Promise<ClinicWorkingHoursItem[]> {
    const results: ClinicWorkingHoursItem[] = [];
    for (const d of days) {
      results.push(await this.setDay(orgId, d));
    }
    return results;
  },
};

export const bookingRulesRepository = {
  async get(orgId: string): Promise<ClinicBookingRulesItem | null> {
    const [row] = await db.select().from(schema.clinicBookingRules)
      .where(eq(schema.clinicBookingRules.organizationId, orgId));
    return row ? (mapDate(row) as ClinicBookingRulesItem) : null;
  },
  async getOrCreateDefault(orgId: string): Promise<ClinicBookingRulesItem> {
    const existing = await this.get(orgId);
    if (existing) return existing;
    const id = makeId("br");
    const [row] = await db.insert(schema.clinicBookingRules)
      .values({
        id,
        organizationId: orgId,
        minNoticeHours: 2,
        cancellationWindowHours: 24,
        maxAdvanceDays: 30,
        autoConfirm: true,
        requiresDeposit: false,
        depositPercentage: 0,
        slotIntervalMinutes: 30,
        timezone: "Asia/Riyadh",
      })
      .onConflictDoNothing()
      .returning();
    if (row) return mapDate(row) as ClinicBookingRulesItem;
    const fallback = await this.get(orgId);
    return fallback!;
  },
  async update(orgId: string, patch: Partial<Omit<ClinicBookingRulesItem, "id" | "organizationId" | "createdAt" | "updatedAt">>): Promise<ClinicBookingRulesItem> {
    await this.getOrCreateDefault(orgId);
    const [row] = await db.update(schema.clinicBookingRules)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(schema.clinicBookingRules.organizationId, orgId))
      .returning();
    return mapDate(row) as ClinicBookingRulesItem;
  },
};

export interface AuditLogFilters {
  from?: Date;
  to?: Date;
  actorUserId?: string;
  action?: string;
  entityType?: string;
  limit?: number;
  offset?: number;
}

export const auditLogsRepository = {
  async create(
    orgId: string,
    data: {
      actorUserId?: string | null;
      actorName?: string | null;
      actorEmail?: string | null;
      action: string;
      entityType: string;
      entityId?: string | null;
      metadata?: Record<string, unknown> | null;
      ipAddress?: string | null;
      userAgent?: string | null;
    }
  ): Promise<AuditLogItem> {
    const id = makeId("aud");
    const [row] = await db
      .insert(schema.auditLogs)
      .values({
        id,
        organizationId: orgId,
        actorUserId: data.actorUserId || null,
        actorName: data.actorName || null,
        actorEmail: data.actorEmail || null,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId || null,
        metadata: data.metadata || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
      })
      .returning();
    return mapDate(row) as AuditLogItem;
  },

  async list(orgId: string, filters: AuditLogFilters = {}): Promise<{ items: AuditLogItem[]; total: number }> {
    let whereClause = eq(schema.auditLogs.organizationId, orgId);

    if (filters.actorUserId) {
      whereClause = and(whereClause, eq(schema.auditLogs.actorUserId, filters.actorUserId))!;
    }
    if (filters.action) {
      whereClause = and(whereClause, eq(schema.auditLogs.action, filters.action))!;
    }
    if (filters.entityType) {
      whereClause = and(whereClause, eq(schema.auditLogs.entityType, filters.entityType))!;
    }
    if (filters.from) {
      whereClause = and(whereClause, gte(schema.auditLogs.createdAt, filters.from))!;
    }
    if (filters.to) {
      whereClause = and(whereClause, lte(schema.auditLogs.createdAt, filters.to))!;
    }

    const limit = Math.min(Math.max(filters.limit ?? 50, 1), 100);
    const offset = Math.max(filters.offset ?? 0, 0);

    const [countRow] = await db
      .select({ count: count() })
      .from(schema.auditLogs)
      .where(whereClause);

    const rows = await db
      .select()
      .from(schema.auditLogs)
      .where(whereClause)
      .orderBy(desc(schema.auditLogs.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      items: rows.map((r) => mapDate(r) as AuditLogItem),
      total: Number(countRow?.count || 0),
    };
  },

  async getDistinctFilters(orgId: string): Promise<{ actions: string[]; entityTypes: string[] }> {
    const actionRows = await db
      .selectDistinct({ action: schema.auditLogs.action })
      .from(schema.auditLogs)
      .where(eq(schema.auditLogs.organizationId, orgId));

    const entityRows = await db
      .selectDistinct({ entityType: schema.auditLogs.entityType })
      .from(schema.auditLogs)
      .where(eq(schema.auditLogs.organizationId, orgId));

    return {
      actions: actionRows.map((r) => r.action).sort(),
      entityTypes: entityRows.map((r) => r.entityType).sort(),
    };
  },
};

export const plansRepository = {
  async list(): Promise<PlanItem[]> {
    await this.seedDefaultPlans();
    const rows = await db
      .select()
      .from(schema.plans)
      .where(eq(schema.plans.active, true))
      .orderBy(asc(schema.plans.monthlyPrice));
    return rows.map((r) => mapDate(r) as unknown as PlanItem);
  },

  async get(id: string): Promise<PlanItem | null> {
    await this.seedDefaultPlans();
    const [row] = await db
      .select()
      .from(schema.plans)
      .where(eq(schema.plans.id, id));
    return row ? (mapDate(row) as unknown as PlanItem) : null;
  },

  async getByKey(key: string): Promise<PlanItem | null> {
    await this.seedDefaultPlans();
    const normalized = key.trim().toLowerCase();
    const [row] = await db
      .select()
      .from(schema.plans)
      .where(eq(schema.plans.key, normalized));
    return row ? (mapDate(row) as unknown as PlanItem) : null;
  },

  async seedDefaultPlans(): Promise<void> {
    for (const p of DEFAULT_PLANS) {
      await db
        .insert(schema.plans)
        .values({
          id: p.id,
          key: p.key,
          name: p.name,
          description: p.description,
          monthlyPrice: p.monthlyPrice,
          annualPrice: p.annualPrice,
          currency: p.currency,
          active: p.active,
          limits: p.limits,
          features: p.features,
        })
        .onConflictDoUpdate({
          target: schema.plans.key,
          set: {
            name: p.name,
            description: p.description,
            monthlyPrice: p.monthlyPrice,
            annualPrice: p.annualPrice,
            currency: p.currency,
            active: p.active,
            limits: p.limits,
            features: p.features,
            updatedAt: new Date(),
          },
        });
    }
  },
};

export const subscriptionsRepository = {
  async getByOrg(orgId: string): Promise<SubscriptionItem | null> {
    const [row] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.organizationId, orgId));
    return row ? (mapDate(row) as unknown as SubscriptionItem) : null;
  },

  async create(
    orgId: string,
    data: {
      planId: string;
      status?: SubscriptionStatus;
      currentPeriodStart?: Date;
      currentPeriodEnd?: Date;
      trialStart?: Date | null;
      trialEnd?: Date | null;
      cancelAtPeriodEnd?: boolean;
    }
  ): Promise<SubscriptionItem> {
    const id = makeId("sub");
    const pStart = data.currentPeriodStart ?? new Date();
    const pEnd =
      data.currentPeriodEnd ??
      new Date(new Date().setMonth(new Date().getMonth() + 1));

    const [row] = await db
      .insert(schema.subscriptions)
      .values({
        id,
        organizationId: orgId,
        planId: data.planId,
        status: data.status ?? "active",
        currentPeriodStart: pStart,
        currentPeriodEnd: pEnd,
        trialStart: data.trialStart ?? null,
        trialEnd: data.trialEnd ?? null,
        cancelAtPeriodEnd: data.cancelAtPeriodEnd ?? false,
      })
      .returning();

    return mapDate(row) as unknown as SubscriptionItem;
  },

  async update(
    orgId: string,
    patch: Partial<{
      planId: string;
      status: SubscriptionStatus;
      currentPeriodStart: Date;
      currentPeriodEnd: Date;
      trialStart: Date | null;
      trialEnd: Date | null;
      cancelAtPeriodEnd: boolean;
      providerCustomerId: string | null;
      providerSubscriptionId: string | null;
    }>
  ): Promise<SubscriptionItem | null> {
    const [row] = await db
      .update(schema.subscriptions)
      .set({
        ...patch,
        updatedAt: new Date(),
      })
      .where(eq(schema.subscriptions.organizationId, orgId))
      .returning();

    return row ? (mapDate(row) as unknown as SubscriptionItem) : null;
  },

  async ensureSubscription(orgId: string): Promise<{ subscription: SubscriptionItem; plan: PlanItem }> {
    await plansRepository.seedDefaultPlans();
    let sub = await this.getByOrg(orgId);

    if (!sub) {
      // Find organization to check plan name
      const [org] = await db
        .select({ plan: schema.organizations.plan })
        .from(schema.organizations)
        .where(eq(schema.organizations.id, orgId));

      const planKey = (org?.plan || "starter").toLowerCase();
      let plan = await plansRepository.getByKey(planKey);
      if (!plan) {
        plan = (await plansRepository.getByKey("starter"))!;
      }

      sub = await this.create(orgId, {
        planId: plan.id,
        status: "active",
      });

      return { subscription: sub, plan };
    }

    const plan = (await plansRepository.get(sub.planId)) ?? (await plansRepository.getByKey("starter"))!;
    return { subscription: sub, plan };
  },
};

export const branchesRepository = {
  async list(orgId: string, filters?: { isActive?: boolean; search?: string }): Promise<BranchItem[]> {
    const conditions = [eq(schema.branches.organizationId, orgId)];
    if (filters?.isActive !== undefined) {
      conditions.push(eq(schema.branches.isActive, filters.isActive));
    }
    const rows = await db
      .select()
      .from(schema.branches)
      .where(and(...conditions))
      .orderBy(asc(schema.branches.createdAt));

    let items = rows.map((r) => mapDate(r) as BranchItem);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.code.toLowerCase().includes(q) ||
          (b.city && b.city.toLowerCase().includes(q))
      );
    }
    return items;
  },

  async get(orgId: string, id: string): Promise<BranchItem | null> {
    const [row] = await db
      .select()
      .from(schema.branches)
      .where(and(eq(schema.branches.organizationId, orgId), eq(schema.branches.id, id)));
    return row ? (mapDate(row) as BranchItem) : null;
  },

  async getByCode(orgId: string, code: string): Promise<BranchItem | null> {
    const [row] = await db
      .select()
      .from(schema.branches)
      .where(and(eq(schema.branches.organizationId, orgId), eq(schema.branches.code, code.toUpperCase())));
    return row ? (mapDate(row) as BranchItem) : null;
  },

  async create(
    orgId: string,
    data: {
      name: string;
      code: string;
      phone?: string | null;
      email?: string | null;
      address?: string | null;
      city?: string | null;
      country?: string;
      timezone?: string;
      isActive?: boolean;
    }
  ): Promise<BranchItem> {
    const id = makeId("brn");
    const [row] = await db
      .insert(schema.branches)
      .values({
        id,
        organizationId: orgId,
        name: data.name,
        code: data.code.toUpperCase(),
        phone: data.phone || null,
        email: data.email || null,
        address: data.address || null,
        city: data.city || null,
        country: data.country || "SA",
        timezone: data.timezone || "Asia/Riyadh",
        isActive: data.isActive !== undefined ? data.isActive : true,
      })
      .returning();

    return mapDate(row) as BranchItem;
  },

  async update(
    orgId: string,
    id: string,
    patch: Partial<{
      name: string;
      code: string;
      phone: string | null;
      email: string | null;
      address: string | null;
      city: string | null;
      country: string;
      timezone: string;
      isActive: boolean;
    }>
  ): Promise<BranchItem | null> {
    const updateData: Record<string, unknown> = {
      ...patch,
      updatedAt: new Date(),
    };
    if (patch.code) {
      updateData.code = patch.code.toUpperCase();
    }
    const [row] = await db
      .update(schema.branches)
      .set(updateData)
      .where(and(eq(schema.branches.organizationId, orgId), eq(schema.branches.id, id)))
      .returning();

    return row ? (mapDate(row) as BranchItem) : null;
  },

  async delete(orgId: string, id: string): Promise<boolean> {
    const result = await db
      .delete(schema.branches)
      .where(and(eq(schema.branches.organizationId, orgId), eq(schema.branches.id, id)))
      .returning();
    return result.length > 0;
  },
};

export const branchMembershipsRepository = {
  async listByBranch(orgId: string, branchId: string): Promise<BranchMembershipItem[]> {
    const rows = await db
      .select()
      .from(schema.branchMemberships)
      .where(
        and(
          eq(schema.branchMemberships.organizationId, orgId),
          eq(schema.branchMemberships.branchId, branchId)
        )
      );
    return rows.map((r) => mapDate(r) as BranchMembershipItem);
  },

  async listByUser(orgId: string, userId: string): Promise<BranchMembershipItem[]> {
    const rows = await db
      .select()
      .from(schema.branchMemberships)
      .where(
        and(
          eq(schema.branchMemberships.organizationId, orgId),
          eq(schema.branchMemberships.userId, userId)
        )
      );
    return rows.map((r) => mapDate(r) as BranchMembershipItem);
  },

  async addMember(
    orgId: string,
    branchId: string,
    userId: string,
    isPrimary = false
  ): Promise<BranchMembershipItem> {
    const existing = await db
      .select()
      .from(schema.branchMemberships)
      .where(
        and(
          eq(schema.branchMemberships.organizationId, orgId),
          eq(schema.branchMemberships.branchId, branchId),
          eq(schema.branchMemberships.userId, userId)
        )
      );
    if (existing[0]) {
      return mapDate(existing[0]) as BranchMembershipItem;
    }

    const id = makeId("brm");
    const [row] = await db
      .insert(schema.branchMemberships)
      .values({
        id,
        organizationId: orgId,
        branchId,
        userId,
        isPrimary,
      })
      .returning();

    return mapDate(row) as BranchMembershipItem;
  },

  async removeMember(orgId: string, branchId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(schema.branchMemberships)
      .where(
        and(
          eq(schema.branchMemberships.organizationId, orgId),
          eq(schema.branchMemberships.branchId, branchId),
          eq(schema.branchMemberships.userId, userId)
        )
      )
      .returning();
    return result.length > 0;
  },

  async isMember(orgId: string, branchId: string, userId: string): Promise<boolean> {
    const [row] = await db
      .select({ id: schema.branchMemberships.id })
      .from(schema.branchMemberships)
      .where(
        and(
          eq(schema.branchMemberships.organizationId, orgId),
          eq(schema.branchMemberships.branchId, branchId),
          eq(schema.branchMemberships.userId, userId)
        )
      );
    return Boolean(row);
  },
};

export const branchWorkingHoursRepository = {
  async list(orgId: string, branchId: string): Promise<BranchWorkingHoursItem[]> {
    const rows = await db
      .select()
      .from(schema.branchWorkingHours)
      .where(
        and(
          eq(schema.branchWorkingHours.organizationId, orgId),
          eq(schema.branchWorkingHours.branchId, branchId)
        )
      )
      .orderBy(asc(schema.branchWorkingHours.dayOfWeek));
    return rows.map((r) => mapDate(r) as BranchWorkingHoursItem);
  },

  async getForDay(orgId: string, branchId: string, dayOfWeek: number): Promise<BranchWorkingHoursItem | null> {
    const [row] = await db
      .select()
      .from(schema.branchWorkingHours)
      .where(
        and(
          eq(schema.branchWorkingHours.organizationId, orgId),
          eq(schema.branchWorkingHours.branchId, branchId),
          eq(schema.branchWorkingHours.dayOfWeek, dayOfWeek)
        )
      );
    return row ? (mapDate(row) as BranchWorkingHoursItem) : null;
  },

  async setDay(
    orgId: string,
    branchId: string,
    data: { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }
  ): Promise<BranchWorkingHoursItem> {
    const existing = await this.getForDay(orgId, branchId, data.dayOfWeek);
    if (existing) {
      const [row] = await db
        .update(schema.branchWorkingHours)
        .set({
          openTime: data.openTime,
          closeTime: data.closeTime,
          isClosed: data.isClosed,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(schema.branchWorkingHours.organizationId, orgId),
            eq(schema.branchWorkingHours.branchId, branchId),
            eq(schema.branchWorkingHours.dayOfWeek, data.dayOfWeek)
          )
        )
        .returning();
      return mapDate(row) as BranchWorkingHoursItem;
    } else {
      const id = makeId("bwh");
      const [row] = await db
        .insert(schema.branchWorkingHours)
        .values({
          id,
          organizationId: orgId,
          branchId,
          dayOfWeek: data.dayOfWeek,
          openTime: data.openTime,
          closeTime: data.closeTime,
          isClosed: data.isClosed,
        })
        .returning();
      return mapDate(row) as BranchWorkingHoursItem;
    }
  },

  async setWeek(
    orgId: string,
    branchId: string,
    days: Array<{ dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }>
  ): Promise<BranchWorkingHoursItem[]> {
    const results: BranchWorkingHoursItem[] = [];
    for (const d of days) {
      results.push(await this.setDay(orgId, branchId, d));
    }
    return results;
  },
};

export const branchBookingRulesRepository = {
  async get(orgId: string, branchId: string): Promise<BranchBookingRulesItem | null> {
    const [row] = await db
      .select()
      .from(schema.branchBookingRules)
      .where(
        and(
          eq(schema.branchBookingRules.organizationId, orgId),
          eq(schema.branchBookingRules.branchId, branchId)
        )
      );
    return row ? (mapDate(row) as BranchBookingRulesItem) : null;
  },

  async upsert(
    orgId: string,
    branchId: string,
    rules: Partial<Omit<BranchBookingRulesItem, "id" | "organizationId" | "branchId" | "createdAt" | "updatedAt">>
  ): Promise<BranchBookingRulesItem> {
    const existing = await this.get(orgId, branchId);
    if (existing) {
      const [row] = await db
        .update(schema.branchBookingRules)
        .set({ ...rules, updatedAt: new Date() })
        .where(
          and(
            eq(schema.branchBookingRules.organizationId, orgId),
            eq(schema.branchBookingRules.branchId, branchId)
          )
        )
        .returning();
      return mapDate(row) as BranchBookingRulesItem;
    } else {
      const id = makeId("bbr");
      const [row] = await db
        .insert(schema.branchBookingRules)
        .values({
          id,
          organizationId: orgId,
          branchId,
          minNoticeHours: rules.minNoticeHours ?? 2,
          cancellationWindowHours: rules.cancellationWindowHours ?? 24,
          maxAdvanceDays: rules.maxAdvanceDays ?? 30,
          autoConfirm: rules.autoConfirm !== undefined ? rules.autoConfirm : true,
          slotIntervalMinutes: rules.slotIntervalMinutes ?? 30,
          timezone: rules.timezone || "Asia/Riyadh",
        })
        .returning();
      return mapDate(row) as BranchBookingRulesItem;
    }
  },
};

function mapNotificationRow(r: Record<string, unknown>): NotificationItem {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id ?? r.organizationId),
    branchId: (r.branch_id ?? r.branchId ?? null) as string | null,
    contactId: (r.contact_id ?? r.contactId ?? null) as string | null,
    appointmentId: (r.appointment_id ?? r.appointmentId ?? null) as string | null,
    conversationId: (r.conversation_id ?? r.conversationId ?? null) as string | null,
    channel: (r.channel ?? "whatsapp") as NotificationChannel,
    notificationType: (r.notification_type ?? r.notificationType) as NotificationType,
    recipient: String(r.recipient),
    content: String(r.content),
    status: (r.status ?? "scheduled") as NotificationStatus,
    scheduledFor: (r.scheduled_for ?? r.scheduledFor) instanceof Date
      ? ((r.scheduled_for ?? r.scheduledFor) as Date).toISOString()
      : String(r.scheduled_for ?? r.scheduledFor),
    sentAt: (r.sent_at ?? r.sentAt)
      ? ((r.sent_at ?? r.sentAt) instanceof Date ? ((r.sent_at ?? r.sentAt) as Date).toISOString() : String(r.sent_at ?? r.sentAt))
      : null,
    failedAt: (r.failed_at ?? r.failedAt)
      ? ((r.failed_at ?? r.failedAt) instanceof Date ? ((r.failed_at ?? r.failedAt) as Date).toISOString() : String(r.failed_at ?? r.failedAt))
      : null,
    attempts: Number(r.attempts ?? 0),
    providerMessageId: (r.provider_message_id ?? r.providerMessageId ?? null) as string | null,
    idempotencyKey: String(r.idempotency_key ?? r.idempotencyKey),
    errorCode: (r.error_code ?? r.errorCode ?? null) as string | null,
    errorMessage: (r.error_message ?? r.errorMessage ?? null) as string | null,
    metadata: (r.metadata ?? null) as Record<string, unknown> | null,
    createdAt: (r.created_at ?? r.createdAt) instanceof Date
      ? ((r.created_at ?? r.createdAt) as Date).toISOString()
      : String(r.created_at ?? r.createdAt),
    updatedAt: (r.updated_at ?? r.updatedAt) instanceof Date
      ? ((r.updated_at ?? r.updatedAt) as Date).toISOString()
      : String(r.updated_at ?? r.updatedAt),
  };
}

export const automationRulesRepository = {
  async list(orgId: string, filters?: { branchId?: string; isActive?: boolean; triggerType?: TriggerType }): Promise<AutomationRuleItem[]> {
    const conditions = [eq(schema.automationRules.organizationId, orgId)];
    if (filters?.branchId) {
      conditions.push(or(eq(schema.automationRules.branchId, filters.branchId), sql`${schema.automationRules.branchId} IS NULL`)!);
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(schema.automationRules.isActive, filters.isActive));
    }
    if (filters?.triggerType) {
      conditions.push(eq(schema.automationRules.triggerType, filters.triggerType));
    }
    const rows = await db
      .select()
      .from(schema.automationRules)
      .where(and(...conditions))
      .orderBy(desc(schema.automationRules.createdAt));
    return rows.map((r) => ({
      ...mapDate(r),
      triggerType: r.triggerType as TriggerType,
      conditions: (r.conditions || []) as AutomationCondition[],
      actions: (r.actions || []) as AutomationAction[],
    })) as AutomationRuleItem[];
  },

  async get(orgId: string, id: string): Promise<AutomationRuleItem | null> {
    const [row] = await db
      .select()
      .from(schema.automationRules)
      .where(and(eq(schema.automationRules.organizationId, orgId), eq(schema.automationRules.id, id)));
    if (!row) return null;
    return {
      ...mapDate(row),
      triggerType: row.triggerType as TriggerType,
      conditions: (row.conditions || []) as AutomationCondition[],
      actions: (row.actions || []) as AutomationAction[],
    } as AutomationRuleItem;
  },

  async getActiveByTrigger(orgId: string, triggerType: TriggerType, branchId?: string | null): Promise<AutomationRuleItem[]> {
    const conditions = [
      eq(schema.automationRules.organizationId, orgId),
      eq(schema.automationRules.triggerType, triggerType),
      eq(schema.automationRules.isActive, true),
    ];
    if (branchId) {
      conditions.push(or(eq(schema.automationRules.branchId, branchId), sql`${schema.automationRules.branchId} IS NULL`)!);
    }
    const rows = await db
      .select()
      .from(schema.automationRules)
      .where(and(...conditions));
    return rows.map((r) => ({
      ...mapDate(r),
      triggerType: r.triggerType as TriggerType,
      conditions: (r.conditions || []) as AutomationCondition[],
      actions: (r.actions || []) as AutomationAction[],
    })) as AutomationRuleItem[];
  },

  async create(orgId: string, data: Omit<AutomationRuleItem, "id" | "organizationId" | "createdAt" | "updatedAt">): Promise<AutomationRuleItem> {
    const id = makeId("rule");
    const [row] = await db
      .insert(schema.automationRules)
      .values({
        id,
        organizationId: orgId,
        branchId: data.branchId ?? null,
        name: data.name,
        description: data.description ?? null,
        triggerType: data.triggerType,
        conditions: data.conditions ?? [],
        actions: data.actions ?? [],
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdBy: data.createdBy ?? null,
      })
      .returning();
    return {
      ...mapDate(row),
      triggerType: row.triggerType as TriggerType,
      conditions: (row.conditions || []) as AutomationCondition[],
      actions: (row.actions || []) as AutomationAction[],
    } as AutomationRuleItem;
  },

  async update(orgId: string, id: string, data: Partial<Omit<AutomationRuleItem, "id" | "organizationId" | "createdAt" | "updatedAt">>): Promise<AutomationRuleItem | null> {
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.branchId !== undefined) updateData.branchId = data.branchId;
    if (data.triggerType !== undefined) updateData.triggerType = data.triggerType;
    if (data.conditions !== undefined) updateData.conditions = data.conditions;
    if (data.actions !== undefined) updateData.actions = data.actions;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const [row] = await db
      .update(schema.automationRules)
      .set(updateData)
      .where(and(eq(schema.automationRules.organizationId, orgId), eq(schema.automationRules.id, id)))
      .returning();
    if (!row) return null;
    return {
      ...mapDate(row),
      triggerType: row.triggerType as TriggerType,
      conditions: (row.conditions || []) as AutomationCondition[],
      actions: (row.actions || []) as AutomationAction[],
    } as AutomationRuleItem;
  },

  async delete(orgId: string, id: string): Promise<boolean> {
    const result = await db
      .delete(schema.automationRules)
      .where(and(eq(schema.automationRules.organizationId, orgId), eq(schema.automationRules.id, id)))
      .returning();
    return result.length > 0;
  },

  async count(orgId: string): Promise<number> {
    const [res] = await db
      .select({ val: count() })
      .from(schema.automationRules)
      .where(eq(schema.automationRules.organizationId, orgId));
    return Number(res?.val ?? 0);
  },
};

export const automationRunsRepository = {
  async createIfNew(
    orgId: string,
    ruleId: string,
    triggerKey: string,
    branchId?: string | null,
    metadata?: Record<string, unknown>
  ): Promise<{ run: AutomationRunItem; created: boolean }> {
    const id = makeId("run");
    const [inserted] = await db
      .insert(schema.automationRuns)
      .values({
        id,
        organizationId: orgId,
        branchId: branchId ?? null,
        automationRuleId: ruleId,
        triggerKey,
        status: "pending",
        metadata: metadata ?? null,
      })
      .onConflictDoNothing({
        target: [schema.automationRuns.organizationId, schema.automationRuns.automationRuleId, schema.automationRuns.triggerKey],
      })
      .returning();

    if (inserted) {
      return { run: mapDate(inserted) as AutomationRunItem, created: true };
    }

    const [existing] = await db
      .select()
      .from(schema.automationRuns)
      .where(
        and(
          eq(schema.automationRuns.organizationId, orgId),
          eq(schema.automationRuns.automationRuleId, ruleId),
          eq(schema.automationRuns.triggerKey, triggerKey)
        )
      );

    if (!existing) {
      throw new Error("Failed to insert or retrieve automation run");
    }

    return { run: mapDate(existing) as AutomationRunItem, created: false };
  },

  async updateStatus(
    id: string,
    status: AutomationRunStatus,
    error?: { code?: string; message?: string }
  ): Promise<AutomationRunItem | null> {
    const updateData: Record<string, unknown> = {
      status,
    };
    if (status === "completed" || status === "failed" || status === "skipped") {
      updateData.completedAt = new Date();
    }
    if (error?.code) updateData.errorCode = error.code;
    if (error?.message) updateData.errorMessage = error.message;

    const [row] = await db
      .update(schema.automationRuns)
      .set(updateData)
      .where(eq(schema.automationRuns.id, id))
      .returning();

    return row ? (mapDate(row) as AutomationRunItem) : null;
  },

  async list(orgId: string, filters?: { ruleId?: string; status?: AutomationRunStatus; limit?: number }): Promise<AutomationRunItem[]> {
    const conditions = [eq(schema.automationRuns.organizationId, orgId)];
    if (filters?.ruleId) conditions.push(eq(schema.automationRuns.automationRuleId, filters.ruleId));
    if (filters?.status) conditions.push(eq(schema.automationRuns.status, filters.status));
    const limit = filters?.limit ?? 50;

    const rows = await db
      .select()
      .from(schema.automationRuns)
      .where(and(...conditions))
      .orderBy(desc(schema.automationRuns.startedAt))
      .limit(limit);

    return rows.map(mapDate) as AutomationRunItem[];
  },
};

export const notificationsRepository = {
  async createIfNew(data: {
    organizationId: string;
    branchId?: string | null;
    contactId?: string | null;
    appointmentId?: string | null;
    conversationId?: string | null;
    channel?: NotificationChannel;
    notificationType: NotificationType;
    recipient: string;
    content: string;
    scheduledFor?: Date;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
  }): Promise<{ notification: NotificationItem; created: boolean }> {
    const id = makeId("notif");
    const channel = data.channel ?? "whatsapp";
    const scheduledFor = data.scheduledFor ?? new Date();

    const [inserted] = await db
      .insert(schema.notifications)
      .values({
        id,
        organizationId: data.organizationId,
        branchId: data.branchId ?? null,
        contactId: data.contactId ?? null,
        appointmentId: data.appointmentId ?? null,
        conversationId: data.conversationId ?? null,
        channel,
        notificationType: data.notificationType,
        recipient: data.recipient,
        content: data.content,
        status: "scheduled",
        scheduledFor,
        idempotencyKey: data.idempotencyKey,
        metadata: data.metadata ?? null,
      })
      .onConflictDoNothing({
        target: [schema.notifications.organizationId, schema.notifications.idempotencyKey],
      })
      .returning();

    if (inserted) {
      return { notification: mapNotificationRow(inserted), created: true };
    }

    const [existing] = await db
      .select()
      .from(schema.notifications)
      .where(
        and(
          eq(schema.notifications.organizationId, data.organizationId),
          eq(schema.notifications.idempotencyKey, data.idempotencyKey)
        )
      );

    if (!existing) {
      throw new Error("Failed to insert or retrieve notification");
    }

    return { notification: mapNotificationRow(existing), created: false };
  },

  async get(orgId: string, id: string): Promise<NotificationItem | null> {
    const [row] = await db
      .select()
      .from(schema.notifications)
      .where(and(eq(schema.notifications.organizationId, orgId), eq(schema.notifications.id, id)));
    return row ? mapNotificationRow(row) : null;
  },

  async list(
    orgId: string,
    filters?: {
      branchId?: string;
      contactId?: string;
      appointmentId?: string;
      status?: NotificationStatus;
      notificationType?: NotificationType;
      limit?: number;
      offset?: number;
    }
  ): Promise<NotificationItem[]> {
    const conditions = [eq(schema.notifications.organizationId, orgId)];
    if (filters?.branchId) conditions.push(eq(schema.notifications.branchId, filters.branchId));
    if (filters?.contactId) conditions.push(eq(schema.notifications.contactId, filters.contactId));
    if (filters?.appointmentId) conditions.push(eq(schema.notifications.appointmentId, filters.appointmentId));
    if (filters?.status) conditions.push(eq(schema.notifications.status, filters.status));
    if (filters?.notificationType) conditions.push(eq(schema.notifications.notificationType, filters.notificationType));

    const limit = filters?.limit ?? 50;
    const offset = filters?.offset ?? 0;

    const rows = await db
      .select()
      .from(schema.notifications)
      .where(and(...conditions))
      .orderBy(desc(schema.notifications.createdAt))
      .limit(limit)
      .offset(offset);

    return rows.map(mapNotificationRow);
  },

  async claimDueNotifications(limit: number = 50, orgId?: string): Promise<NotificationItem[]> {
    const orgClause = orgId ? sql`AND organization_id = ${orgId}` : sql``;
    const res = await db.execute(sql`
      UPDATE notifications
      SET status = 'processing', attempts = attempts + 1, updated_at = NOW()
      WHERE id IN (
        SELECT id FROM notifications
        WHERE status = 'scheduled'
          AND scheduled_for <= NOW()
          ${orgClause}
        ORDER BY scheduled_for ASC
        LIMIT ${limit}
        FOR UPDATE SKIP LOCKED
      )
      RETURNING *;
    `);

    const rows = (res.rows || []) as Record<string, unknown>[];
    return rows.map(mapNotificationRow);
  },

  async updateStatus(
    id: string,
    status: NotificationStatus,
    details?: {
      providerMessageId?: string;
      errorCode?: string;
      errorMessage?: string;
      sentAt?: Date;
      failedAt?: Date;
      scheduledFor?: Date;
    }
  ): Promise<NotificationItem | null> {
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };
    if (details?.providerMessageId !== undefined) updateData.providerMessageId = details.providerMessageId;
    if (details?.errorCode !== undefined) updateData.errorCode = details.errorCode;
    if (details?.errorMessage !== undefined) updateData.errorMessage = details.errorMessage;
    if (details?.sentAt !== undefined) updateData.sentAt = details.sentAt;
    if (details?.failedAt !== undefined) updateData.failedAt = details.failedAt;
    if (details?.scheduledFor !== undefined) updateData.scheduledFor = details.scheduledFor;

    const [row] = await db
      .update(schema.notifications)
      .set(updateData)
      .where(eq(schema.notifications.id, id))
      .returning();

    return row ? mapNotificationRow(row) : null;
  },
};

export const notificationPreferencesRepository = {
  async isEnabled(
    orgId: string,
    contactId: string,
    channel: NotificationChannel,
    notificationType: NotificationType | string
  ): Promise<boolean> {
    const [row] = await db
      .select()
      .from(schema.notificationPreferences)
      .where(
        and(
          eq(schema.notificationPreferences.organizationId, orgId),
          eq(schema.notificationPreferences.contactId, contactId),
          eq(schema.notificationPreferences.channel, channel),
          eq(schema.notificationPreferences.notificationType, notificationType)
        )
      );
    return row ? row.enabled : true;
  },

  async setPreference(
    orgId: string,
    contactId: string,
    channel: NotificationChannel,
    notificationType: NotificationType | string,
    enabled: boolean,
    branchId?: string | null
  ): Promise<NotificationPreferenceItem> {
    const [existing] = await db
      .select()
      .from(schema.notificationPreferences)
      .where(
        and(
          eq(schema.notificationPreferences.organizationId, orgId),
          eq(schema.notificationPreferences.contactId, contactId),
          eq(schema.notificationPreferences.channel, channel),
          eq(schema.notificationPreferences.notificationType, notificationType)
        )
      );

    if (existing) {
      const [updated] = await db
        .update(schema.notificationPreferences)
        .set({ enabled, updatedAt: new Date() })
        .where(and(eq(schema.notificationPreferences.organizationId, orgId), eq(schema.notificationPreferences.id, existing.id)))
        .returning();
      return mapDate(updated) as NotificationPreferenceItem;
    } else {
      const id = makeId("notifpref");
      const [inserted] = await db
        .insert(schema.notificationPreferences)
        .values({
          id,
          organizationId: orgId,
          branchId: branchId ?? null,
          contactId,
          channel,
          notificationType,
          enabled,
        })
        .returning();
      return mapDate(inserted) as NotificationPreferenceItem;
    }
  },

  async list(orgId: string, contactId: string): Promise<NotificationPreferenceItem[]> {
    const rows = await db
      .select()
      .from(schema.notificationPreferences)
      .where(
        and(
          eq(schema.notificationPreferences.organizationId, orgId),
          eq(schema.notificationPreferences.contactId, contactId)
        )
      );
    return rows.map(mapDate) as NotificationPreferenceItem[];
  },
};

export const internalNotificationsRepository = {
  async create(data: {
    organizationId: string;
    branchId?: string | null;
    userId?: string | null;
    title: string;
    message: string;
    type?: string;
    entityType?: string | null;
    entityId?: string | null;
  }): Promise<InternalNotificationItem> {
    const id = makeId("intnotif");
    const [row] = await db
      .insert(schema.internalNotifications)
      .values({
        id,
        organizationId: data.organizationId,
        branchId: data.branchId ?? null,
        userId: data.userId ?? null,
        title: data.title,
        message: data.message,
        type: data.type ?? "info",
        entityType: data.entityType ?? null,
        entityId: data.entityId ?? null,
        isRead: false,
      })
      .returning();
    return mapDate(row) as InternalNotificationItem;
  },

  async list(
    orgId: string,
    filters?: { userId?: string; isRead?: boolean; branchId?: string; limit?: number }
  ): Promise<InternalNotificationItem[]> {
    const conditions = [eq(schema.internalNotifications.organizationId, orgId)];
    if (filters?.userId) {
      conditions.push(or(eq(schema.internalNotifications.userId, filters.userId), sql`${schema.internalNotifications.userId} IS NULL`)!);
    }
    if (filters?.isRead !== undefined) {
      conditions.push(eq(schema.internalNotifications.isRead, filters.isRead));
    }
    if (filters?.branchId) {
      conditions.push(or(eq(schema.internalNotifications.branchId, filters.branchId), sql`${schema.internalNotifications.branchId} IS NULL`)!);
    }
    const limit = filters?.limit ?? 50;
    const rows = await db
      .select()
      .from(schema.internalNotifications)
      .where(and(...conditions))
      .orderBy(desc(schema.internalNotifications.createdAt))
      .limit(limit);
    return rows.map(mapDate) as InternalNotificationItem[];
  },

  async getUnreadCount(orgId: string, userId?: string, branchId?: string): Promise<number> {
    const conditions = [
      eq(schema.internalNotifications.organizationId, orgId),
      eq(schema.internalNotifications.isRead, false),
    ];
    if (userId) {
      conditions.push(or(eq(schema.internalNotifications.userId, userId), sql`${schema.internalNotifications.userId} IS NULL`)!);
    }
    if (branchId) {
      conditions.push(or(eq(schema.internalNotifications.branchId, branchId), sql`${schema.internalNotifications.branchId} IS NULL`)!);
    }
    const [res] = await db
      .select({ val: count() })
      .from(schema.internalNotifications)
      .where(and(...conditions));
    return Number(res?.val ?? 0);
  },

  async markAsRead(orgId: string, id: string, userId?: string): Promise<InternalNotificationItem | null> {
    const conditions = [
      eq(schema.internalNotifications.organizationId, orgId),
      eq(schema.internalNotifications.id, id),
    ];
    if (userId) {
      conditions.push(or(eq(schema.internalNotifications.userId, userId), sql`${schema.internalNotifications.userId} IS NULL`)!);
    }
    const [row] = await db
      .update(schema.internalNotifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(...conditions))
      .returning();
    return row ? (mapDate(row) as InternalNotificationItem) : null;
  },

  async markAllAsRead(orgId: string, userId?: string, branchId?: string): Promise<number> {
    const conditions = [
      eq(schema.internalNotifications.organizationId, orgId),
      eq(schema.internalNotifications.isRead, false),
    ];
    if (userId) {
      conditions.push(or(eq(schema.internalNotifications.userId, userId), sql`${schema.internalNotifications.userId} IS NULL`)!);
    }
    if (branchId) {
      conditions.push(or(eq(schema.internalNotifications.branchId, branchId), sql`${schema.internalNotifications.branchId} IS NULL`)!);
    }
    const updated = await db
      .update(schema.internalNotifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(...conditions))
      .returning();
    return updated.length;
  },
};
