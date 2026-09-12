import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { departmentsRepository, knowledgeRepository } from "@/server/data/repository";
import { validateKnowledge } from "@/server/data/validation";
import type { ContentStatus, KnowledgeCategory } from "@/lib/types";

export async function GET(request: Request) {
  const gate = await requireUserWith("knowledge.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const url = new URL(request.url);
  const status = (url.searchParams.get("status") as ContentStatus) || undefined;
  const departmentId = url.searchParams.get("departmentId") || undefined;
  const category = (url.searchParams.get("category") as KnowledgeCategory) || undefined;
  const search = url.searchParams.get("search") || undefined;
  const knowledge = await knowledgeRepository.list(gate.user.organizationId, { status, departmentId, category, search });
  return NextResponse.json({ ok: true, knowledge });
}

export async function POST(request: Request) {
  const gate = await requireUserWith("knowledge.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage knowledge." }, { status: gate.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const departmentIds = (await departmentsRepository.list(gate.user.organizationId)).map((d) => d.id);
  const parsed = validateKnowledge(body, departmentIds);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const item = await knowledgeRepository.create(gate.user.organizationId, parsed.value);
  return NextResponse.json({ ok: true, item }, { status: 201 });
}
