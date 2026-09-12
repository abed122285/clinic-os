import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { knowledgeRepository } from "@/server/data/repository";
import { validateKnowledge } from "@/server/data/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const gate = await requireUserWith("knowledge.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage knowledge." }, { status: gate.status });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (!(await knowledgeRepository.get(gate.user.organizationId, id))) {
    return NextResponse.json({ ok: false, error: "Knowledge item not found." }, { status: 404 });
  }

  const parsed = validateKnowledge(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const item = (await knowledgeRepository.update(gate.user.organizationId, id, parsed.value));
  if (!item) return NextResponse.json({ ok: false, error: "Knowledge item not found." }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(_request: Request, { params }: Params) {
  const gate = await requireUserWith("knowledge.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage knowledge." }, { status: gate.status });
  }
  const { id } = await params;

  const deleted = (await knowledgeRepository.delete(gate.user.organizationId, id));
  if (!deleted) return NextResponse.json({ ok: false, error: "Knowledge item not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
