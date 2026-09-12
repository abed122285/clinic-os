import type { AIProviderRequest, AIProviderResult } from "./types";

/**
 * Direct HTTPS client for the Google Generative Language API
 * (Gemini 2.5 Flash).
 *
 * No SDK dependency — uses the global `fetch` so the package footprint stays
 * unchanged. Server-only; the API key is never logged.
 */

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 12_000;

export interface GeminiClientConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  timeoutMs?: number;
}

const stripCodeFence = (text: string): string => {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    const firstNewline = trimmed.indexOf("\n");
    const lastFence = trimmed.lastIndexOf("```");
    if (firstNewline > 0 && lastFence > firstNewline) {
      return trimmed.slice(firstNewline + 1, lastFence).trim();
    }
  }
  return trimmed;
};

export class GeminiClient {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(config: GeminiClientConfig) {
    if (!config.apiKey) throw new Error("GEMINI_API_KEY is required");
    this.apiKey = config.apiKey;
    this.model = config.model ?? DEFAULT_MODEL;
    this.baseUrl = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = config.timeoutMs ?? REQUEST_TIMEOUT_MS;
  }

  /** Build the final user message: system instructions + data + persona + current message. */
  buildContents(request: AIProviderRequest): unknown[] {
    const persona = `Your name is ${request.tenantConfig.assistantName}. ${request.tenantConfig.tone}.`;
    const langDirective = request.language === "ar" ? "Respond in Arabic unless the patient is writing in another language." : "Respond in the language the patient used (default English).";
    const systemCombined = [
      request.systemInstructions,
      "",
      "CLINIC DATA (the only permitted source of clinic-specific facts):",
      request.dataBlock,
      "",
      "PERSONA & LANGUAGE:",
      persona,
      langDirective,
    ].join("\n");

    const userText = request.conversation && request.conversation.length > 0
      ? [
          "RECENT CONVERSATION:",
          ...request.conversation.slice(-10).map((m) => `${m.role === "user" ? "Patient" : "Assistant"}: ${m.content}`),
          "",
          `Patient: ${request.patientMessage}`,
        ].join("\n")
      : `Patient: ${request.patientMessage}`;

    return [
      { role: "user", parts: [{ text: systemCombined }] },
      { role: "model", parts: [{ text: "Understood. I will answer only from the clinic data and the patient's language." }] },
      { role: "user", parts: [{ text: userText }] },
    ];
  }

  async generate(request: AIProviderRequest): Promise<AIProviderResult> {
    const url = `${this.baseUrl}/v1beta/models/${this.model}:generateContent`;
    const body = {
      contents: this.buildContents(request),
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 600,
        candidateCount: 1,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      ],
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": this.apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      const isAbort = error instanceof Error && error.name === "AbortError";
      return makeFailureResult(this.model, isAbort ? "Gemini request timed out." : "Gemini is unreachable.");
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      let detail = `Gemini API responded with status ${response.status}.`;
      try {
        const errBody = (await response.json()) as { error?: { message?: string } };
        if (errBody?.error?.message) {
          detail = `Gemini error ${response.status}: ${errBody.error.message.slice(0, 160)}`;
        }
      } catch {
        // ignore body parse errors
      }
      return makeFailureResult(this.model, detail);
    }

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      return makeFailureResult(this.model, "Gemini returned a non-JSON response.");
    }

    const candidates = (parsed as { candidates?: unknown[] })?.candidates;
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return makeFailureResult(this.model, "Gemini returned no candidates.");
    }

    const first = candidates[0] as {
      content?: { parts?: Array<{ text?: string }> };
      finishReason?: string;
    };
    const raw = first.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const text = stripCodeFence(raw);

    return {
      text,
      provider: "gemini",
      model: this.model,
      simulated: false,
      finishReason: "stop",
      metadata: {
        ...(request.intent?.intent ? { intent: request.intent.intent } : {}),
        language: request.language,
        finishReason: first.finishReason ?? "stop",
      },
    };
  }
}

function makeFailureResult(model: string, errorMessage: string): AIProviderResult {
  return {
    text: "",
    provider: "gemini",
    model,
    simulated: false,
    finishReason: "error",
    metadata: { reason: errorMessage },
  };
}

