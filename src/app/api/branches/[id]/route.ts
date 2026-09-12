import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getSession } from "@/server/auth/session";
import { branchesRepository } from "@/server/data/repository";
import { getUserBranchContext } from "@/server/branch/context";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const { id } = await params;
  const branchContext = await getUserBranchContext(session);

  // Validate that the user has access to this branch
  const branch = branchContext.accessibleBranches.find((b) => b.id === id);
  if (!branch) {
    const existsInOrg = await branchesRepository.get(session.org, id);
    if (existsInOrg) {
      return NextResponse.json({ ok: false, error: "Forbidden: No access to this branch" }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, branch });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const { id } = await params;
  const existingBranch = await branchesRepository.get(session.org, id);
  if (!existingBranch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (body.name !== undefined) patch.name = String(body.name).trim();
  if (body.phone !== undefined) patch.phone = body.phone ? String(body.phone).trim() : null;
  if (body.email !== undefined) patch.email = body.email ? String(body.email).trim() : null;
  if (body.address !== undefined) patch.address = body.address ? String(body.address).trim() : null;
  if (body.city !== undefined) patch.city = body.city ? String(body.city).trim() : null;
  if (body.country !== undefined) patch.country = String(body.country).trim();
  if (body.timezone !== undefined) patch.timezone = String(body.timezone).trim();
  if (body.isActive !== undefined) patch.isActive = Boolean(body.isActive);

  if (body.code !== undefined) {
    const normalizedCode = String(body.code).trim().toUpperCase();
    if (normalizedCode !== existingBranch.code) {
      const codeConflict = await branchesRepository.getByCode(session.org, normalizedCode);
      if (codeConflict && codeConflict.id !== id) {
        return NextResponse.json({ ok: false, error: `Branch code '${normalizedCode}' already exists.` }, { status: 409 });
      }
      patch.code = normalizedCode;
    }
  }

  const updatedBranch = await branchesRepository.update(session.org, id, patch);
  if (!updatedBranch) {
    return NextResponse.json({ ok: false, error: "Failed to update branch" }, { status: 500 });
  }

  // Audit event
  const { ipAddress, userAgent } = extractClientContext(request);
  let action = "branch.updated";
  if (patch.isActive !== undefined && patch.isActive !== existingBranch.isActive) {
    action = patch.isActive ? "branch.activated" : "branch.deactivated";
  }

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorName: session.name,
    actorEmail: session.email,
    action,
    entityType: "branch",
    entityId: id,
    metadata: {
      changedKeys: Object.keys(patch),
      name: updatedBranch.name,
      code: updatedBranch.code,
      isActive: updatedBranch.isActive,
    },
    ipAddress,
    userAgent,
  });

  return NextResponse.json({ ok: true, branch: updatedBranch });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const { id } = await params;
  const existingBranch = await branchesRepository.get(session.org, id);
  if (!existingBranch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  // Deactivate instead of hard deleting to preserve historical data
  const deactivated = await branchesRepository.update(session.org, id, { isActive: false });

  // Audit deactivation
  const { ipAddress, userAgent } = extractClientContext(request);
  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorName: session.name,
    actorEmail: session.email,
    action: "branch.deactivated",
    entityType: "branch",
    entityId: id,
    metadata: {
      name: existingBranch.name,
      code: existingBranch.code,
    },
    ipAddress,
    userAgent,
  });

  return NextResponse.json({ ok: true, branch: deactivated });
}
