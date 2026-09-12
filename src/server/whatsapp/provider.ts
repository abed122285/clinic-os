import type { WhatsAppInstanceItem } from "@/lib/types";
import type {
  AIProviderRequest,
} from "@/server/ai/types";
import type {
  ClassifiedEvolutionEvent,
  DeliveryStatusUpdate,
  HealthCheckResult,
  InstanceLifecycleResult,
  NormalizedInboundMessage,
  SendMessageRequest,
  SendMessageResult,
  WhatsAppMessageType,
} from "./types";

/**
 * WhatsAppProvider contract. Implementations own transport details only —
 * tenants, contacts, conversations, AI, and handoff stay inside Clinic OS.
 */
export interface WhatsAppProvider {
  readonly name: "evolution" | "unconfigured";
  readonly configured: boolean;
  sendMessage(request: SendMessageRequest): Promise<SendMessageResult>;
  receiveMessage(event: unknown): NormalizedInboundMessage | null;
  verifyWebhook(request: Request): Promise<boolean>;
  normalizeInboundMessage(event: unknown): NormalizedInboundMessage | null;
  handleDeliveryStatus(event: unknown): Promise<DeliveryStatusUpdate | null>;
  // Instance lifecycle — server-only, isolated behind provider
  createInstance?(instanceName: string): Promise<InstanceLifecycleResult>;
  fetchQrCode?(instanceName: string): Promise<InstanceLifecycleResult>;
  restartInstance?(instanceName: string): Promise<InstanceLifecycleResult>;
  disconnectInstance?(instanceName: string): Promise<InstanceLifecycleResult>;
  refreshInstanceStatus?(instanceName: string): Promise<InstanceLifecycleResult>;
  deleteInstance?(instanceName: string): Promise<InstanceLifecycleResult>;
  checkHealth?(): Promise<HealthCheckResult>;
}

export type { SendMessageRequest, SendMessageResult, NormalizedInboundMessage, DeliveryStatusUpdate, WhatsAppMessageType, ClassifiedEvolutionEvent, WhatsAppInstanceItem, AIProviderRequest, InstanceLifecycleResult, HealthCheckResult };
