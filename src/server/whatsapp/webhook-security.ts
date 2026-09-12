import { timingSafeEqual } from "node:crypto";

const SECRET_HEADER_CANDIDATES = ["token", "x-webhook-token", "webhook-token"];

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) {
    // Compare anyway to keep timing roughly uniform for mismatched lengths.
    timingSafeEqual(bufferA, bufferA);
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

function extractPresentedToken(request: Request): string | null {
  for (const header of SECRET_HEADER_CANDIDATES) {
    const value = request.headers.get(header);
    if (value) return value.replace(/^Bearer\s+/i, "").trim();
  }
  const authorization = request.headers.get("authorization");
  if (authorization) return authorization.replace(/^Bearer\s+/i, "").trim();
  return null;
}

/**
 * Webhook authentication for Evolution API deployments that set a webhook
 * token. Behavior:
 *  - secret configured + production  → presented token must match (timing-safe)
 *  - secret configured + development  → presented token must match
 *  - secret missing + production     → DENY (H-01 hardening)
 *  - secret missing + development    → open (demo/local mode)
 */
export function verifyWebhookToken(request: Request, configuredSecret: string | undefined): boolean {
  const isProduction = process.env.NODE_ENV === "production";
  if (!configuredSecret || configuredSecret.length < 8) {
    // In production, refuse webhook processing when no secret is configured.
    if (isProduction) return false;
    return true; // dev/demo only
  }
  const presented = extractPresentedToken(request);
  if (!presented) return false;
  return safeEqual(presented, configuredSecret);
}
