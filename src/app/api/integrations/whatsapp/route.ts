import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository, branchesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { checkRateLimit } from "@/server/lib/rate-limit";
import { recordAuditEvent } from "@/server/audit/audit-service";
import { checkLimit } from "@/server/billing/entitlements";
import { randomBytes } from "node:crypto";

function sanitizeInstanceName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^[a-z0-9][a-z0-9\-_]{2,30}$/.test(trimmed)) return null;
  return trimmed;
}

export async function GET(request?: Request) {
  const gate = await requireUserWith("integrations.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  let branchId: string | undefined;
  if (request?.url) {
    try {
      const url = new URL(request.url);
      branchId = url.searchParams.get("branchId") || undefined;
    } catch {
      // ignore url parse error
    }
  }
  const instances = await instancesRepository.list(gate.user.organizationId, { branchId });
  const provider = getWhatsAppProvider();
  return NextResponse.json({ ok: true, provider: provider.name, configured: provider.configured, instances });
}

export async function POST(request: Request) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage integrations." }, { status: gate.status });

  const rate = await checkRateLimit(`wa:create:${gate.user.organizationId}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: "Too many instance creation requests. Please wait a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 }); }

  let instanceName = sanitizeInstanceName(body.instanceName);
  const rawChannelName = typeof body.channelName === "string" ? body.channelName.trim() : "";

  // If instanceName was not explicitly given, generate a safe unique name from channelName or secure random
  if (!instanceName && (rawChannelName.length > 0 || body.autoConnect)) {
    instanceName = `wa_${randomBytes(6).toString("hex")}`;
  }

  if (!instanceName) {
    return NextResponse.json({
      ok: false,
      error: "Instance name must be 3-31 chars: lowercase letters, numbers, hyphen/underscore, starting with alphanumeric.",
    }, { status: 400 });
  }

  if ((await instancesRepository.getByName(instanceName))) {
    return NextResponse.json({ ok: false, error: "Instance name already exists." }, { status: 409 });
  }

  const branchId = typeof body.branchId === "string" && body.branchId.trim().length > 0 ? body.branchId.trim() : null;
  if (branchId) {
    const branch = await branchesRepository.get(gate.user.organizationId, branchId);
    if (!branch) {
      return NextResponse.json({ ok: false, error: "Invalid or unauthorized branch." }, { status: 400 });
    }
  }

  // Entitlement enforcement: Check WhatsApp instance limit
  const limitCheck = await checkLimit(gate.user.organizationId, "whatsappInstances");
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { ok: false, error: limitCheck.reason, upgradeRequired: true },
      { status: 403 }
    );
  }

  const channelName = rawChannelName.length > 0 ? rawChannelName.slice(0, 100) : instanceName;
  const connectionMetadata: Record<string, unknown> = { channelName };

  const autoConnect = Boolean(body.autoConnect);
  const initialStatus = autoConnect ? "connecting" : "disconnected";

  const instance = await instancesRepository.create(gate.user.organizationId, {
    instanceName,
    branchId,
    connectionMetadata,
    status: initialStatus,
  });

  let qrcode: string | null = null;
  const provider = getWhatsAppProvider();
  if (provider.configured && provider.createInstance) {
    try {
      const result = await provider.createInstance(instanceName);
      if (!result.ok) {
        console.warn(`[whatsapp] Evolution createInstance failed for ${instanceName}: ${result.errorMessage}`);
      } else if (autoConnect && provider.fetchQrCode) {
        const qrRes = await provider.fetchQrCode(instanceName);
        if (qrRes.ok && qrRes.qrcode) {
          qrcode = qrRes.qrcode;
        }
      }
    } catch (e) {
      console.warn(`[whatsapp] createInstance error for ${instanceName}`, e);
    }
  }

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "whatsapp.created",
    entityType: "whatsapp",
    entityId: instance.id,
    metadata: { instanceName, channelName, branchId, autoConnect },
  });

  console.log(JSON.stringify({ event: "whatsapp_instance_created", instanceName, channelName, orgId: gate.user.organizationId, userId: gate.user.id }));
  return NextResponse.json({ ok: true, instance, qrcode }, { status: 201 });
}
