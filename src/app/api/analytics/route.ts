import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getAnalyticsOverview } from "@/server/analytics/service";
import { getSession } from "@/server/auth/session";
import { getUserBranchContext, UnauthorizedBranchAccessError } from "@/server/branch/context";

export async function GET(request: Request) {
  const gate = await requireUserWith("analytics.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });

  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const range = url.searchParams.get("range");
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const branchId = url.searchParams.get("branchId");

  // Validate branch authorization
  let effectiveBranchId: string | null = null;
  if (branchId && branchId !== "all") {
    try {
      const branchCtx = await getUserBranchContext(session, branchId);
      effectiveBranchId = branchCtx.currentBranch?.id ?? null;
    } catch (err) {
      if (err instanceof UnauthorizedBranchAccessError) {
        return NextResponse.json({ ok: false, error: err.message }, { status: 403 });
      }
      return NextResponse.json({ ok: false, error: "Branch access error" }, { status: 403 });
    }
  }

  // Validate range params
  if (range && !["today", "7d", "30d"].includes(range) && !(from && to)) {
    return NextResponse.json({ ok: false, error: "Invalid range." }, { status: 400 });
  }
  if ((from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) || (to && !/^\d{4}-\d{2}-\d{2}$/.test(to))) {
    return NextResponse.json({ ok: false, error: "Invalid date format. Use YYYY-MM-DD." }, { status: 400 });
  }

  const data = await getAnalyticsOverview(gate.user.organizationId, range, from, to, "Asia/Riyadh", effectiveBranchId);
  return NextResponse.json({ ok: true, data });
}
