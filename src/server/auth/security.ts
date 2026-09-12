import { createHash, randomBytes } from "node:crypto";

/**
 * Validates that an incoming request is same-origin,
 * taking into account reverse proxy headers such as X-Forwarded-Host (used by Coolify, Traefik, Nginx).
 *
 * SEC-FIND-06: When Origin header is absent, falls back to inspecting Referer.
 * If both are absent, returns true to support legitimate server-to-server calls (cron, webhooks).
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwardedHost || request.headers.get("host") || "").toLowerCase();

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return Boolean(host && originHost === host);
    } catch {
      return false;
    }
  }

  // SEC-FIND-06: Fall back to Referer when Origin is missing
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      return Boolean(host && refererHost === host);
    } catch {
      return false;
    }
  }

  // Both Origin and Referer are absent — allow the request.
  // This covers legitimate server-to-server calls (cron jobs, webhooks, health checks)
  // that do not originate from a browser.
  return true;
}

/**
 * Generates a cryptographically secure random token string.
 */
export function generateSecureToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("hex");
}

/**
 * Computes the SHA-256 hash of a token for secure database storage.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Validates whether a given string is a valid IPv4 or IPv6 address.
 */
function isValidIp(ip: string): boolean {
  // Basic IPv4 regex
  const ipv4 = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
  // Basic IPv6 regex
  const ipv6 = /^(?:[a-fA-F0-9]{1,4}:){7}[a-fA-F0-9]{1,4}$|^::(?:[a-fA-F0-9]{1,4}:){0,6}[a-fA-F0-9]{1,4}$/;
  return ipv4.test(ip) || ipv6.test(ip);
}

/**
 * Resolves the client IP address using a trusted-proxy-safe strategy (VULN-06).
 *
 * In standard reverse proxy stacks (Coolify with Traefik, Caddy, or Nginx):
 * - Traefik sets `X-Real-IP` to the immediate client's TCP connection IP.
 * - If an attacker injects `X-Forwarded-For: 1.2.3.4`, Traefik appends the real IP: `1.2.3.4, <real_ip>`.
 * Blindly taking the first IP (leftmost) trusts attacker-forged headers.
 * This function prioritizes:
 * 1. Cloudflare connecting IP (if present and valid)
 * 2. `X-Real-IP` set by ingress proxy
 * 3. Rightmost proxy-appended IP from `X-Forwarded-For`
 * 4. Fallback to "local" or "127.0.0.1"
 */
export function getTrustedClientIp(request: Request): string {
  // 1. Cloudflare
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp && isValidIp(cfIp)) {
    return cfIp;
  }

  // 2. Direct real-IP from reverse proxy (Traefik / Nginx)
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && isValidIp(realIp)) {
    return realIp;
  }

  // 3. X-Forwarded-For: take the rightmost valid entry to avoid attacker-injected prefixes
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    // Scan backwards from rightmost
    for (let i = parts.length - 1; i >= 0; i--) {
      const candidate = parts[i];
      if (isValidIp(candidate)) {
        return candidate;
      }
    }
  }

  return "127.0.0.1";
}
