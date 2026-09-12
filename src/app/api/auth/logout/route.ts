import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/server/auth/session";
import { recordAuditFromSession } from "@/server/audit/audit-service";

import { verifySameOrigin } from "@/server/auth/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Cross-origin requests are not allowed." },
      { status: 403 }
    );
  }
  const session = await getSession();
  if (session) {
    await recordAuditFromSession(
      session,
      {
        action: "auth.logout",
        entityType: "auth",
      },
      request
    );
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
