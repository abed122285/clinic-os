import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getAvailableSlots } from "@/server/appointments/availability";

export async function GET(request: Request) {
  const gate = await requireUserWith("bookings.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });

  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? "";
  const serviceId = url.searchParams.get("serviceId");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ ok: false, error: "Valid date (YYYY-MM-DD) is required." }, { status: 400 });
  }

  const result = getAvailableSlots(gate.user.organizationId, serviceId, date);
  return NextResponse.json({ ok: true, ...result, date, serviceId });
}
