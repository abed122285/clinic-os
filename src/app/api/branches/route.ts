import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { getSession } from "@/server/auth/session";
import { branchesRepository } from "@/server/data/repository";
import { getUserBranchContext } from "@/server/branch/context";
import { checkLimit } from "@/server/billing/entitlements";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("search") || undefined;
  const isActiveParam = url.searchParams.get("isActive");
  const isActive = isActiveParam !== null ? isActiveParam === "true" : undefined;

  const branchContext = await getUserBranchContext(session);

  let branchesList = branchContext.accessibleBranches;
  if (isActive !== undefined) {
    branchesList = branchesList.filter((b) => b.isActive === isActive);
  }
  if (search) {
    const q = search.toLowerCase();
    branchesList = branchesList.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        (b.city && b.city.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({
    ok: true,
    branches: branchesList,
    isOrgWide: branchContext.isOrgWide,
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("branches.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  // 1. Check Plan Limits
  const limitCheck = await checkLimit(session.org, "branches");
  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: limitCheck.reason || "Branch limit reached for your plan. Please upgrade to create more branches.",
        currentUsage: limitCheck.currentUsage,
        limit: limitCheck.limit,
      },
      { status: 403 }
    );
  }

  // 2. Parse & Validate Payload
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const { name, code, phone, email, address, city, country, timezone, isActive } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ ok: false, error: "Branch name is required" }, { status: 400 });
  }
  if (!code || typeof code !== "string" || code.trim().length === 0) {
    return NextResponse.json({ ok: false, error: "Branch code is required" }, { status: 400 });
  }

  const normalizedCode = code.trim().toUpperCase();

  // 3. Unique code per organization
  const existingBranch = await branchesRepository.getByCode(session.org, normalizedCode);
  if (existingBranch) {
    return NextResponse.json(
      { ok: false, error: `Branch code '${normalizedCode}' already exists in this organization.` },
      { status: 409 }
    );
  }

  // 4. Create Branch
  const branch = await branchesRepository.create(session.org, {
    name: (name as string).trim(),
    code: normalizedCode,
    phone: phone ? String(phone).trim() : null,
    email: email ? String(email).trim() : null,
    address: address ? String(address).trim() : null,
    city: city ? String(city).trim() : null,
    country: country ? String(country).trim() : "SA",
    timezone: timezone ? String(timezone).trim() : "Asia/Riyadh",
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  // 5. Audit Event
  const { ipAddress, userAgent } = extractClientContext(request);
  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorName: session.name,
    actorEmail: session.email,
    action: "branch.created",
    entityType: "branch",
    entityId: branch.id,
    metadata: {
      name: branch.name,
      code: branch.code,
      timezone: branch.timezone,
    },
    ipAddress,
    userAgent,
  });

  return NextResponse.json({ ok: true, branch }, { status: 201 });
}
