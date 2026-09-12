export type WhatsAppMessageType =
  | "text"
  | "image"
  | "audio"
  | "video"
  | "document"
  | "sticker"
  | "unknown";

export interface NormalizedInboundMessage {
  provider: "evolution";
  instanceName: string;
  externalMessageId: string;
  whatsappJid: string;
  phone: string;
  displayName?: string;
  messageType: WhatsAppMessageType;
  text: string | null;
  timestamp: string;
  rawEventMetadata: Record<string, string | number | boolean | null>;
}

export interface SendMessageRequest {
  instanceName: string;
  phone: string;
  text: string;
}

export type SendMessageFailure = "not-configured" | "send-failed";

export interface SendMessageResult {
  ok: boolean;
  providerMessageId?: string | null;
  error?: SendMessageFailure;
  errorMessage?: string | null;
}

export type DeliveryStatusUpdate = {
  externalMessageId: string;
  status: "sent" | "delivered" | "read" | "failed";
};

export type ConnectionStatusUpdate = {
  instanceName: string;
  state: "created" | "connecting" | "connected" | "disconnected" | "error" | "logged_out" | "unknown";
  phoneNumber?: string;
  connectionMetadata?: Record<string, unknown> | null;
};

export interface InstanceLifecycleResult {
  ok: boolean;
  status?: string | null;
  qrcode?: string | null;
  errorMessage?: string | null;
}

export interface HealthCheckResult {
  ok: boolean;
  reachable: boolean;
  provider: "evolution" | "unconfigured";
  instanceCount?: number;
  errorMessage?: string | null;
}

/** Event classification shared by the webhook route and providers. */
export type EvolutionEventKind = "inbound" | "delivery" | "connection" | "ignored";

export interface ClassifiedEvolutionEvent {
  kind: EvolutionEventKind;
  eventName: string;
  instanceName: string;
}
