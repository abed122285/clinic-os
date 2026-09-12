import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const { id } = await params;
  const instance = (await instancesRepository.getById(gate.user.organizationId, id));
  if (!instance) return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });

  const provider = getWhatsAppProvider();
  if (!provider.configured || !provider.restartInstance) {
    return NextResponse.json({ ok: false, error: "WhatsApp is not configured." }, { status: 503 });
  }

  (await instancesRepository.updateConnectionState(instance.instanceName, "connecting"));
  const result = await provider.restartInstance(instance.instanceName);
  if (!result.ok) {
    (await instancesRepository.updateConnectionState(instance.instanceName, "disconnected"));
    return NextResponse.json({ ok: false, error: result.errorMessage ?? "Restart failed." }, { status: 502 });
  }

  console.log(JSON.stringify({ event: "whatsapp_restart", instanceName: instance.instanceName, orgId: gate.user.organizationId }));
  return NextResponse.json({ ok: true });
}
