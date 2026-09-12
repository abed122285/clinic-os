import {
  AutomationRuleItem,
  AutomationCondition,
  AutomationAction,
  NotificationType,
} from "@/lib/types";
import { DomainEvent } from "@/server/events/domain-events";
import {
  automationRunsRepository,
  notificationsRepository,
  notificationPreferencesRepository,
  internalNotificationsRepository,
  contactsRepository,
  appointmentsRepository,
  conversationsRepository,
} from "@/server/data/repository";
import { renderTemplate, getDefaultTemplate } from "@/server/notifications/templates";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { logger } from "@/server/lib/logger";

export function evaluateCondition(
  condition: AutomationCondition,
  payload: Record<string, unknown>
): boolean {
  const actual = getNestedValue(payload, condition.field);
  const expected = condition.value;

  switch (condition.operator) {
    case "equals":
      return actual === expected || String(actual) === String(expected);
    case "not_equals":
      return actual !== expected && String(actual) !== String(expected);
    case "contains":
      return String(actual || "")
        .toLowerCase()
        .includes(String(expected || "").toLowerCase());
    case "greater_than":
      return Number(actual) > Number(expected);
    case "less_than":
      return Number(actual) < Number(expected);
    case "in":
      if (Array.isArray(expected)) {
        return expected.map(String).includes(String(actual));
      }
      return false;
    case "not_in":
      if (Array.isArray(expected)) {
        return !expected.map(String).includes(String(actual));
      }
      return true;
    default:
      return true;
  }
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  if (!obj || typeof obj !== "object") return undefined;
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function generateTriggerKey(ruleId: string, event: DomainEvent): string {
  const p = (event.payload || {}) as Record<string, unknown>;
  if (p.appointmentId) {
    return `appointment:${String(p.appointmentId)}:${event.type}:${ruleId}`;
  }
  if (p.conversationId) {
    return `conv:${String(p.conversationId)}:${event.type}:${ruleId}`;
  }
  if (p.contactId) {
    return `contact:${String(p.contactId)}:${event.type}:${ruleId}`;
  }
  return `event:${event.type}:${ruleId}:${event.timestamp}`;
}

export function mapTriggerToNotificationType(trigger: string): NotificationType {
  switch (trigger) {
    case "APPOINTMENT_BOOKED":
      return "APPOINTMENT_CONFIRMATION";
    case "APPOINTMENT_CONFIRMED":
      return "APPOINTMENT_CONFIRMATION";
    case "APPOINTMENT_CANCELLED":
      return "APPOINTMENT_CANCELLATION";
    case "APPOINTMENT_RESCHEDULED":
      return "APPOINTMENT_RESCHEDULED";
    case "APPOINTMENT_COMPLETED":
      return "FOLLOW_UP_POST_APPOINTMENT";
    case "HUMAN_HANDOFF_REQUESTED":
      return "INTERNAL_UNREAD_CONVERSATION_ALERT";
    case "NEW_LEAD_CAPTURED":
      return "NEW_LEAD_WELCOME";
    default:
      return "APPOINTMENT_CONFIRMATION";
  }
}

export async function executeAutomationRule(
  rule: AutomationRuleItem,
  event: DomainEvent<Record<string, unknown>>
): Promise<void> {
  const triggerKey = generateTriggerKey(rule.id, event);

  // 1. Idempotency claim for this rule execution
  const { run, created } = await automationRunsRepository.createIfNew(
    rule.organizationId,
    rule.id,
    triggerKey,
    rule.branchId ?? event.branchId ?? null,
    { eventType: event.type, payload: event.payload }
  );

  if (!created && (run.status === "completed" || run.status === "running")) {
    // Already processed or processing
    return;
  }

  // Update status to running
  await automationRunsRepository.updateStatus(run.id, "running");

  try {
    const payload = event.payload || {};

    // 2. Evaluate rule conditions
    if (rule.conditions && rule.conditions.length > 0) {
      for (const cond of rule.conditions) {
        const passed = evaluateCondition(cond, payload);
        if (!passed) {
          await automationRunsRepository.updateStatus(run.id, "skipped");
          return;
        }
      }
    }

    // 3. Execute actions
    for (let index = 0; index < rule.actions.length; index++) {
      const action = rule.actions[index];
      await executeAction(rule, action, index, triggerKey, event);
    }

    // 4. Mark run as completed
    await automationRunsRepository.updateStatus(run.id, "completed");

    // 5. Audit log
    await recordAuditEvent({
      organizationId: rule.organizationId,
      actorUserId: rule.createdBy || null,
      actorName: "Automation Engine",
      action: "automation_rule.executed",
      entityType: "automation_rule",
      entityId: rule.id,
      metadata: {
        triggerType: event.type,
        triggerKey,
        actionsCount: rule.actions.length,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error executing automation rule";
    logger.error("Error running automation rule", {
      ruleId: rule.id,
      error: errorMsg,
    });
    await automationRunsRepository.updateStatus(run.id, "failed", {
      code: "EXECUTION_ERROR",
      message: errorMsg,
    });
    throw err;
  }
}

async function executeAction(
  rule: AutomationRuleItem,
  action: AutomationAction,
  actionIndex: number,
  triggerKey: string,
  event: DomainEvent<Record<string, unknown>>
): Promise<void> {
  const p = (event.payload || {}) as Record<string, unknown>;

  if (action.type === "SEND_WHATSAPP" || action.type === "SCHEDULE_NOTIFICATION") {
    const channel = action.channel || "whatsapp";
    const notificationType =
      action.notificationType || mapTriggerToNotificationType(event.type);

    // Enforce contact preferences
    const contactIdStr = typeof p.contactId === "string" ? p.contactId : null;
    if (contactIdStr) {
      const isEnabled = await notificationPreferencesRepository.isEnabled(
        rule.organizationId,
        contactIdStr,
        channel,
        notificationType
      );
      if (!isEnabled) {
        logger.info("Notification skipped due to patient opt-out preference", {
          contactId: contactIdStr,
          channel,
          notificationType,
        });
        return;
      }
    }

    const recipient = String(p.patientPhone || p.phone || p.recipient || "");
    if (!recipient) {
      logger.warn("Notification skipped because recipient phone is missing", {
        ruleId: rule.id,
        actionIndex,
      });
      return;
    }

    // Determine content
    let content = "";
    if (action.customMessage) {
      content = renderTemplate(action.customMessage, p);
    } else {
      const templateStr = getDefaultTemplate(notificationType, "ar");
      content = renderTemplate(templateStr, p);
    }

    const delayMs = (action.delayMinutes ?? 0) * 60 * 1000;
    const scheduledFor = new Date(Date.now() + delayMs);
    const idempotencyKey = `rule:${rule.id}:${triggerKey}:action:${actionIndex}`;

    let validContactId: string | null = null;
    if (contactIdStr) {
      const c = await contactsRepository.get(rule.organizationId, contactIdStr);
      if (c) validContactId = c.id;
    }
    let validAppointmentId: string | null = null;
    const apptIdStr = typeof p.appointmentId === "string" ? p.appointmentId : null;
    if (apptIdStr) {
      const a = await appointmentsRepository.get(rule.organizationId, apptIdStr);
      if (a) validAppointmentId = a.id;
    }
    let validConversationId: string | null = null;
    const convIdStr = typeof p.conversationId === "string" ? p.conversationId : null;
    if (convIdStr) {
      const conv = await conversationsRepository.get(rule.organizationId, convIdStr);
      if (conv) validConversationId = conv.id;
    }

    const branchId = rule.branchId ?? event.branchId ?? (typeof p.branchId === "string" ? p.branchId : null);

    await notificationsRepository.createIfNew({
      organizationId: rule.organizationId,
      branchId,
      contactId: validContactId,
      appointmentId: validAppointmentId,
      conversationId: validConversationId,
      channel,
      notificationType,
      recipient,
      content,
      scheduledFor,
      idempotencyKey,
      metadata: {
        ruleId: rule.id,
        triggerKey,
        actionIndex,
      },
    });
  } else if (action.type === "CREATE_INTERNAL_NOTIFICATION") {
    const title = renderTemplate(
      action.customMessage ? "تنبيه النظام" : `تنبيه: ${event.type}`,
      p
    );
    const message = renderTemplate(
      action.customMessage || getDefaultTemplate("INTERNAL_APPOINTMENT_ALERT", "ar"),
      p
    );

    const branchId = rule.branchId ?? event.branchId ?? (typeof p.branchId === "string" ? p.branchId : null);

    await internalNotificationsRepository.create({
      organizationId: rule.organizationId,
      branchId,
      userId: (action.metadata?.userId as string) || null,
      title,
      message,
      type: "alert",
      entityType: p.appointmentId
        ? "appointment"
        : p.conversationId
        ? "conversation"
        : "contact",
      entityId: String(p.appointmentId || p.conversationId || p.contactId || ""),
    });
  }
}
