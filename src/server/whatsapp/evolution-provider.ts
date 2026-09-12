import { EvolutionApiClient } from "./client";
import {
  extractConnectionUpdate,
  extractDeliveryUpdate,
  normalizeInboundEvent,
} from "./normalize";
import type {
  DeliveryStatusUpdate,
  NormalizedInboundMessage,
  SendMessageRequest,
  SendMessageResult,
} from "./types";
import type { WhatsAppProvider } from "./provider";

/**
 * Evolution API implementation of the WhatsAppProvider contract.
 * Version-specific payload handling stays inside ./normalize.ts and ./client.ts.
 */
export class EvolutionProvider implements WhatsAppProvider {
  readonly name = "evolution" as const;
  readonly configured = true;

  private readonly client: EvolutionApiClient;
  private readonly webhookSecret?: string;

  constructor(client: EvolutionApiClient, webhookSecret?: string) {
    this.client = client;
    this.webhookSecret = webhookSecret;
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    const phoneDigits = request.phone.replace(/\D/g, "");
    if (!phoneDigits) {
      return { ok: false, error: "send-failed", errorMessage: "Invalid destination phone." };
    }
    const result = await this.client.sendText(request.instanceName, phoneDigits, request.text);
    if (!result.ok) {
      return { ok: false, error: "send-failed", errorMessage: result.errorMessage };
    }
    return { ok: true, providerMessageId: result.data?.key?.id ?? null };
  }

  receiveMessage(event: unknown): NormalizedInboundMessage | null {
    return normalizeInboundEvent(event);
  }

  normalizeInboundMessage(event: unknown): NormalizedInboundMessage | null {
    return normalizeInboundEvent(event);
  }

  async verifyWebhook(request: Request): Promise<boolean> {
    const { verifyWebhookToken } = await import("./webhook-security");
    return verifyWebhookToken(request, this.webhookSecret);
  }

  async handleDeliveryStatus(event: unknown): Promise<DeliveryStatusUpdate | null> {
    return extractDeliveryUpdate(event);
  }

  async createInstance(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.createInstance(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    return { ok: true, status: "connecting" };
  }

  async fetchQrCode(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.fetchQrCode(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    const base64 = (result.data as Record<string, unknown>)?.base64 as string | undefined;
    const code = (result.data as Record<string, unknown>)?.code as string | undefined;
    const qrcode = base64 ?? code ?? null;
    return { ok: true, qrcode, status: qrcode ? "connecting" : undefined };
  }

  async restartInstance(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.restartInstance(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    return { ok: true, status: "connecting" };
  }

  async disconnectInstance(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.disconnectInstance(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    return { ok: true, status: "disconnected" };
  }

  async refreshInstanceStatus(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.getConnectionState(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    const raw = String(result.data ?? "unknown").toLowerCase();
    const mapped: Record<string, string> = { open: "connected", connecting: "connecting", close: "disconnected", closed: "disconnected" };
    return { ok: true, status: mapped[raw] ?? raw };
  }

  async deleteInstance(instanceName: string): Promise<import("./types").InstanceLifecycleResult> {
    const result = await this.client.deleteInstance(instanceName);
    if (!result.ok) return { ok: false, errorMessage: result.errorMessage };
    return { ok: true, status: "deleted" };
  }

  async checkHealth(): Promise<import("./types").HealthCheckResult> {
    const res = await this.client.checkHealth();
    return {
      ok: res.ok,
      reachable: res.ok,
      provider: "evolution",
      instanceCount: res.instanceCount,
      errorMessage: res.errorMessage,
    };
  }
}

export { extractConnectionUpdate };
