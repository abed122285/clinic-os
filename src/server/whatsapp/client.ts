/**
 * Dedicated Evolution API HTTP client. ALL provider communication lives here —
 * routes and services never call fetch() against Evolution directly.
 *
 * Secrets: the API key is attached server-side only and is never logged or
 * included in error messages.
 */

export interface EvolutionClientConfig {
  baseUrl: string;
  apiKey: string;
  timeoutMs?: number;
}

export interface EvolutionResult<T> {
  ok: boolean;
  status: number | null;
  data: T | null;
  /** Sanitized error description safe for persistence/logs. */
  errorMessage: string | null;
}

const SEND_TIMEOUT_MS = 10_000;

function sanitizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export class EvolutionApiClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  constructor(config: EvolutionClientConfig) {
    this.baseUrl = sanitizeBaseUrl(config.baseUrl);
    this.apiKey = config.apiKey;
    this.timeoutMs = config.timeoutMs ?? SEND_TIMEOUT_MS;
  }

  private async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown
  ): Promise<EvolutionResult<T>> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          apikey: this.apiKey,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const rawText = await response.text();
      let parsed: unknown = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsed = null;
      }

      if (!response.ok) {
        return {
          ok: false,
          status: response.status,
          data: null,
          errorMessage: `Evolution API responded with status ${response.status}.`,
        };
      }
      return { ok: true, status: response.status, data: (parsed ?? null) as T | null, errorMessage: null };
    } catch (error) {
      const isAbort = error instanceof Error && error.name === "AbortError";
      return {
        ok: false,
        status: null,
        data: null,
        errorMessage: isAbort
          ? "Evolution API request timed out."
          : "Evolution API is unreachable.",
      };
    }
  }

  /** POST /message/sendText/:instance — body { number, text }. */
  sendText(instanceName: string, phoneDigits: string, text: string): Promise<EvolutionResult<{ key?: { id?: string }; messageTimestamp?: number }>> {
    return this.request("POST", `/message/sendText/${encodeURIComponent(instanceName)}`, {
      number: phoneDigits,
      text,
    });
  }

  /** GET /instance/connectionState/:instance — returns the raw state string. */
  async getConnectionState(instanceName: string): Promise<EvolutionResult<string>> {
    const result = await this.request<{ instance?: { state?: string }; state?: string }>(
      "GET",
      `/instance/connectionState/${encodeURIComponent(instanceName)}`
    );
    if (!result.ok) return { ...result, data: null };
    const state = result.data?.instance?.state ?? result.data?.state ?? "unknown";
    return { ...result, data: String(state) };
  }

  /** POST /instance/create — creates a new Evolution instance. */
  createInstance(instanceName: string): Promise<EvolutionResult<{ instanceName: string }>> {
    return this.request("POST", `/instance/create`, {
      instanceName,
      qrcode: true,
      integration: "WHATSAPP-BAILEYS",
    });
  }

  /** GET /instance/fetchInstances — lists all instances on the Evolution server. */
  fetchInstances(): Promise<EvolutionResult<unknown[]>> {
    return this.request("GET", `/instance/fetchInstances`);
  }

  /** GET /instance/connect/:instance — retrieves QR code for pairing. */
  async fetchQrCode(instanceName: string): Promise<EvolutionResult<{ base64?: string; code?: string; pairingCode?: string }>> {
    // Try primary endpoint, fall back to alternative paths used by different Evolution versions
    const primary = await this.request<{ base64?: string; code?: string; pairingCode?: string; qrcode?: { base64?: string } }>(
      "GET",
      `/instance/connect/${encodeURIComponent(instanceName)}`
    );
    if (primary.ok && primary.data) {
      const data = primary.data as Record<string, unknown>;
      // Normalize qrcode wrapper
      if (data.qrcode && typeof data.qrcode === "object") {
        const qr = data.qrcode as Record<string, unknown>;
        return { ...primary, data: { base64: typeof qr.base64 === "string" ? qr.base64 : undefined } };
      }
      return primary as EvolutionResult<{ base64?: string; code?: string; pairingCode?: string }>;
    }
    // Fallback: GET /instance/qrcode/:instance (older versions)
    return this.request("GET", `/instance/qrcode/${encodeURIComponent(instanceName)}`);
  }

  /** PUT /instance/restart/:instance */
  restartInstance(instanceName: string): Promise<EvolutionResult<unknown>> {
    return this.request("PUT", `/instance/restart/${encodeURIComponent(instanceName)}`);
  }

  /** DELETE /instance/logout/:instance — disconnects WhatsApp session. */
  disconnectInstance(instanceName: string): Promise<EvolutionResult<unknown>> {
    return this.request("DELETE", `/instance/logout/${encodeURIComponent(instanceName)}`);
  }

  /** DELETE /instance/delete/:instance — removes instance from Evolution server. */
  deleteInstance(instanceName: string): Promise<EvolutionResult<unknown>> {
    return this.request("DELETE", `/instance/delete/${encodeURIComponent(instanceName)}`);
  }

  /** Checks reachability of Evolution API without exposing credentials. */
  async checkHealth(): Promise<{ ok: boolean; instanceCount?: number; errorMessage: string | null }> {
    const res = await this.fetchInstances();
    if (!res.ok) {
      return { ok: false, errorMessage: res.errorMessage };
    }
    const count = Array.isArray(res.data) ? res.data.length : 0;
    return { ok: true, instanceCount: count, errorMessage: null };
  }
}
