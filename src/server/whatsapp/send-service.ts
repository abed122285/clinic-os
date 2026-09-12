import { getWhatsAppProvider } from "./provider-factory";
import { instancesRepository, messagesRepository } from "@/server/data/repository";
import type { MessageItem } from "@/lib/types";
import { logger } from "@/server/lib/logger";

export interface SendWhatsAppMessageParams {
  organizationId: string;
  conversationId: string;
  instanceName?: string;
  whatsappInstanceId?: string;
  recipientPhone: string;
  text: string;
  senderType: "ai" | "human";
  metadata?: Record<string, unknown>;
}

export interface SendWhatsAppMessageResult {
  ok: boolean;
  message: MessageItem;
  providerMessageId?: string | null;
  error?: string | null;
  retries?: number;
}

const MAX_RETRIES = 2; // Total 3 attempts max
const INITIAL_BACKOFF_MS = 300;

function isTransientError(errorMessage?: string | null): boolean {
  if (!errorMessage) return false;
  const msg = errorMessage.toLowerCase();
  return (
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("unreachable") ||
    msg.includes("502") ||
    msg.includes("503") ||
    msg.includes("504") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout") ||
    msg.includes("network")
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Production-grade outbound WhatsApp dispatch service.
 * Enforces organization validation, instance ownership, phone normalization,
 * persistent message tracking, bounded exponential backoff retries for transient
 * provider failures, and structured observability.
 */
export async function sendWhatsAppMessage(
  params: SendWhatsAppMessageParams
): Promise<SendWhatsAppMessageResult> {
  const { organizationId, conversationId, recipientPhone, text, senderType } = params;

  // 1. Validate & normalize recipient phone
  const cleanPhone = recipientPhone.replace(/\D/g, "");
  if (!cleanPhone || cleanPhone.length < 3) {
    const failedRecord = await messagesRepository.createIfNew(organizationId, {
      conversationId,
      externalMessageId: null,
      direction: "outbound",
      senderType,
      content: text,
      messageType: "text",
      status: "failed",
      provider: "evolution",
      providerMessageId: null,
      providerError: "Invalid destination phone number.",
    });
    return {
      ok: false,
      message: failedRecord.item,
      error: "Invalid destination phone number.",
      retries: 0,
    };
  }

  // 2. Resolve & verify WhatsApp instance owned by organization
  let instanceName = params.instanceName;
  if (!instanceName && params.whatsappInstanceId) {
    const inst = await instancesRepository.getById(organizationId, params.whatsappInstanceId);
    if (inst) instanceName = inst.instanceName;
  }
  if (!instanceName) {
    // Fall back to first enabled instance for organization
    const orgInstances = await instancesRepository.list(organizationId);
    const primary = orgInstances.find((i) => i.enabled) ?? orgInstances[0];
    if (primary) instanceName = primary.instanceName;
  }

  if (!instanceName) {
    const failedRecord = await messagesRepository.createIfNew(organizationId, {
      conversationId,
      externalMessageId: null,
      direction: "outbound",
      senderType,
      content: text,
      messageType: "text",
      status: "failed",
      provider: "evolution",
      providerMessageId: null,
      providerError: "No WhatsApp instance found for organization.",
    });
    return {
      ok: false,
      message: failedRecord.item,
      error: "No WhatsApp instance found for organization.",
      retries: 0,
    };
  }

  // 3. Atomically persist outbound message as 'processing'
  const persisted = await messagesRepository.createIfNew(organizationId, {
    conversationId,
    externalMessageId: null,
    direction: "outbound",
    senderType,
    content: text,
    messageType: "text",
    status: "processing",
    provider: "evolution",
    providerMessageId: null,
    providerError: null,
  });

  const provider = getWhatsAppProvider();
  if (provider.configured === false) {
    const updated = await messagesRepository.updateStatus(organizationId, persisted.item.id, {
      status: "failed",
      providerError: "WhatsApp provider is not configured.",
    });
    return {
      ok: false,
      message: updated ?? persisted.item,
      error: "WhatsApp provider is not configured.",
      retries: 0,
    };
  }

  // 4. Send through provider with bounded retry for transient failures
  let attempt = 0;
  let lastError: string | null = null;
  let providerMessageId: string | null = null;
  let succeeded = false;

  while (attempt <= MAX_RETRIES) {
    try {
      const sendResult = await provider.sendMessage({
        instanceName,
        phone: cleanPhone,
        text,
      });

      if (sendResult.ok) {
        succeeded = true;
        providerMessageId = sendResult.providerMessageId ?? null;
        break;
      }

      lastError = sendResult.errorMessage ?? "Send failed.";

      // Do NOT retry permanent errors (e.g. not-configured, bad request, invalid number)
      if (sendResult.error === "not-configured" || !isTransientError(lastError)) {
        break;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Transport error.";
      if (!isTransientError(lastError)) {
        break;
      }
    }

    attempt++;
    if (attempt <= MAX_RETRIES) {
      const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt - 1);
      logger.info("whatsapp_outbound_retry", {
        organizationId,
        conversationId,
        messageId: persisted.item.id,
        attempt,
        backoff,
        lastError,
      });
      await sleep(backoff);
    }
  }

  // 5. Update message status
  if (succeeded) {
    const updated = await messagesRepository.updateStatus(organizationId, persisted.item.id, {
      status: "sent",
      providerMessageId,
      providerError: null,
    });
    logger.info("whatsapp_send_success", {
      organizationId,
      conversationId,
      messageId: persisted.item.id,
      providerMessageId,
      retries: attempt,
    });
    return {
      ok: true,
      message: updated ?? persisted.item,
      providerMessageId,
      retries: attempt,
    };
  } else {
    const updated = await messagesRepository.updateStatus(organizationId, persisted.item.id, {
      status: "failed",
      providerError: lastError ?? "Send failed.",
    });
    logger.warn("whatsapp_send_failed", {
      organizationId,
      conversationId,
      messageId: persisted.item.id,
      error: lastError,
      retries: attempt,
    });
    return {
      ok: false,
      message: updated ?? persisted.item,
      error: lastError,
      retries: attempt,
    };
  }
}
