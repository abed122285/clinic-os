import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getSession } from "@/server/auth/session";
import { branchesRepository, branchMembershipsRepository } from "@/server/data/repository";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";
import { db } from "@/server/data/db";
import * as schema from "@/server/data/schema";
import { eq, and } from "drizzle-orm";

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

  const { id: branchId } = await params;
  const branch = await branchesRepository.get(session.org, branchId);
  if (!branch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  const memberships = await branchMembershipsRepository.listByBranch(session.org, branchId);
  return NextResponse.json({ ok: true, memberships });
}

export async function POST(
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

  const { id: branchId } = await params;
  const branch = await branchesRepository.get(session.org, branchId);
  if (!branch) {
    return NextResponse.json({ ok: false, error: "Branch not found" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const { userId, action, isPrimary } = body;
  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ ok: false, error: "userId is required" }, { status: 400 });
  }

  // Ensure target user belongs to the same organization
  const [targetUser] = await db
    .select()
    .from(schema.users)
    .where(and(eq(schema.users.organizationId, session.org), eq(schema.users.id, userId)));
  if (!targetUser) {
    return NextResponse.json({ ok: false, error: "User not found in organization" }, { status: 404 });
  }

  const { ipAddress, userAgent } = extractClientContext(request);

  if (action === "remove") {
    await branchMembershipsRepository.removeMember(session.org, branchId, userId);
    await recordAuditEvent({
      organizationId: session.org,
      actorUserId: session.sub,
      actorName: session.name,
      actorEmail: session.email,
      action: "branch.member_removed",
      entityType: "branch_membership",
      entityId: `${branchId}:${userId}`,
      metadata: { branchId, userId, userName: targetUser.name },
      ipAddress,
      userAgent,
    });
    return NextResponse.json({ ok: true, removed: true });
  }

  // Default is assign / add
  const membership = await branchMembershipsRepository.addMember(
    session.org,
    branchId,
    userId,
    Boolean(isPrimary)
  );

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorName: session.name,
    actorEmail: session.email,
    action: "branch.member_assigned",
    entityType: "branch_membership",
    entityId: membership.id,
    metadata: { branchId, userId, userName: targetUser.name, isPrimary: membership.isPrimary },
    ipAddress,
    userAgent,
  });

  return NextResponse.json({ ok: true, membership });
}
