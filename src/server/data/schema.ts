import { pgTable, text, timestamp, boolean, integer, json, uniqueIndex, index, bigint } from "drizzle-orm/pg-core";

// Enums (handled as text with checks in app layer or enums in pg, using text for simplicity and compatibility)
export const contentStatusEnum = ["active", "draft", "archived"] as const;
export const roleEnum = ["owner", "admin", "staff", "analyst"] as const;

export const organizations = pgTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  plan: text("plan").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(), // roleEnum
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const branches = pgTable("branches", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code").notNull(),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  city: text("city"),
  country: text("country").notNull().default("SA"),
  timezone: text("timezone").notNull().default("Asia/Riyadh"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("branches_org_id_idx").on(table.organizationId, table.id),
  uniqueIndex("branches_org_code_idx").on(table.organizationId, table.code),
  index("branches_org_active_idx").on(table.organizationId, table.isActive),
]);

export const branchMemberships = pgTable("branch_memberships", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").notNull().references(() => branches.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("branch_memberships_org_id_idx").on(table.organizationId, table.id),
  index("branch_memberships_user_idx").on(table.organizationId, table.userId),
  index("branch_memberships_branch_idx").on(table.organizationId, table.branchId),
  uniqueIndex("branch_memberships_user_branch_idx").on(table.userId, table.branchId),
]);

export const departments = pgTable("departments", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull(), // contentStatusEnum
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("departments_org_id_idx").on(table.organizationId, table.id)
]);

export const services = pgTable("services", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  departmentId: text("department_id").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull(),
  priceType: text("price_type").notNull().default("fixed"),
  requiresConsultation: boolean("requires_consultation").notNull().default(false),
  depositAmount: integer("deposit_amount").notNull().default(0),
  bookingEnabled: boolean("booking_enabled").notNull(),
  status: text("status").notNull(),
  aliases: json("aliases").$type<string[]>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("services_org_id_idx").on(table.organizationId, table.id)
]);

export const faqs = pgTable("faqs", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category").notNull().default("general"),
  departmentId: text("department_id"),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("faqs_org_id_idx").on(table.organizationId, table.id)
]);

export const knowledge = pgTable("knowledge", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  departmentId: text("department_id"),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("knowledge_org_id_idx").on(table.organizationId, table.id)
]);

export const contacts = pgTable("contacts", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  phone: text("phone").notNull(),
  displayName: text("display_name").notNull(),
  whatsappJid: text("whatsapp_jid").notNull(),
  email: text("email"),
  source: text("source").notNull().default("whatsapp"),
  status: text("status").notNull().default("lead"),
  notes: text("notes"),
  lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("contacts_org_id_idx").on(table.organizationId, table.id),
  index("contacts_org_phone_idx").on(table.organizationId, table.phone),
  index("contacts_org_created_at_idx").on(table.organizationId, table.createdAt)
]);

export const whatsappInstances = pgTable("whatsapp_instances", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "set null" }),
  provider: text("provider").notNull(),
  instanceName: text("instance_name").notNull().unique(),
  phoneNumber: text("phone_number").notNull(),
  status: text("status").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  aiEnabled: boolean("ai_enabled").notNull().default(true),
  lastSyncAt: timestamp("last_sync_at"),
  lastConnectedAt: timestamp("last_connected_at"),
  lastDisconnectedAt: timestamp("last_disconnected_at"),
  connectionMetadata: json("connection_metadata").$type<Record<string, unknown> | null>(),
  errorState: text("error_state"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("whatsapp_instances_org_id_idx").on(table.organizationId, table.id),
  index("whatsapp_instances_name_idx").on(table.instanceName),
  index("whatsapp_instances_branch_idx").on(table.organizationId, table.branchId),
]);

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "set null" }),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  whatsappInstanceId: text("whatsapp_instance_id").notNull().references(() => whatsappInstances.id, { onDelete: "cascade" }),
  status: text("status").notNull(),
  aiEnabled: boolean("ai_enabled").notNull().default(true),
  handoffRequired: boolean("handoff_required").notNull().default(false),
  handoffReason: text("handoff_reason"),
  handoffPriority: text("handoff_priority"),
  pendingBooking: json("pending_booking").$type<{
    serviceId: string | null;
    serviceName: string | null;
    date: string | null;
    offeredSlots: string[];
    requestedAt: string;
  } | null>(),
  lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("conversations_org_id_idx").on(table.organizationId, table.id),
  index("conversations_branch_idx").on(table.organizationId, table.branchId),
  index("conversations_org_created_at_idx").on(table.organizationId, table.createdAt)
]);

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  conversationId: text("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  externalMessageId: text("external_message_id"),
  direction: text("direction").notNull(),
  senderType: text("sender_type").notNull(),
  content: text("content").notNull(),
  messageType: text("message_type").notNull(),
  status: text("status").notNull(),
  provider: text("provider").notNull(),
  providerMessageId: text("provider_message_id"),
  providerError: text("provider_error"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("messages_org_id_idx").on(table.organizationId, table.id),
  index("messages_ext_id_idx").on(table.organizationId, table.externalMessageId),
  index("messages_org_created_at_idx").on(table.organizationId, table.createdAt)
]);

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "set null" }),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  conversationId: text("conversation_id"),
  serviceId: text("service_id"),
  serviceName: text("service_name"),
  departmentId: text("department_id"),
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  status: text("status").notNull(),
  source: text("source").notNull(),
  providerId: text("provider_id"),
  notes: text("notes"),
  reference: text("reference").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("appointments_org_id_idx").on(table.organizationId, table.id),
  index("appointments_branch_idx").on(table.organizationId, table.branchId),
  index("appointments_date_idx").on(table.organizationId, table.date),
  index("appointments_org_created_at_idx").on(table.organizationId, table.createdAt)
]);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: bigint("reset_at", { mode: 'number' }).notNull(),
});

export const authLockouts = pgTable("auth_lockouts", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  lockedUntil: bigint("locked_until", { mode: 'number' }).notNull(),
});

export const tags = pgTable("tags", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#3b82f6"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("tags_org_id_idx").on(table.organizationId, table.id),
  uniqueIndex("tags_org_name_idx").on(table.organizationId, table.name),
]);

export const contactTags = pgTable("contact_tags", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  tagId: text("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("contact_tags_org_id_idx").on(table.organizationId, table.id),
  index("contact_tags_contact_idx").on(table.organizationId, table.contactId),
  uniqueIndex("contact_tags_contact_tag_idx").on(table.contactId, table.tagId),
]);

export const patientNotes = pgTable("patient_notes", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull().default("Staff"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("patient_notes_org_id_idx").on(table.organizationId, table.id),
  index("patient_notes_contact_idx").on(table.organizationId, table.contactId),
]);

export const clinicWorkingHours = pgTable("clinic_working_hours", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  openTime: text("open_time").notNull(), // e.g. "09:00"
  closeTime: text("close_time").notNull(), // e.g. "21:00"
  isClosed: boolean("is_closed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("clinic_working_hours_org_id_idx").on(table.organizationId, table.id),
  uniqueIndex("clinic_working_hours_org_day_idx").on(table.organizationId, table.dayOfWeek),
]);

export const clinicBookingRules = pgTable("clinic_booking_rules", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  minNoticeHours: integer("min_notice_hours").notNull().default(2),
  cancellationWindowHours: integer("cancellation_window_hours").notNull().default(24),
  maxAdvanceDays: integer("max_advance_days").notNull().default(30),
  autoConfirm: boolean("auto_confirm").notNull().default(true),
  requiresDeposit: boolean("requires_deposit").notNull().default(false),
  depositPercentage: integer("deposit_percentage").notNull().default(0),
  slotIntervalMinutes: integer("slot_interval_minutes").notNull().default(30),
  timezone: text("timezone").notNull().default("Asia/Riyadh"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("clinic_booking_rules_org_id_idx").on(table.organizationId, table.id),
  uniqueIndex("clinic_booking_rules_org_idx").on(table.organizationId),
]);

export const branchWorkingHours = pgTable("branch_working_hours", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").notNull().references(() => branches.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  openTime: text("open_time").notNull(),
  closeTime: text("close_time").notNull(),
  isClosed: boolean("is_closed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("branch_working_hours_org_idx").on(table.organizationId, table.id),
  uniqueIndex("branch_working_hours_branch_day_idx").on(table.branchId, table.dayOfWeek),
]);

export const branchBookingRules = pgTable("branch_booking_rules", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").notNull().references(() => branches.id, { onDelete: "cascade" }),
  minNoticeHours: integer("min_notice_hours").notNull().default(2),
  cancellationWindowHours: integer("cancellation_window_hours").notNull().default(24),
  maxAdvanceDays: integer("max_advance_days").notNull().default(30),
  autoConfirm: boolean("auto_confirm").notNull().default(true),
  slotIntervalMinutes: integer("slot_interval_minutes").notNull().default(30),
  timezone: text("timezone").notNull().default("Asia/Riyadh"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("branch_booking_rules_org_idx").on(table.organizationId, table.id),
  uniqueIndex("branch_booking_rules_branch_idx").on(table.branchId),
]);

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  actorUserId: text("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  actorName: text("actor_name"),
  actorEmail: text("actor_email"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  metadata: json("metadata").$type<Record<string, unknown> | null>(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("audit_logs_org_created_idx").on(table.organizationId, table.createdAt),
  index("audit_logs_org_action_idx").on(table.organizationId, table.action),
  index("audit_logs_org_entity_idx").on(table.organizationId, table.entityType),
  index("audit_logs_org_actor_idx").on(table.organizationId, table.actorUserId),
]);

export const subscriptionStatusEnum = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "expired",
  "suspended",
] as const;

export const plans = pgTable("plans", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  monthlyPrice: integer("monthly_price").notNull(),
  annualPrice: integer("annual_price").notNull(),
  currency: text("currency").notNull().default("SAR"),
  active: boolean("active").notNull().default(true),
  limits: json("limits").$type<{
    staffSeats: number;
    whatsappInstances: number;
    monthlyAiMessages: number;
    contacts: number;
    monthlyConversations: number;
    services: number;
    knowledgeItems: number;
    branches: number;
    automationRules: number;
    monthlyNotifications: number;
  }>().notNull(),
  features: json("features").$type<{
    aiReceptionist: boolean;
    whatsapp: boolean;
    analytics: boolean;
    advancedAnalytics: boolean;
    auditLogs: boolean;
    customRoles: boolean;
    prioritySupport: boolean;
    automations: boolean;
  }>().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("plans_key_idx").on(table.key),
]);

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  planId: text("plan_id").notNull().references(() => plans.id),
  status: text("status").notNull().default("active"),
  currentPeriodStart: timestamp("current_period_start").notNull().defaultNow(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  trialStart: timestamp("trial_start"),
  trialEnd: timestamp("trial_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("subscriptions_org_idx").on(table.organizationId),
  index("subscriptions_plan_idx").on(table.planId),
  index("subscriptions_status_idx").on(table.status),
]);

export const automationRules = pgTable("automation_rules", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  triggerType: text("trigger_type").notNull(),
  conditions: json("conditions").$type<Array<{ field: string; operator: string; value: unknown }>>().notNull().default([]),
  actions: json("actions").$type<Array<{ type: string; templateId?: string; channel?: string; delayMinutes?: number; recipientRole?: string; customMessage?: string }>>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("automation_rules_org_idx").on(table.organizationId),
  index("automation_rules_branch_idx").on(table.branchId),
  index("automation_rules_org_active_idx").on(table.organizationId, table.isActive),
  index("automation_rules_org_trigger_idx").on(table.organizationId, table.triggerType),
]);

export const automationRuns = pgTable("automation_runs", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "cascade" }),
  automationRuleId: text("automation_rule_id").notNull().references(() => automationRules.id, { onDelete: "cascade" }),
  triggerKey: text("trigger_key").notNull(),
  status: text("status").notNull().default("pending"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  errorCode: text("error_code"),
  errorMessage: text("error_message"),
  metadata: json("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("automation_runs_org_rule_key_idx").on(table.organizationId, table.automationRuleId, table.triggerKey),
  index("automation_runs_org_status_idx").on(table.organizationId, table.status),
]);

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "cascade" }),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  appointmentId: text("appointment_id").references(() => appointments.id, { onDelete: "cascade" }),
  conversationId: text("conversation_id").references(() => conversations.id, { onDelete: "cascade" }),
  channel: text("channel").notNull().default("whatsapp"),
  notificationType: text("notification_type").notNull(),
  recipient: text("recipient").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("scheduled"),
  scheduledFor: timestamp("scheduled_for").notNull().defaultNow(),
  sentAt: timestamp("sent_at"),
  failedAt: timestamp("failed_at"),
  attempts: integer("attempts").notNull().default(0),
  providerMessageId: text("provider_message_id"),
  idempotencyKey: text("idempotency_key").notNull(),
  errorCode: text("error_code"),
  errorMessage: text("error_message"),
  metadata: json("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("notifications_org_idempotency_idx").on(table.organizationId, table.idempotencyKey),
  index("notifications_claim_idx").on(table.organizationId, table.status, table.scheduledFor),
  index("notifications_contact_idx").on(table.contactId),
  index("notifications_appointment_idx").on(table.appointmentId),
  index("notifications_branch_idx").on(table.branchId),
]);

export const notificationPreferences = pgTable("notification_preferences", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "cascade" }),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  channel: text("channel").notNull().default("whatsapp"),
  notificationType: text("notification_type").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("notif_pref_org_contact_idx").on(table.organizationId, table.contactId),
  index("notif_pref_lookup_idx").on(table.organizationId, table.contactId, table.channel, table.notificationType),
]);

export const internalNotifications = pgTable("internal_notifications", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  branchId: text("branch_id").references(() => branches.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  isRead: boolean("is_read").notNull().default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("internal_notif_org_read_idx").on(table.organizationId, table.isRead, table.createdAt),
  index("internal_notif_user_read_idx").on(table.organizationId, table.userId, table.isRead),
]);

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  sessionTokenHash: text("session_token_hash").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastActiveAt: timestamp("last_active_at").notNull().defaultNow(),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
}, (table) => [
  uniqueIndex("sessions_token_hash_idx").on(table.sessionTokenHash),
  index("sessions_user_id_idx").on(table.userId),
  index("sessions_org_id_idx").on(table.organizationId),
  index("sessions_expires_at_idx").on(table.expiresAt),
]);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("password_reset_token_hash_idx").on(table.tokenHash),
  index("password_reset_user_id_idx").on(table.userId),
  index("password_reset_expires_at_idx").on(table.expiresAt),
]);



