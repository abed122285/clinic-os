import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { departmentsRepository } from "@/server/data/repository";
import { validateDepartment } from "@/server/data/validation";

export async function GET() {
  const gate = await requireUserWith("departments.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const departments = await departmentsRepository.list(gate.user.organizationId);
  return NextResponse.json({ ok: true, departments });
}

export async function POST(request: Request) {
  const gate = await requireUserWith("departments.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage departments." }, { status: gate.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = validateDepartment(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const orgDepartments = (await departmentsRepository.list(gate.user.organizationId));
  const name = parsed.value.name;
  if (orgDepartments.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
    return NextResponse.json(
      { ok: false, errors: { name: "A department with this name already exists." } },
      { status: 400 }
    );
  }

  const item = (await departmentsRepository.create(gate.user.organizationId, parsed.value));
  return NextResponse.json({ ok: true, item }, { status: 201 });
}
