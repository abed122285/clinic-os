export type Role = "owner" | "admin" | "staff" | "analyst";

export interface SessionPayload {
  sub: string;
  org: string;
  role: Role;
  name: string;
  email: string;
  exp: number;
  sid?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  organizationId: string;
}

export interface WorkspaceUser {
  name: string;
  email: string;
  role: Role;
  organizationName: string;
  plan: string;
}

export type ContentStatus = "active" | "draft" | "archived";

export const KNOWLEDGE_CATEGORIES = [
  "clinic-information",
  "services",
  "departments",
  "policies",
  "appointments",
  "payments",
  "insurance",
  "general",
] as const;

export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];

export const CONTENT_STATUSES: ContentStatus[] = ["active", "draft", "archived"];

export interface BaseRecord {
  id: string;
  organizationId: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeItem extends BaseRecord {
  category: KnowledgeCategory;
  title: string;
  content: string;
  departmentId?: string | null;
}

export interface DepartmentItem extends BaseRecord {
  name: string;
  description: string;
}

export type PriceType = "fixed" | "starting_from" | "consultation_only" | "custom";

export interface ServiceItem extends BaseRecord {
  name: string;
  description: string;
  departmentId: string;
  durationMinutes: number;
  price: number;
  currency: string;
  priceType?: PriceType;
  requiresConsultation?: boolean;
  depositAmount?: number;
  bookingEnabled: boolean;
  /** Non-Latin search aliases (e.g. Arabic names) used by retrieval and entity
   *  matching. Managed via seed data; not exposed as a form field. */
  aliases?: string[];
}

export interface FaqItem extends BaseRecord {
  question: string;
  answer: string;
  category?: string;
  departmentId?: string | null;
}

export interface WorkspaceCounts {
  activeServices: number;
  bookingEnabledServices: number;
  knowledgeItems: number;
  faqs: number;
  departments: number;
}

export type ConversationStatus = "open" | "pending_handoff" | "human_active" | "closed";

export interface ContactItem {
  id: string;
  organizationId: string;
  phone: string;
  displayName: string;
  whatsappJid: string;
  email?: string | null;
  source?: string;
  status?: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  lastSeenAt: string;
}

export interface TagItem {
  id: string;
  organizationId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface ContactTagItem {
  id: string;
  organizationId: string;
  contactId: string;
  tagId: string;
  createdAt: string;
}

export interface PatientNoteItem {
  id: string;
  organizationId: string;
  contactId: string;
  authorId: string | null;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CRMContactItem extends ContactItem {
  tags: TagItem[];
  totalAppointments: number;
  totalConversations: number;
  lastAppointmentDate: string | null;
  nextAppointmentDate: string | null;
  isReturning: boolean;
  lastInteraction: string;
}

export interface PatientTimelineEvent {
  id: string;
  type: string;
  date: string;
  title: string;
  description: string;
  metadata?: Record<string, unknown>;
}

export interface ConversationItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  contactId: string;
  whatsappInstanceId: string;
  status: ConversationStatus;
  aiEnabled: boolean;
  handoffRequired: boolean;
  handoffReason: string | null;
  handoffPriority: "low" | "normal" | "high" | "urgent" | null;
  pendingBooking?: {
    serviceId: string | null;
    serviceName: string | null;
    date: string | null;
    offeredSlots: string[];
    requestedAt: string;
  } | null;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export type MessageDirection = "inbound" | "outbound";
export type SenderType = "customer" | "ai" | "human" | "system";
export type MessageType = "text" | "image" | "audio" | "video" | "document" | "sticker" | "unknown";
export type MessageStatus = "received" | "processing" | "sent" | "delivered" | "read" | "failed";

export interface MessageItem {
  id: string;
  organizationId: string;
  conversationId: string;
  externalMessageId: string | null;
  direction: MessageDirection;
  senderType: SenderType;
  content: string;
  messageType: MessageType;
  status: MessageStatus;
  provider: "evolution" | "unconfigured";
  providerMessageId: string | null;
  providerError?: string | null;
  createdAt: string;
}

export type WhatsAppInstanceStatus =
  | "created"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error"
  | "logged_out"
  | "unknown";

export interface WhatsAppInstanceItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  provider: "evolution";
  instanceName: string;
  phoneNumber: string;
  status: WhatsAppInstanceStatus;
  enabled: boolean;
  aiEnabled: boolean;
  lastSyncAt?: string | null;
  lastConnectedAt?: string | null;
  lastDisconnectedAt?: string | null;
  connectionMetadata?: Record<string, unknown> | null;
  errorState?: string | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = "REQUESTED" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
export type AppointmentSource = "whatsapp" | "dashboard" | "phone" | "walk_in";

export interface AppointmentItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  contactId: string;
  conversationId: string | null;
  serviceId: string | null;
  serviceName: string | null;
  departmentId: string | null;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  providerId: string | null;
  notes: string | null;
  reference: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicWorkingHours {
  open: string;
  close: string;
  closed: boolean;
}

export type WeeklyWorkingHours = Record<string, ClinicWorkingHours>;

export interface BranchItem {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  country: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BranchMembershipItem {
  id: string;
  organizationId: string;
  branchId: string;
  userId: string;
  isPrimary: boolean;
  createdAt: string;
}

export interface BranchWorkingHoursItem {
  id: string;
  organizationId: string;
  branchId: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  openTime: string;
  closeTime: string;
  isClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BranchBookingRulesItem {
  id: string;
  organizationId: string;
  branchId: string;
  minNoticeHours: number;
  cancellationWindowHours: number;
  maxAdvanceDays: number;
  autoConfirm: boolean;
  slotIntervalMinutes: number;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicWorkingHoursItem {
  id: string;
  organizationId: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  openTime: string;
  closeTime: string;
  isClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicBookingRulesItem {
  id: string;
  organizationId: string;
  minNoticeHours: number;
  cancellationWindowHours: number;
  maxAdvanceDays: number;
  autoConfirm: boolean;
  requiresDeposit: boolean;
  depositPercentage: number;
  slotIntervalMinutes: number;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogItem {
  id: string;
  organizationId: string;
  actorUserId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "expired"
  | "suspended";

export interface PlanLimits {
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
}

export interface PlanFeatures {
  aiReceptionist: boolean;
  whatsapp: boolean;
  analytics: boolean;
  advancedAnalytics: boolean;
  auditLogs: boolean;
  customRoles: boolean;
  prioritySupport: boolean;
  automations: boolean;
}

export interface PlanItem {
  id: string;
  key: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  currency: string;
  active: boolean;
  limits: PlanLimits;
  features: PlanFeatures;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionItem {
  id: string;
  organizationId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  providerCustomerId: string | null;
  providerSubscriptionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceUsageDetail {
  used: number;
  limit: number;
  percentage: number;
}

export interface UsageMetrics {
  staffSeats: ResourceUsageDetail;
  whatsappInstances: ResourceUsageDetail;
  monthlyAiMessages: ResourceUsageDetail;
  contacts: ResourceUsageDetail;
  monthlyConversations: ResourceUsageDetail;
  services: ResourceUsageDetail;
  knowledgeItems: ResourceUsageDetail;
  branches: ResourceUsageDetail;
  automationRules: ResourceUsageDetail;
  monthlyNotifications: ResourceUsageDetail;
}

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
  currentUsage?: number;
  limit?: number;
  upgradeRequired?: boolean;
}

export type TriggerType =
  | "APPOINTMENT_CREATED"
  | "APPOINTMENT_BOOKED"
  | "APPOINTMENT_CONFIRMED"
  | "APPOINTMENT_UPDATED"
  | "APPOINTMENT_CANCELLED"
  | "APPOINTMENT_RESCHEDULED"
  | "APPOINTMENT_COMPLETED"
  | "APPOINTMENT_NO_SHOW"
  | "APPOINTMENT_TIME_REACHED"
  | "TIME_BEFORE_APPOINTMENT"
  | "TIME_AFTER_APPOINTMENT"
  | "LEAD_CREATED"
  | "NEW_LEAD_CAPTURED"
  | "HUMAN_HANDOFF"
  | "HUMAN_HANDOFF_REQUESTED"
  | "CONVERSATION_UNANSWERED";

export type NotificationChannel = "whatsapp" | "internal" | "sms" | "email";

export type NotificationType =
  | "APPOINTMENT_CONFIRMATION"
  | "APPOINTMENT_REMINDER_24H"
  | "APPOINTMENT_REMINDER_2H"
  | "APPOINTMENT_FOLLOW_UP"
  | "FOLLOW_UP_POST_APPOINTMENT"
  | "APPOINTMENT_CANCELLATION"
  | "APPOINTMENT_RESCHEDULED"
  | "NO_SHOW_FOLLOW_UP"
  | "LEAD_FOLLOW_UP"
  | "NEW_LEAD_WELCOME"
  | "HUMAN_HANDOFF_ALERT"
  | "UNREAD_MESSAGE_ESCALATION"
  | "INTERNAL_APPOINTMENT_ALERT"
  | "INTERNAL_NEW_LEAD_ALERT"
  | "INTERNAL_UNREAD_CONVERSATION_ALERT";

export type NotificationStatus = "scheduled" | "processing" | "sent" | "failed" | "canceled";

export type AutomationRunStatus = "pending" | "running" | "completed" | "failed" | "skipped";

export interface AutomationCondition {
  field: string;
  operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in" | "not_in";
  value: unknown;
}

export interface AutomationAction {
  type: "SEND_WHATSAPP" | "SCHEDULE_NOTIFICATION" | "CREATE_INTERNAL_NOTIFICATION" | "MARK_AUTOMATION_COMPLETED";
  templateId?: string;
  channel?: NotificationChannel;
  notificationType?: NotificationType;
  delayMinutes?: number;
  recipientRole?: string;
  customMessage?: string;
  metadata?: Record<string, unknown>;
}

export interface AutomationRuleItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  name: string;
  description?: string | null;
  triggerType: TriggerType;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  isActive: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AutomationRunItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  automationRuleId: string;
  triggerKey: string;
  status: AutomationRunStatus;
  startedAt: string;
  completedAt?: string | null;
  errorCode?: string | null;
  errorMessage?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  contactId?: string | null;
  appointmentId?: string | null;
  conversationId?: string | null;
  channel: NotificationChannel;
  notificationType: NotificationType;
  recipient: string;
  content: string;
  status: NotificationStatus;
  scheduledFor: string;
  sentAt?: string | null;
  failedAt?: string | null;
  attempts: number;
  providerMessageId?: string | null;
  idempotencyKey: string;
  errorCode?: string | null;
  errorMessage?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferenceItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  contactId?: string | null;
  channel: NotificationChannel;
  notificationType: NotificationType | string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InternalNotificationItem {
  id: string;
  organizationId: string;
  branchId?: string | null;
  userId?: string | null;
  title: string;
  message: string;
  type: string;
  entityType?: string | null;
  entityId?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

