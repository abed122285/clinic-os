import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { processScheduledNotifications } from "@/server/notifications/scheduler";
import { timingSafeEqual } from "node:crypto";

function verifyWorkerAuth(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  const isProduction = process.env.NODE_ENV === "production";
  const workerSecret =
    process.env.WORKER_SECRET ||
    process.env.CRON_SECRET ||
    (!isProduction ? "internal-dev-secret" : "");

  if (!workerSecret) return false;

  const tokenBuf = Buffer.from(token);
  const secretBuf = Buffer.from(workerSecret);
  if (tokenBuf.length !== secretBuf.length) return false;
  return timingSafeEqual(tokenBuf, secretBuf);
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const isWorker = verifyWorkerAuth(authHeader);

  let sessionOrgId: string | null = null;
  if (!isWorker) {
    const session = await getSession();
    if (session && (session.role === "owner" || session.role === "admin")) {
      sessionOrgId = session.org;
    }
  }

  if (!isWorker && !sessionOrgId) {
    return NextResponse.json({ ok: false, error: "Unauthorized worker invocation" }, { status: 401 });
  }

  const url = new URL(request.url);
  const requestedOrgId = url.searchParams.get("organizationId");
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10)));

  let organizationId: string | undefined = undefined;

  if (isWorker) {
    // Verified background worker / cron can process all clinics or target a specific clinic
    organizationId = requestedOrgId || undefined;
  } else {
    // User session: strictly bound to session.org. Cross-tenant execution is rejected.
    if (requestedOrgId && requestedOrgId !== sessionOrgId) {
      return NextResponse.json(
        { ok: false, error: "Cross-tenant worker execution is forbidden." },
        { status: 403 }
      );
    }
    organizationId = sessionOrgId!;
  }

  const result = await processScheduledNotifications({
    organizationId,
    limit,
  });

  return NextResponse.json({ ok: true, ...result });
}
