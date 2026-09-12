import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { checkRateLimit } from "@/server/lib/rate-limit";
import { recordAuditEvent } from "@/server/audit/audit-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });

  const rate = await checkRateLimit(`wa:connect:${gate.user.organizationId}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: "Too many connect attempts. Please wait a minute." }, { status: 429 });
  }

  const { id } = await params;
  const instance = await instancesRepository.getById(gate.user.organizationId, id);
  if (!instance) return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });

  const provider = getWhatsAppProvider();
  if (!provider.configured || !provider.fetchQrCode) {
    return NextResponse.json({ ok: false, error: "WhatsApp is not configured." }, { status: 503 });
  }

  const updated = await instancesRepository.updateConnectionState(instance.instanceName, "connecting");
  console.log(JSON.stringify({ event: "whatsapp_connect_requested", instanceName: instance.instanceName, orgId: gate.user.organizationId }));

  const result = await provider.fetchQrCode(instance.instanceName);
  if (!result.ok) {
    await instancesRepository.updateConnectionState(instance.instanceName, "disconnected");
    return NextResponse.json({ ok: false, error: result.errorMessage ?? "Failed to fetch QR code." }, { status: 502 });
  }

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "whatsapp.connect_requested",
    entityType: "whatsapp",
    entityId: instance.id,
    metadata: { instanceName: instance.instanceName },
  });

  // Keep instance in connecting state until CONNECTION_UPDATE or polling confirms open
  return NextResponse.json({
    ok: true,
    qrcode: result.qrcode ?? null,
    instanceName: instance.instanceName,
    instance: updated ?? instance,
  });
}
