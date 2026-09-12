import type { AIProvider, AIProviderRequest, AIProviderResult } from "./types";
import { templateFor } from "./templates";

/**
 * Safe default provider used whenever no real AI provider is configured.
 * It produces deterministic, grounded template responses and never claims
 * that a language model generated them.
 */
export class UnconfiguredAIProvider implements AIProvider {
  readonly name = "unconfigured";
  readonly configured = false;

  async generate(request: AIProviderRequest): Promise<AIProviderResult> {
    const text = templateFor({
      intent: request.intent.intent,
      language: request.language,
      tenant: request.tenantConfig,
      retrieved: request.retrieved,
    });

    return {
      text,
      provider: this.name,
      model: null,
      simulated: true,
      finishReason: "template",
      metadata: {
        mode: "template",
        intent: request.intent.intent,
        language: request.language,
      },
    };
  }
}
