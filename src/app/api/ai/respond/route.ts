import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { processPatientMessage } from "@/server/ai/orchestrator";
import type { ConversationMessage } from "@/server/ai/types";
import { contactsRepository, conversationsRepository, instancesRepository } from "@/server/data/repository";
import { checkRateLimit, RATE_LIMITS, getClientIp } from "@/server/lib/rate-limit";
import { logger, generateRequestId } from "@/server/lib/logger";

function sanitizeConversation(value: unknown): ConversationMessage[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const cleaned: ConversationMessage[] = [];
  for (const entry of value.slice(-10)) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const role = record.role;
    const content = typeof record.content === "string" ? record.content.trim().slice(0, 2000) : "";
    if ((role === "user" || role === "assistant") && content) {
      cleaned.push({ role, content });
    }
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

export async function POST(request: Request) {
  const requestId = generateRequestId();
  const gate = await requireUserWith("ai.view");
  if (!gate.ok) {
    logger.warn("ai_request_rejected", { requestId, reason: gate.status === 401 ? "unauthenticated" : "forbidden", status: gate.status });
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have access to the AI playground." },
      { status: gate.status }
    );
  }

  const ip = getClientIp(request);
  const rateKey = `ai:${gate.user.organizationId}:${ip}`;
  const rate = await checkRateLimit(rateKey, RATE_LIMITS.ai.limit, RATE_LIMITS.ai.windowMs);
  if (!rate.allowed) {
    logger.warn("ai_rate_limited", { requestId, organizationId: gate.user.organizationId, ip, retryAfterMs: rate.retryAfterMs });
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // The organization is resolved exclusively from the verified session.
  // Any organizationId in the request body is deliberately ignored.
  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  if (!rawMessage || rawMessage.length > 1000) {
    return NextResponse.json(
      { ok: false, error: "Provide a message between 1 and 1000 characters." },
      { status: 400 }
    );
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(rawMessage)) {
    return NextResponse.json({ ok: false, error: "Invalid characters in message." }, { status: 400 });
  }

  const conversation = sanitizeConversation(body.conversation);

  // For playground appointment flows, ensure a persistent demo contact/conversation exists
  // so that pendingBooking state and appointment creation have proper tenant-scoped context.
  // This does not affect WhatsApp flows which provide real contactId/conversationId via webhook.
  let playgroundContactId: string | null = null;
  let playgroundConversationId: string | null = null;
  try {
    const instances = await instancesRepository.list(gate.user.organizationId);
    const instanceId = instances[0]?.id ?? "playground-instance";
    const contact = await contactsRepository.getOrCreate(gate.user.organizationId, {
      phone: "0000000000",
      displayName: "Playground Test",
      whatsappJid: "playground@s.whatsapp.net",
    });
    playgroundContactId = contact.id;
    const conv = await conversationsRepository.getOrCreateOpen(gate.user.organizationId, {
      contactId: contact.id,
      whatsappInstanceId: instanceId,
    });
    playgroundConversationId = conv.id;
  } catch {
    // Playground contact setup is best-effort; appointment flows will fallback to safe responses
  }

  try {
    logger.info("ai_started", { requestId, organizationId: gate.user.organizationId, userId: gate.user.id });
    const response = await processPatientMessage({
      organizationId: gate.user.organizationId,
      message: rawMessage,
      conversation,
      contactId: playgroundContactId,
      conversationId: playgroundConversationId,
    });
    logger.info("ai_completed", {
      requestId,
      organizationId: gate.user.organizationId,
      intent: response.intent.name,
      handoff: response.handoff.required ? response.handoff.reason : null,
      grounded: response.grounding.grounded,
    });
    return NextResponse.json({ ok: true, response });
  } catch (error) {
    logger.error("ai_failed", { requestId, organizationId: gate.user.organizationId, error: String(error) });
    return NextResponse.json(
      { ok: false, error: "The assistant is unavailable right now." },
      { status: 503 }
    );
  }
}
