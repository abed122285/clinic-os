import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { searchClinicKnowledge } from "@/server/knowledge/retrieval-service";
import type { PriceType } from "@/lib/types";

export async function GET(request: Request) {
  const gate = await requireUserWith("knowledge.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? url.searchParams.get("query") ?? "";
  const departmentId = url.searchParams.get("departmentId") || undefined;
  const category = url.searchParams.get("category") || undefined;
  const onlyPublished = url.searchParams.get("onlyPublished") !== "false"; // Default true

  const result = await searchClinicKnowledge({
    organizationId: gate.user.organizationId,
    query,
    filters: {
      departmentId,
      category,
    },
    onlyPublished,
  });

  return NextResponse.json({ ok: true, ...result });
}

export async function POST(request: Request) {
  const gate = await requireUserWith("knowledge.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  let body: {
    query?: string;
    filters?: {
      departmentId?: string;
      category?: string;
      priceType?: PriceType;
      bookingEnabled?: boolean;
    };
    onlyPublished?: boolean;
    limit?: number;
  } = {};

  try {
    body = await request.json();
  } catch {
    // empty body is acceptable
  }

  const result = await searchClinicKnowledge({
    organizationId: gate.user.organizationId,
    query: body.query ?? "",
    filters: body.filters,
    onlyPublished: body.onlyPublished ?? true,
    limit: body.limit,
  });

  return NextResponse.json({ ok: true, ...result });
}
