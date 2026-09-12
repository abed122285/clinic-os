import {
  notificationsRepository,
  notificationPreferencesRepository,
  branchBookingRulesRepository,
} from "@/server/data/repository";
import { notificationDispatcher } from "./dispatcher";
import { isWithinQuietHours, getNextAllowedSendTime } from "./quiet-hours";
import { checkLimit } from "@/server/billing/entitlements";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { logger } from "@/server/lib/logger";

export interface ProcessScheduledNotificationsOptions {
  organizationId?: string;
  limit?: number;
  now?: Date;
  ignoreQuietHours?: boolean;
}

export interface ProcessScheduledNotificationsResult {
  processed: number;
  sent: number;
  failed: number;
  rescheduled: number;
  skipped: number;
}

const MAX_NOTIFICATION_RETRIES = 3;

export async function processScheduledNotifications(
  options?: ProcessScheduledNotificationsOptions
): Promise<ProcessScheduledNotificationsResult> {
  const limit = options?.limit ?? 50;
  const orgId = options?.organizationId;

  // 1. Claim due notifications atomically via FOR UPDATE SKIP LOCKED
  const claimed = await notificationsRepository.claimDueNotifications(limit, orgId);

  let sent = 0;
  let failed = 0;
  let rescheduled = 0;
  let skipped = 0;

  for (const notif of claimed) {
    try {
      // 2. Check Contact Notification Preferences First (opt-out is a terminal cancel)
      if (notif.contactId) {
        const isEnabled = await notificationPreferencesRepository.isEnabled(
          notif.organizationId,
          notif.contactId,
          notif.channel,
          notif.notificationType
        );

        if (!isEnabled) {
          await notificationsRepository.updateStatus(notif.id, "canceled", {
            errorMessage: "Skipped: Patient opted out of this notification type",
          });
          skipped++;
          logger.info("Notification canceled due to patient opt-out preference", {
            notificationId: notif.id,
            contactId: notif.contactId,
            type: notif.notificationType,
          });
          continue;
        }
      }

      // 3. Check Branch Timezone and Quiet Hours
      let timezone = "Asia/Riyadh";
      if (notif.branchId) {
        const rules = await branchBookingRulesRepository.get(notif.organizationId, notif.branchId);
        if (rules?.timezone) {
          timezone = rules.timezone;
        }
      }

      const now = options?.now ?? new Date();
      if (!options?.ignoreQuietHours && isWithinQuietHours(now, timezone)) {
        const nextAllowed = getNextAllowedSendTime(now, timezone);
        await notificationsRepository.updateStatus(notif.id, "scheduled", {
          scheduledFor: nextAllowed,
        });
        rescheduled++;
        logger.info("Notification rescheduled due to quiet hours", {
          notificationId: notif.id,
          nextAllowed: nextAllowed.toISOString(),
          timezone,
        });
        continue;
      }


      // 4. Check SaaS Plan Entitlements (Monthly Notification Limit)
      const entitlement = await checkLimit(notif.organizationId, "monthlyNotifications");
      if (!entitlement.allowed) {
        await notificationsRepository.updateStatus(notif.id, "failed", {
          failedAt: new Date(),
          errorCode: "LIMIT_EXCEEDED",
          errorMessage: entitlement.reason || "Monthly notification quota exceeded",
        });
        failed++;
        logger.warn("Notification failed due to plan limit exceeded", {
          notificationId: notif.id,
          organizationId: notif.organizationId,
        });
        continue;
      }

      // 5. Dispatch via centralized dispatcher
      const dispatchResult = await notificationDispatcher.dispatch(notif.channel, {
        organizationId: notif.organizationId,
        branchId: notif.branchId,
        contactId: notif.contactId,
        appointmentId: notif.appointmentId,
        conversationId: notif.conversationId,
        recipient: notif.recipient,
        content: notif.content,
        metadata: notif.metadata ?? undefined,
      });

      if (dispatchResult.ok) {
        // Success
        await notificationsRepository.updateStatus(notif.id, "sent", {
          sentAt: new Date(),
          providerMessageId: dispatchResult.providerMessageId ?? undefined,
        });
        sent++;

        await recordAuditEvent({
          organizationId: notif.organizationId,
          actorName: "Notification Scheduler",
          action: "notification.sent",
          entityType: "notification",
          entityId: notif.id,
          metadata: {
            channel: notif.channel,
            type: notif.notificationType,
            recipient: notif.recipient,
            providerMessageId: dispatchResult.providerMessageId,
          },
        });
      } else {
        // Failure: check retry attempts
        if (notif.attempts < MAX_NOTIFICATION_RETRIES) {
          // Exponential backoff: 2^attempts minutes
          const backoffMinutes = Math.pow(2, notif.attempts);
          const nextRetry = new Date(Date.now() + backoffMinutes * 60 * 1000);

          await notificationsRepository.updateStatus(notif.id, "scheduled", {
            scheduledFor: nextRetry,
            errorCode: "PROVIDER_ERROR",
            errorMessage: dispatchResult.error || "Provider delivery failed",
          });
          logger.warn("Notification delivery failed, scheduled retry", {
            notificationId: notif.id,
            attempts: notif.attempts,
            nextRetry: nextRetry.toISOString(),
            error: dispatchResult.error,
          });
        } else {
          // Terminal failure
          await notificationsRepository.updateStatus(notif.id, "failed", {
            failedAt: new Date(),
            errorCode: "MAX_RETRIES_EXCEEDED",
            errorMessage: dispatchResult.error || "Delivery failed after maximum retries",
          });
          failed++;

          await recordAuditEvent({
            organizationId: notif.organizationId,
            actorName: "Notification Scheduler",
            action: "notification.failed",
            entityType: "notification",
            entityId: notif.id,
            metadata: {
              channel: notif.channel,
              type: notif.notificationType,
              attempts: notif.attempts,
              error: dispatchResult.error,
            },
          });
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      logger.error("Unexpected error processing notification", {
        notificationId: notif.id,
        error: errorMsg,
      });

      if (notif.attempts < MAX_NOTIFICATION_RETRIES) {
        const nextRetry = new Date(Date.now() + 2 * 60 * 1000);
        await notificationsRepository.updateStatus(notif.id, "scheduled", {
          scheduledFor: nextRetry,
          errorCode: "PROCESSING_EXCEPTION",
          errorMessage: errorMsg,
        });
      } else {
        await notificationsRepository.updateStatus(notif.id, "failed", {
          failedAt: new Date(),
          errorCode: "PROCESSING_EXCEPTION",
          errorMessage: errorMsg,
        });
        failed++;
      }
    }
  }

  return {
    processed: claimed.length,
    sent,
    failed,
    rescheduled,
    skipped,
  };
}
