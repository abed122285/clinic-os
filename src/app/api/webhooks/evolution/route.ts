import { NextResponse } from "next/server";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { classifyEvolutionEvent, extractConnectionUpdate } from "@/server/whatsapp/normalize";
import { isInboundDuplicate, persistInboundIfNew } from "@/server/whatsapp/idempotency";
import {
  contactsRepository,
  conversationsRepository,
  instancesRepository,
  messagesRepository,
} from "@/server/data/repository";
import { processPatientMessage } from "@/server/ai/orchestrator";
import type { ConversationMessage } from "@/server/ai/types";
import { checkRateLimit, RATE_LIMITS, getClientIp } from "@/server/lib/rate-limit";
import { logger, generateRequestId } from "@/server/lib/logger";
import { sendWhatsAppMessage } from "@/server/whatsapp/send-service";
import { emitDomainEvent } from "@/server/events/domain-events";

const MAX_BODY_BYTES = 256 * 1024;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const requestId = generateRequestId();
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`webhook:${ip}`, RATE_LIMITS.webhook.limit, RATE_LIMITS.webhook.windowMs);
  if (!rate.allowed) {
    logger.warn("webhook_rate_limited", { requestId, ip });
    return json({ ok: false, error: "Too many requests." }, 429);
  }
  logger.info("webhook_received", { requestId, ip });
  const provider = getWhatsAppProvider();

  // 1-3. Authentication (only enforced when a webhook secret is configured).
  const authorized = await provider.verifyWebhook(request);
  if (!authorized) {
    logger.warn("webhook_rejected", { requestId, ip, reason: "unauthorized" });
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  // H-02: Refuse missing/chunked body before reading into memory.
  const contentLengthRaw = request.headers.get("content-length");
  const transferEncoding = request.headers.get("transfer-encoding") ?? "";
  if (!contentLengthRaw || transferEncoding.toLowerCase().includes("chunked")) {
    logger.warn("webhook_rejected", { requestId, reason: "missing_or_chunked_body", contentLengthRaw, transferEncoding });
    return json({ ok: false, error: "Bad Request." }, 400);
  }
  const contentLength = Number(contentLengthRaw);
  if (!Number.isFinite(contentLength) || contentLength <= 0) {
    logger.warn("webhook_rejected", { requestId, reason: "invalid_content_length" });
    return json({ ok: false, error: "Bad Request." }, 400);
  }
  if (contentLength > MAX_BODY_BYTES) {
    logger.warn("webhook_rejected", { requestId, reason: "payload_too_large", contentLength });
    return json({ ok: false, error: "Payload too large." }, 413);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    logger.warn("webhook_rejected", { requestId, reason: "unreadable_payload" });
    return json({ ok: false, error: "Unable to read payload." }, 400);
  }
  if (rawText.length > MAX_BODY_BYTES) {
    logger.warn("webhook_rejected", { requestId, reason: "payload_too_large_text" });
    return json({ ok: false, error: "Payload too large." }, 413);
  }

  // 4. Safe JSON parse.
  let payload: unknown;
  try {
    payload = JSON.parse(rawText || "{}");
  } catch {
    logger.warn("webhook_rejected", { requestId, reason: "malformed_json" });
    return json({ ok: false, error: "Malformed JSON." }, 400);
  }

  // 5-6. Event classification — unsupported events are acknowledged and ignored.
  const classified = classifyEvolutionEvent(payload);
  if (!classified || classified.kind === "ignored") {
    logger.info("webhook_ignored", { requestId, reason: "unsupported_event" });
    return json({ ok: true, ignored: true });
  }

  try {
    switch (classified.kind) {
      case "connection": {
        const update = extractConnectionUpdate(payload);
        if (update && (await instancesRepository.getByName(update.instanceName))) {
          await instancesRepository.updateConnectionState(update.instanceName, update.state, {
            phoneNumber: update.phoneNumber,
            connectionMetadata: update.connectionMetadata,
          });
          logger.info("whatsapp_connection_update", {
            requestId,
            instanceName: update.instanceName,
            state: update.state,
            hasPhone: Boolean(update.phoneNumber),
          });
        } else {
          logger.info("webhook_ignored", { requestId, reason: "connection_unknown_instance" });
        }
        return json({ ok: true, handled: "connection" });
      }

      case "delivery": {
        const delivery = await provider.handleDeliveryStatus(payload);
        if (!delivery) {
          logger.info("webhook_ignored", { requestId, reason: "delivery_no_status" });
          return json({ ok: true, ignored: true });
        }

        // Resolve tenant from the instance in the event, never from the body.
        const instance = classified.instanceName
          ? await instancesRepository.getByName(classified.instanceName)
          : null;
        if (!instance) {
          logger.info("webhook_ignored", { requestId, reason: "delivery_unknown_instance" });
          return json({ ok: true, ignored: true, reason: "unknown-instance" });
        }

        const updated = await messagesRepository.updateStatusByExternalId(
          instance.organizationId,
          delivery.externalMessageId,
          delivery.status
        );
        logger.info("whatsapp_delivery_update", { requestId, organizationId: instance.organizationId, externalMessageId: delivery.externalMessageId, status: delivery.status, updated: Boolean(updated) });
        return json({ ok: true, handled: "delivery", updated: Boolean(updated) });
      }

      case "inbound": {
        // 7. Normalization (groups, self-messages, malformed → null).
        const inbound = provider.receiveMessage(payload);
        if (!inbound) {
          logger.info("webhook_ignored", { requestId, reason: "normalization_null" });
          return json({ ok: true, ignored: true });
        }

        // 9. Tenant resolution: instance name → owned record. Payload orgId
        // fields are never read.
        const instance = await instancesRepository.getByName(inbound.instanceName);
        if (!instance || !instance.enabled) {
          logger.warn("webhook_rejected", { requestId, reason: "unknown_or_disabled_instance", instanceName: inbound.instanceName });
          return json({ ok: true, ignored: true, reason: "unknown-or-disabled-instance" });
        }
        const organizationId = instance.organizationId;

        // 8/10. Idempotency — duplicates never reach the AI or outbound send.
        if (await isInboundDuplicate(organizationId, inbound.externalMessageId)) {
          logger.info("webhook_duplicate", { requestId, organizationId, externalMessageId: inbound.externalMessageId });
          return json({ ok: true, duplicate: true });
        }

        // 10-11. Contact + conversation resolution.
        const contact = await contactsRepository.getOrCreate(organizationId, {
          phone: inbound.phone,
          displayName: inbound.displayName ?? "",
          whatsappJid: inbound.whatsappJid,
        });
        logger.info("contact_resolved", { requestId, organizationId, contactId: contact.id });
        const conversation = await conversationsRepository.getOrCreateOpen(organizationId, {
          contactId: contact.id,
          whatsappInstanceId: instance.id,
        });
        logger.info("conversation_resolved", { requestId, organizationId, conversationId: conversation.id, contactId: contact.id });

        // If newly created contact within the last 5 seconds, emit NEW_LEAD_CAPTURED
        if (Date.now() - new Date(contact.createdAt).getTime() < 5000) {
          emitDomainEvent({
            type: "NEW_LEAD_CAPTURED",
            organizationId,
            branchId: conversation.branchId ?? instance.branchId ?? null,
            timestamp: new Date().toISOString(),
            payload: {
              contactId: contact.id,
              patientName: contact.displayName || contact.phone,
              patientPhone: contact.phone,
              source: "whatsapp",
              branchId: conversation.branchId,
            },
          }).catch(() => {});
        }

        // 12. Persist the inbound message (idempotent create).
        const persisted = await persistInboundIfNew(organizationId, {
          conversationId: conversation.id,
          externalMessageId: inbound.externalMessageId,
          direction: "inbound",
          senderType: "customer",
          content: inbound.text ?? "",
          messageType: inbound.messageType,
          status: "received",
          provider: "evolution",
          providerMessageId: null,
          providerError: null,
        });
        if (!persisted.created) {
          logger.info("webhook_duplicate", { requestId, organizationId, externalMessageId: inbound.externalMessageId });
          return json({ ok: true, duplicate: true });
        }
        logger.info("message_received", { requestId, organizationId, conversationId: conversation.id, messageId: persisted.item.id, externalMessageId: inbound.externalMessageId });
        await conversationsRepository.touch(organizationId, conversation.id);

        // 16. Human takeover / non-open conversations: persist only.
        if (!conversation.aiEnabled || conversation.status !== "open") {
          logger.info("ai_skipped", { requestId, organizationId, conversationId: conversation.id, reason: !conversation.aiEnabled ? "ai_disabled" : "conversation_not_open", status: conversation.status });
          return json({ ok: true, aiSkipped: true, conversationId: conversation.id });
        }

        let customerText: string | null = inbound.text;
        let handoffOverride: { reason: string; priority: "low" | "normal" | "high" | "urgent" } | null = null;

        if (!customerText) {
          // Unsupported message types are persisted honestly — no transcription,
          // no image understanding, no fabricated content.
          customerText = null;
          handoffOverride = { reason: "unsupported_information", priority: "normal" };
        }

        let aiText: string;
        let handoffRequired = false;
        let handoffReason: string | null = null;
        let handoffPriority: "low" | "normal" | "high" | "urgent" = "low";

        if (handoffOverride) {
          aiText =
            "لقد استلمت رسالتك، لكن لا أستطيع عرض هذا النوع من الرسائل حاليًا. سأحوّلك إلى أحد أعضاء فريق العيادة لمتابعة رسالتك.";
          handoffRequired = true;
          handoffReason = handoffOverride.reason;
          handoffPriority = handoffOverride.priority;
        } else {
          // 13. Phase E orchestrator — the single source of truth for AI behavior.
          const recent = await messagesRepository.listRecent(organizationId, conversation.id, 20);
          const history = recent
            .filter((m) => m.id !== persisted.item.id)
            .map<ConversationMessage>((m) => ({
              role: m.senderType === "customer" ? "user" : "assistant",
              content: m.content,
              timestamp: m.createdAt,
            }));

          logger.info("ai_started", { requestId, organizationId, conversationId: conversation.id, contactId: contact.id });
          const aiResponse = await processPatientMessage({
            organizationId,
            message: customerText ?? "",
            conversation: history,
            contactId: contact.id,
            conversationId: conversation.id,
          });
          logger.info("ai_completed", {
            requestId,
            organizationId,
            conversationId: conversation.id,
            intent: aiResponse.intent.name,
            handoff: aiResponse.handoff.required ? aiResponse.handoff.reason : null,
            grounded: aiResponse.grounding.grounded,
          });
          aiText = aiResponse.text;
          handoffRequired = aiResponse.handoff.required;
          handoffReason = aiResponse.handoff.reason;
          handoffPriority = aiResponse.handoff.priority;
        }

        // 14-15. Outbound send via centralized send service (with bounded retry & status tracking)
        const sendResult = await sendWhatsAppMessage({
          organizationId,
          conversationId: conversation.id,
          instanceName: instance.instanceName,
          whatsappInstanceId: instance.id,
          recipientPhone: contact.phone,
          text: aiText,
          senderType: "ai",
        });

        // 15. Handoff state on the conversation.
        if (handoffRequired) {
          await conversationsRepository.markPendingHandoff(organizationId, conversation.id, {
            reason: handoffReason ?? "unsupported_information",
            priority: handoffPriority,
          });
          logger.info("handoff_created", { requestId, organizationId, conversationId: conversation.id, reason: handoffReason, priority: handoffPriority });

          emitDomainEvent({
            type: "HUMAN_HANDOFF_REQUESTED",
            organizationId,
            branchId: conversation.branchId ?? instance.branchId ?? null,
            timestamp: new Date().toISOString(),
            payload: {
              conversationId: conversation.id,
              contactId: contact.id,
              patientName: contact.displayName || contact.phone,
              patientPhone: contact.phone,
              reason: handoffReason ?? "unsupported_information",
              priority: handoffPriority,
              branchId: conversation.branchId ?? instance.branchId ?? null,
            },
          }).catch(() => {});
        }

        return json({
          ok: true,
          conversationId: conversation.id,
          inboundMessageId: persisted.item.id,
          outboundMessageId: sendResult.message.id,
          sent: sendResult.ok,
          handoff: { required: handoffRequired, reason: handoffReason },
        });
      }

      default:
        return json({ ok: true, ignored: true });
    }
  } catch (error) {
    console.error("[webhooks/evolution] pipeline failure", error);
    // Fast, safe failure — never leak internals to the caller.
    return json({ ok: false, error: "Internal error." }, 500);
  }
}
