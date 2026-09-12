const DEV_FALLBACK_SECRET = "clinicos-dev-only-secret-do-not-use-in-production";

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "CRITICAL: AUTH_SECRET is missing or has insufficient entropy (minimum 32 characters required). The application refuses to start in production without a cryptographically secure session secret."
      );
    }
    return DEV_FALLBACK_SECRET;
  }
  return secret;
}

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "CRITICAL: DATABASE_URL is missing. The application refuses to start in production without a PostgreSQL connection string."
      );
    }
    return "postgresql://postgres:postgres@localhost:5432/clinic_os_test";
  }
  return url;
}

/** Server-only WhatsApp configuration. Never expose via NEXT_PUBLIC_. */
export function getWhatsAppConfig(): {
  provider: string;
  evolutionBaseUrl: string;
  evolutionApiKey: string;
  webhookSecret: string;
} {
  return {
    provider: process.env.WHATSAPP_PROVIDER ?? "unconfigured",
    evolutionBaseUrl: process.env.EVOLUTION_API_URL ?? "",
    evolutionApiKey: process.env.EVOLUTION_API_KEY ?? "",
    webhookSecret: process.env.EVOLUTION_WEBHOOK_SECRET ?? "",
  };
}

/** Server-only AI provider configuration. Never expose via NEXT_PUBLIC_. */
export function getAIConfig(): {
  provider: string;
  geminiApiKey: string;
  geminiModel: string;
  geminiBaseUrl: string;
} {
  return {
    provider: process.env.AI_PROVIDER ?? "unconfigured",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
    geminiModel: process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite",
    geminiBaseUrl: process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com",
  };
}
