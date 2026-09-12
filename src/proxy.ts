import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/server/session-crypto";

const SESSION_COOKIE = "clinicos_session";
const HOST_SESSION_COOKIE = "__Host-clinicos_session";

function getSessionToken(request: NextRequest): string | undefined {
  return request.cookies.get(HOST_SESSION_COOKIE)?.value || request.cookies.get(SESSION_COOKIE)?.value;
}

const AUTH_PAGES = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

/**
 * SEC-FIND-05: Centralized CSRF origin verification for all state-changing API requests.
 * SEC-FIND-06: Validates Origin, falls back to Referer, allows if both absent (server-to-server).
 *
 * Applied to POST/PUT/PATCH/DELETE on /api/* routes.
 * Webhook and internal routes with their own auth (Bearer token, HMAC) are excluded
 * because they are legitimate server-to-server calls without browser Origin headers.
 */
function verifySameOriginEdge(request: NextRequest): boolean {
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

  // Both Origin and Referer absent — allow (server-to-server / cron / webhook)
  return true;
}

// Routes that have their own non-cookie authentication (Bearer token, HMAC, webhook secret)
// and are legitimately called server-to-server without browser Origin headers.
const CSRF_EXEMPT_PREFIXES = [
  "/api/webhooks/",         // Webhook endpoints with their own secret verification
  "/api/internal/",         // Internal worker endpoints with Bearer token auth
  "/api/health",            // Health check endpoint (no state change)
  "/api/contact",           // Public contact form (no authenticated session)
];

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. SEC-FIND-05: Centralized CSRF protection for state-changing API requests
  if (
    pathname.startsWith("/api/") &&
    MUTATION_METHODS.has(request.method) &&
    !CSRF_EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    if (!verifySameOriginEdge(request)) {
      return NextResponse.json(
        { ok: false, error: "Cross-origin requests are not allowed." },
        { status: 403 }
      );
    }
  }

  // 2. Protect /app workspace routes (moved from proxy.ts)
  if (pathname.startsWith("/app")) {
    const token = getSessionToken(request);
    const session = await verifySessionToken(token);
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 3. If already authenticated, redirect away from guest auth pages to /app
  if (AUTH_PAGES.has(pathname)) {
    const token = getSessionToken(request);
    const session = await verifySessionToken(token);
    if (session) {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/app/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/api/:path*",
  ],
};
