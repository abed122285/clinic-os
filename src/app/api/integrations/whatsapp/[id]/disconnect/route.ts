import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { recordAuditEvent } from "@/server/audit/audit-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const { id } = await params;
  const instance = (await instancesRepository.getById(gate.user.organizationId, id));
  if (!instance) return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });

  const provider = getWhatsAppProvider();
  if (provider.configured && provider.disconnectInstance) {
    const result = await provider.disconnectInstance(instance.instanceName);
    if (!result.ok) {
      console.warn(`[whatsapp] disconnect failed for ${instance.instanceName}: ${result.errorMessage}`);
      // Still mark locally as disconnected; Evolution state will reconcile via webhook
    }
  }

  const updated = await instancesRepository.updateConnectionState(instance.instanceName, "disconnected");

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "whatsapp.disconnected",
    entityType: "whatsapp",
    entityId: instance.id,
    metadata: { instanceName: instance.instanceName },
  });

  console.log(JSON.stringify({ event: "whatsapp_disconnect", instanceName: instance.instanceName, orgId: gate.user.organizationId }));
  return NextResponse.json({ ok: true, instance: updated ?? instance });
}
