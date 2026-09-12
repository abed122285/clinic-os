import type { AIProvider, AIProviderRequest, AIProviderResult } from "./types";
import { GeminiClient } from "./gemini-client";
import { templateFor } from "./templates";
import { safeFallbackText } from "./fallback";

/**
 * GeminiProvider — LLM-backed implementation of AIProvider.
 *
 * Key design points (do not change without re-reading Phase J-AI spec):
 * - Same `generate(request) -> AIProviderResult` contract as UnconfiguredAIProvider.
 * - If Gemini fails, returns a sanitized failure result; orchestrator falls back
 *   to its deterministic template through the existing validation path
 *   (see `safeFallbackText`). Never claim success on AI failure.
 * - Does NOT make any tool calls. Tooling is the responsibility of the existing
 *   orchestrator. The model only rephrases facts already prepared by the
 *   server (intent, retrieved context, current message).
 */
export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  readonly configured = true;

  private readonly client: GeminiClient;

  constructor(client: GeminiClient) {
    this.client = client;
  }

  async generate(request: AIProviderRequest): Promise<AIProviderResult> {
    const result = await this.client.generate(request);

    if (result.finishReason === "error" || !result.text) {
      return {
        text: "",
        provider: this.name,
        model: result.model,
        simulated: false,
        finishReason: "error",
        metadata: { reason: result.metadata?.reason ?? "gemini_failed" },
      };
    }

    return result;
  }
}

/**
 * Helper: when the model output is rejected by the validator, callers should
 * fall back to the deterministic template (NOT a fabricated "AI response").
 */
export function geminiFallbackText(language: string): string {
  return safeFallbackText(language);
}

/**
 * Helper: if Gemini is unavailable or empty, callers can opt to run the
 * deterministic template for the same intent (grounded in retrieved context)
 * rather than emitting the safe-fallback. This is the same flow the unconfigured
 * provider already uses.
 */
export function geminiTemplateFallback(request: AIProviderRequest): string {
  return templateFor({
    intent: request.intent.intent,
    language: request.language,
    tenant: request.tenantConfig,
    retrieved: request.retrieved,
  });
}
