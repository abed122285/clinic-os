import { getAIConfig } from "../env";
import type { AIProvider } from "./types";
import { UnconfiguredAIProvider } from "./unconfigured-provider";
import { GeminiClient } from "./gemini-client";
import { GeminiProvider } from "./gemini-provider";

let cachedProvider: AIProvider | null = null;

/**
 * Provider factory.
 *   AI_PROVIDER=gemini + GEMINI_API_KEY → GeminiProvider (real LLM)
 *   AI_PROVIDER=unconfigured / missing key → UnconfiguredAIProvider (safe default)
 */
export function getAIProvider(): AIProvider {
  if (cachedProvider) return cachedProvider;

  const config = getAIConfig();

  if (config.provider === "gemini" && config.geminiApiKey) {
    cachedProvider = new GeminiProvider(
      new GeminiClient({
        apiKey: config.geminiApiKey,
        model: config.geminiModel,
        baseUrl: config.geminiBaseUrl,
      })
    );
  } else {
    if (config.provider === "gemini") {
      console.warn(
        "[ai] AI_PROVIDER=gemini but GEMINI_API_KEY is missing — falling back to the unconfigured provider."
      );
    }
    cachedProvider = new UnconfiguredAIProvider();
  }

  return cachedProvider;
}
