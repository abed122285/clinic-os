/**
 * Evolution API event normalization. All version-specific payload assumptions
 * live in this file — the rest of the application consumes only the normalized
 * models from ./types.
 *
 * Reference shapes (Evolution API v2):
 * {
 *   "event": "messages.upsert" | "MESSAGES_UPSERT" (legacy),
 *   "instance": "<instance-name>",
 *   "data": {
 *     "key": { "remoteJid": "<phone>@s.whatsapp.net", "fromMe": false, "id": "<msg-id>" },
 *     "pushName": "...",
 *     "messageType": "conversation" | "imageMessage" | ...,
 *     "message": { "conversation": "text" } | { "extendedTextMessage": { "text": "..." } } | ...
 *   }
 * }
 */

import type {
  ClassifiedEvolutionEvent,
  DeliveryStatusUpdate,
  EvolutionEventKind,
  NormalizedInboundMessage,
  WhatsAppMessageType,
} from "./types";

function normalizeEventName(value: unknown): string {
  return typeof value === "string" ? value.toLowerCase().replace(/[^a-z]/g, "") : "";
}

export function classifyEvolutionEvent(payload: unknown): ClassifiedEvolutionEvent | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const name = normalizeEventName(record.event);
  const instanceName = typeof record.instance === "string" ? record.instance : "";

  let kind: EvolutionEventKind = "ignored";
  if (name.includes("messagesupsert")) kind = "inbound";
  else if (name.includes("messagesupdate") || name.includes("sendmessage") || name.includes("messagesent"))
    kind = "delivery";
  else if (name.includes("connectionupdate")) kind = "connection";

  return { kind, eventName: name, instanceName };
}

function mapMessageType(raw: unknown): WhatsAppMessageType {
  const value = typeof raw === "string" ? raw.toLowerCase() : "";
  if (value.includes("conversation") || value.includes("extendedtext")) return "text";
  if (value.includes("image")) return "image";
  if (value.includes("audio") || value.includes("ptt")) return "audio";
  if (value.includes("video")) return "video";
  if (value.includes("document")) return "document";
  if (value.includes("sticker")) return "sticker";
  return "unknown";
}

function extractText(messageBlock: unknown, messageType: WhatsAppMessageType): string | null {
  if (!messageBlock || typeof messageBlock !== "object" || messageType !== "text") return null;
  const block = messageBlock as Record<string, unknown>;
  if (typeof block.conversation === "string") return block.conversation;
  if (
    block.extendedTextMessage &&
    typeof block.extendedTextMessage === "object" &&
    typeof (block.extendedTextMessage as Record<string, unknown>).text === "string"
  ) {
    return (block.extendedTextMessage as Record<string, unknown>).text as string;
  }
  return null;
}

export function normalizeInboundEvent(payload: unknown): NormalizedInboundMessage | null {
  const classified = classifyEvolutionEvent(payload);
  if (!classified || classified.kind !== "inbound") return null;

  const record = payload as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  if (!data || typeof data !== "object") return null;

  const key = data.key as Record<string, unknown> | undefined;
  if (!key) return null;
  if (key.fromMe === true) return null;

  const jid = typeof key.remoteJid === "string" ? key.remoteJid : "";
  // Group chats are out of scope for this phase — never treat them as patient DMs.
  if (!jid || jid.endsWith("@g.us") || jid.endsWith("@newsletter")) return null;

  const externalMessageId = typeof key.id === "string" ? key.id : "";
  if (!externalMessageId) return null;

  const phone = jid.split("@")[0]?.replace(/\D/g, "") ?? "";

  const messageType = mapMessageType(data.messageType);
  const text = extractText(data.message, messageType);

  return {
    provider: "evolution",
    instanceName: classified.instanceName,
    externalMessageId,
    whatsappJid: jid,
    phone,
    displayName:
      typeof data.pushName === "string" && data.pushName.trim()
        ? data.pushName.trim().slice(0, 80)
        : undefined,
    messageType,
    text,
    timestamp:
      typeof data.messageTimestamp === "number" || typeof data.messageTimestamp === "string"
        ? new Date(Number(data.messageTimestamp) * 1000).toISOString()
        : new Date().toISOString(),
    rawEventMetadata: {
      source: typeof data.source === "string" ? data.source : null,
      event: classified.eventName,
    },
  };
}

const DELIVERY_MAP: Record<string, "sent" | "delivered" | "read" | "failed"> = {
  sent: "sent",
  deliveryack: "delivered",
  delivered: "delivered",
  read: "read",
  played: "read",
  failed: "failed",
  error: "failed",
};

export function extractDeliveryUpdate(payload: unknown): DeliveryStatusUpdate | null {
  const classified = classifyEvolutionEvent(payload);
  if (!classified || classified.kind !== "delivery") return null;

  const record = payload as Record<string, unknown>;
  const data = record.data;

  const entries: Array<Record<string, unknown>> = [];
  if (Array.isArray(data)) entries.push(...(data as Array<Record<string, unknown>>));
  else if (data && typeof data === "object") entries.push(data as Record<string, unknown>);

  for (const entry of entries) {
    const key = entry.key as Record<string, unknown> | undefined;
    const id =
      (typeof key?.id === "string" && key.id) ||
      (typeof entry.providerMessageId === "string" && entry.providerMessageId) ||
      (typeof entry.id === "string" && entry.id) ||
      null;
    if (!id) continue;

    const rawStatus =
      typeof entry.status === "string"
        ? entry.status
        : typeof (entry as Record<string, unknown>).messageStatus === "string"
          ? ((entry as Record<string, unknown>).messageStatus as string)
          : "";
    const status = DELIVERY_MAP[rawStatus.toLowerCase().replace(/[^a-z]/g, "")];
    if (!status) continue;

    return { externalMessageId: id, status };
  }
  return null;
}

import type { ConnectionStatusUpdate } from "./types";

const STATE_MAP: Record<string, ConnectionStatusUpdate["state"]> = {
  open: "connected",
  connected: "connected",
  connecting: "connecting",
  close: "disconnected",
  closed: "disconnected",
  offline: "disconnected",
  disconnected: "disconnected",
  error: "error",
  refused: "error",
  logout: "logged_out",
  logged_out: "logged_out",
  created: "created",
};

export function extractConnectionUpdate(payload: unknown): ConnectionStatusUpdate | null {
  const classified = classifyEvolutionEvent(payload);
  if (!classified || classified.kind !== "connection") return null;

  const record = payload as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  const rawData =
    (data && typeof data.state === "string" && data.state) ||
    (typeof record.state === "string" && record.state) ||
    "";
  const state = STATE_MAP[String(rawData).toLowerCase().trim()] ?? "unknown";

  // Attempt to extract phone number if present in connection payload
  let phoneNumber: string | undefined = undefined;
  if (data) {
    const rawOwner = data.wuid || data.owner || data.phone || data.phoneNumber;
    if (typeof rawOwner === "string") {
      const clean = rawOwner.split("@")[0]?.replace(/\D/g, "");
      if (clean && clean.length >= 7) phoneNumber = clean;
    }
  }

  return {
    instanceName: classified.instanceName,
    state,
    phoneNumber,
    connectionMetadata: data ? { ...data } : null,
  };
}
