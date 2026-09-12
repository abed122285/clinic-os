import { NotificationProvider, NotificationDispatchParams, NotificationDispatchResult } from "./provider";
import { instancesRepository, conversationsRepository, contactsRepository } from "@/server/data/repository";
import { sendWhatsAppMessage } from "@/server/whatsapp/send-service";
import { logger } from "@/server/lib/logger";

export class WhatsAppNotificationProvider implements NotificationProvider {
  async send(params: NotificationDispatchParams): Promise<NotificationDispatchResult> {
    try {
      const { organizationId, branchId, recipient, content } = params;

      // 1. Resolve WhatsApp instance for the organization (prioritize branch if specified)
      let instance = null;
      if (branchId) {
        const branchInstances = await instancesRepository.list(organizationId, { branchId });
        instance = branchInstances.find((i) => i.status === "connected") || branchInstances[0] || null;
      }

      if (!instance) {
        const allInstances = await instancesRepository.list(organizationId);
        instance = allInstances.find((i) => i.status === "connected") || allInstances[0] || null;
      }

      if (!instance) {
        return {
          ok: false,
          error: "No WhatsApp instance configured for this organization",
        };
      }

      // 2. Resolve Conversation
      let conversationId = params.conversationId;
      if (!conversationId) {
        let contactId = params.contactId;
        if (!contactId) {
          const contact = await contactsRepository.getOrCreate(organizationId, {
            phone: recipient,
            displayName: recipient,
          });
          contactId = contact.id;
        }

        const conv = await conversationsRepository.getOrCreateOpen(organizationId, {
          contactId,
          whatsappInstanceId: instance.id,
          branchId: branchId ?? instance.branchId ?? null,
        });
        conversationId = conv.id;
      }

      // 3. Dispatch through centralized sendWhatsAppMessage
      const sendResult = await sendWhatsAppMessage({
        organizationId,
        conversationId,
        recipientPhone: recipient,
        text: content,
        senderType: "ai",
        instanceName: instance.instanceName,
        whatsappInstanceId: instance.id,
        metadata: {
          ...params.metadata,
          source: "notifications-engine",
          appointmentId: params.appointmentId,
          branchId: params.branchId,
        },
      });

      if (!sendResult.ok) {
        return {
          ok: false,
          error: sendResult.error || "WhatsApp sending failed",
        };
      }

      return {
        ok: true,
        providerMessageId: sendResult.providerMessageId ?? sendResult.message.id,
      };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      logger.error("WhatsAppNotificationProvider error", { error: errorMsg, params });
      return {
        ok: false,
        error: errorMsg || "Internal error in WhatsApp provider",
      };
    }
  }
}

export const whatsappNotificationProvider = new WhatsAppNotificationProvider();
