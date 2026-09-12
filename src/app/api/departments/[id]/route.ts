import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { departmentsRepository } from "@/server/data/repository";
import { validateDepartment } from "@/server/data/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const gate = await requireUserWith("departments.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage departments." }, { status: gate.status });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const existing = (await departmentsRepository.get(gate.user.organizationId, id));
  if (!existing) return NextResponse.json({ ok: false, error: "Department not found." }, { status: 404 });

  const parsed = validateDepartment(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 400 });
  }

  const duplicate = (await departmentsRepository
      .list(gate.user.organizationId))
    .some((d) => d.id !== id && d.name.toLowerCase() === parsed.value.name.toLowerCase());
  if (duplicate) {
    return NextResponse.json(
      { ok: false, errors: { name: "A department with this name already exists." } },
      { status: 400 }
    );
  }

  const item = (await departmentsRepository.update(gate.user.organizationId, id, parsed.value));
  if (!item) return NextResponse.json({ ok: false, error: "Department not found." }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(_request: Request, { params }: Params) {
  const gate = await requireUserWith("departments.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage departments." }, { status: gate.status });
  }
  const { id } = await params;

  const result = (await departmentsRepository.deleteResult(gate.user.organizationId, id));
  if (!result.ok && result.reason === "in-use") {
    return NextResponse.json(
      {
        ok: false,
        error: `This department is used by ${result.usedBy} service${result.usedBy === 1 ? "" : "s"}. Reassign or delete those services first.`,
      },
      { status: 409 }
    );
  }
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: "Department not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
