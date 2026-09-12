import { NextResponse } from "next/server";
import { requireUserWith } from "@/server/auth/guard";
import {
  conversationsRepository,
  instancesRepository,
} from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { recordAuditEvent } from "@/server/audit/audit-service";

type Params = { params: Promise<{ id: string }> };

/** Fetch single owned instance by ID with optional live verification. */
export async function GET(request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.view");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "Forbidden." },
      { status: gate.status }
    );
  }
  const { id } = await params;
  const instance = await instancesRepository.getById(gate.user.organizationId, id);
  if (!instance) {
    return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });
  }

  const live = false;
  try {
    const url = new URL(request.url);
    if (url.searchParams.get("checkLive") === "true") {
      const provider = getWhatsAppProvider();
      if (provider.configured && provider.refreshInstanceStatus) {
        const res = await provider.refreshInstanceStatus(instance.instanceName);
        if (res.ok && res.status) {
          const mapped = res.status as "connected" | "connecting" | "disconnected" | "unknown";
          const updated = await instancesRepository.updateConnectionState(instance.instanceName, mapped);
          return NextResponse.json({ ok: true, instance: updated ?? instance, live: true });
        }
      }
    }
  } catch {
    // Ignore URL parse or live check error
  }

  return NextResponse.json({ ok: true, instance, live });
}

/** Toggle the AI Receptionist for every conversation of one owned instance. */
export async function PATCH(request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage integrations." },
      { status: gate.status }
    );
  }
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.aiEnabled !== "boolean") {
    return NextResponse.json({ ok: false, error: "aiEnabled must be a boolean." }, { status: 400 });
  }

  // Ownership verified server-side: id must belong to the caller's organization.
  const instance = await instancesRepository.getById(gate.user.organizationId, id);
  if (!instance) {
    return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });
  }

  const updated = await instancesRepository.setAiEnabled(gate.user.organizationId, id, body.aiEnabled);
  if (!updated) return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });

  const affected = await conversationsRepository.setAiEnabled(gate.user.organizationId, id, body.aiEnabled);

  return NextResponse.json({ ok: true, instance: updated, affectedConversations: affected });
}

/** Delete an owned WhatsApp instance and remove it from the Evolution server. */
export async function DELETE(_request: Request, { params }: Params) {
  const gate = await requireUserWith("integrations.manage");
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: gate.status === 401 ? "Sign in required." : "You don’t have permission to manage integrations." },
      { status: gate.status }
    );
  }
  const { id } = await params;

  const instance = await instancesRepository.getById(gate.user.organizationId, id);
  if (!instance) {
    return NextResponse.json({ ok: false, error: "Instance not found." }, { status: 404 });
  }

  // If provider is configured, notify Evolution server
  const provider = getWhatsAppProvider();
  if (provider.configured && provider.deleteInstance) {
    try {
      const res = await provider.deleteInstance(instance.instanceName);
      if (!res.ok) {
        console.warn(`[whatsapp] Evolution deleteInstance warning for ${instance.instanceName}: ${res.errorMessage}`);
      }
    } catch (e) {
      console.warn(`[whatsapp] deleteInstance error for ${instance.instanceName}`, e);
    }
  }

  // Delete from PostgreSQL
  const deleted = await instancesRepository.delete(gate.user.organizationId, id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Failed to delete instance." }, { status: 500 });
  }

  await recordAuditEvent({
    organizationId: gate.user.organizationId,
    actorUserId: gate.user.id,
    actorName: gate.user.name,
    actorEmail: gate.user.email,
    action: "whatsapp.deleted",
    entityType: "whatsapp",
    entityId: id,
    metadata: { instanceName: instance.instanceName },
  });

  console.log(JSON.stringify({
    event: "whatsapp_instance_deleted",
    instanceId: id,
    instanceName: instance.instanceName,
    orgId: gate.user.organizationId,
    userId: gate.user.id,
  }));

  return NextResponse.json({ ok: true, deleted: true });
}
