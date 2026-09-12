import { NextResponse } from "next/server";
import { plansRepository } from "@/server/data/repository";

export async function GET() {
  try {
    const plans = await plansRepository.list();
    return NextResponse.json({ ok: true, plans });
  } catch (error) {
    console.error("[billing/plans] Failed to list plans", error);
    return NextResponse.json({ ok: false, error: "Failed to retrieve plans." }, { status: 500 });
  }
}
