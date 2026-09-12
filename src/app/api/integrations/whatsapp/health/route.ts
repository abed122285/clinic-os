import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import { instancesRepository } from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";

export async function GET() {
  const gate = await requireUserWith("integrations.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }

  const provider = getWhatsAppProvider();
  const instances = await instancesRepository.list(gate.user.organizationId);

  let reachable = false;
  let providerError: string | null = null;
  let remoteCount: number | undefined = undefined;

  if (provider.configured && provider.checkHealth) {
    try {
      const health = await provider.checkHealth();
      reachable = health.reachable;
      remoteCount = health.instanceCount;
      providerError = health.errorMessage ?? null;
    } catch (err) {
      reachable = false;
      providerError = err instanceof Error ? err.message : "Health check failed.";
    }
  }

  return NextResponse.json({
    ok: true,
    provider: provider.name,
    configured: provider.configured,
    reachable,
    remoteInstanceCount: remoteCount,
    providerError,
    instances: instances.map((inst) => ({
      id: inst.id,
      instanceName: inst.instanceName,
      status: inst.status,
      phoneNumber: inst.phoneNumber,
      enabled: inst.enabled,
      aiEnabled: inst.aiEnabled,
      lastSyncAt: inst.lastSyncAt,
      lastConnectedAt: inst.lastConnectedAt,
      lastDisconnectedAt: inst.lastDisconnectedAt,
      errorState: inst.errorState,
    })),
  });
}
