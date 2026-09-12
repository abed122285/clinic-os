import { getWhatsAppConfig } from "../env";
import { EvolutionApiClient } from "./client";
import type { WhatsAppProvider } from "./provider";
import { EvolutionProvider } from "./evolution-provider";

class UnconfiguredWhatsAppProvider implements WhatsAppProvider {
  readonly name = "unconfigured" as const;
  readonly configured = false;

  async sendMessage(): Promise<{ ok: false; error: "not-configured"; errorMessage: string }> {
    // Never pretend a WhatsApp message was sent.
    return {
      ok: false,
      error: "not-configured",
      errorMessage: "WhatsApp is not configured.",
    };
  }

  receiveMessage(): null {
    return null;
  }

  normalizeInboundMessage(): null {
    return null;
  }

  async verifyWebhook(): Promise<boolean> {
    // No auth configured — webhook route still validates payload shape/size.
    return true;
  }

  async handleDeliveryStatus(): Promise<null> {
    return null;
  }

  async createInstance(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async fetchQrCode(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async restartInstance(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async disconnectInstance(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async refreshInstanceStatus(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async deleteInstance(): Promise<{ ok: false; errorMessage: string }> {
    return { ok: false, errorMessage: "WhatsApp is not configured." };
  }
  async checkHealth(): Promise<import("./types").HealthCheckResult> {
    return { ok: false, reachable: false, provider: "unconfigured", errorMessage: "WhatsApp is not configured." };
  }
}

let cached: WhatsAppProvider | null = null;

/**
 * Provider factory.
 *   WHATSAPP_PROVIDER=evolution (+ EVOLUTION_API_URL, EVOLUTION_API_KEY)
 *     → EvolutionProvider
 *   anything else / missing configuration → UnconfiguredWhatsAppProvider
 */
export function getWhatsAppProvider(): WhatsAppProvider {
  if (cached) return cached;

  const config = getWhatsAppConfig();

  if (config.provider === "evolution" && config.evolutionBaseUrl && config.evolutionApiKey) {
    cached = new EvolutionProvider(
      new EvolutionApiClient({
        baseUrl: config.evolutionBaseUrl,
        apiKey: config.evolutionApiKey,
      }),
      config.webhookSecret || undefined
    );
  } else {
    if (config.provider === "evolution") {
      console.warn(
        "[whatsapp] WHATSAPP_PROVIDER=evolution but EVOLUTION_API_URL/EVOLUTION_API_KEY are missing — falling back to the unconfigured provider."
      );
    }
    cached = new UnconfiguredWhatsAppProvider();
  }

  return cached;
}
