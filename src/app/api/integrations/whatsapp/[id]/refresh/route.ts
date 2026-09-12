import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.view");
  if (!gate.ok) return NextResponse.json({ ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." }, { status: gate.status });
  const { id } = await params;
  const instance = (await instancesRepository.getById(gate.user.organizationId, id));
  if (!instance) return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });

  const provider = getWhatsAppProvider();
  if (!provider.configured || !provider.refreshInstanceStatus) {
    // Unconfigured: just touch lastSyncAt locally
    const touched = (await instancesRepository.setLastSync(gate.user.organizationId, id));
    return NextResponse.json({ ok: true, instance: touched, live: false });
  }

  const result = await provider.refreshInstanceStatus(instance.instanceName);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.errorMessage ?? "Failed to refresh status.", instance }, { status: 502 });
  }

  const mapped = (result.status ?? "unknown") as "connected" | "connecting" | "disconnected" | "unknown";
  const updated = (await instancesRepository.updateConnectionState(instance.instanceName, mapped));
  return NextResponse.json({ ok: true, instance: updated ?? instance, live: true });
}
