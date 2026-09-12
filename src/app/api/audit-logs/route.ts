import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getAuditLogs, getAuditLogFilters } from "@/server/audit/audit-service";

export async function GET(request: Request) {
  const gate = await requireUserWith("audit.read");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");
  const action = url.searchParams.get("action") || undefined;
  const entityType = url.searchParams.get("entityType") || undefined;
  const actorUserId = url.searchParams.get("actorUserId") || undefined;
  const limitParam = parseInt(url.searchParams.get("limit") || "50", 10);
  const offsetParam = parseInt(url.searchParams.get("offset") || "0", 10);

  let from: Date | undefined;
  let to: Date | undefined;

  if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
    from = new Date(`${fromParam}T00:00:00.000Z`);
  }
  if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
    to = new Date(`${toParam}T23:59:59.999Z`);
  }

  const limit = isNaN(limitParam) ? 50 : Math.min(Math.max(limitParam, 1), 100);
  const offset = isNaN(offsetParam) ? 0 : Math.max(offsetParam, 0);

  const [result, distinctFilters] = await Promise.all([
    getAuditLogs(gate.user.organizationId, {
      from,
      to,
      action,
      entityType,
      actorUserId,
      limit,
      offset,
    }),
    getAuditLogFilters(gate.user.organizationId),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      items: result.items,
      total: result.total,
      limit,
      offset,
      filters: distinctFilters,
    },
  });
}
