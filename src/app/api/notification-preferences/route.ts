import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { requireUserWith } from "@/server/auth/guard";
import {
  notificationPreferencesRepository,
  contactsRepository,
} from "@/server/data/repository";
import { NotificationChannel, NotificationType } from "@/lib/types";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("notification.read");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  const url = new URL(request.url);
  const contactId = url.searchParams.get("contactId");
  if (!contactId) {
    return NextResponse.json({ ok: false, error: "contactId query parameter is required" }, { status: 400 });
  }

  // IDOR check: Verify contact belongs to this organization
  const contact = await contactsRepository.get(session.org, contactId);
  if (!contact) {
    return NextResponse.json({ ok: false, error: "Contact not found" }, { status: 404 });
  }

  const preferences = await notificationPreferencesRepository.list(session.org, contactId);
  return NextResponse.json({ ok: true, preferences });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const gate = await requireUserWith("notification.manage");
  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: gate.status });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const { contactId, channel = "whatsapp", notificationType, enabled } = body;

  if (!contactId || typeof contactId !== "string") {
    return NextResponse.json({ ok: false, error: "contactId is required" }, { status: 400 });
  }

  if (!notificationType || typeof notificationType !== "string") {
    return NextResponse.json({ ok: false, error: "notificationType is required" }, { status: 400 });
  }

  if (typeof enabled !== "boolean") {
    return NextResponse.json({ ok: false, error: "enabled (boolean) is required" }, { status: 400 });
  }

  // IDOR check: Verify contact belongs to this organization
  const contact = await contactsRepository.get(session.org, contactId);
  if (!contact) {
    return NextResponse.json({ ok: false, error: "Contact not found" }, { status: 404 });
  }

  const pref = await notificationPreferencesRepository.setPreference(
    session.org,
    contactId,
    channel as NotificationChannel,
    notificationType as NotificationType,
    enabled
  );

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorEmail: session.email,
    actorName: session.name,
    action: "notification_preference.updated",
    entityType: "notification_preference",
    entityId: pref.id,
    metadata: { contactId, channel, notificationType, enabled },
    ...extractClientContext(request),
  });

  return NextResponse.json({ ok: true, preference: pref });
}
