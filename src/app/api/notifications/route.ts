import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { requireUserWith } from "@/server/auth/guard";
import {
  notificationsRepository,
  branchesRepository,
  contactsRepository,
  notificationPreferencesRepository,
  appointmentsRepository,
  conversationsRepository,
} from "@/server/data/repository";
import { NotificationChannel, NotificationStatus, NotificationType } from "@/lib/types";
import { recordAuditEvent, extractClientContext } from "@/server/audit/audit-service";
import { randomBytes } from "node:crypto";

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
  const branchId = url.searchParams.get("branchId") || undefined;
  const contactId = url.searchParams.get("contactId") || undefined;
  const appointmentId = url.searchParams.get("appointmentId") || undefined;
  const status = (url.searchParams.get("status") as NotificationStatus) || undefined;
  const notificationType = (url.searchParams.get("notificationType") as NotificationType) || undefined;
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10)));
  const offset = Math.max(0, parseInt(url.searchParams.get("offset") || "0", 10));

  const items = await notificationsRepository.list(session.org, {
    branchId,
    contactId,
    appointmentId,
    status,
    notificationType,
    limit,
    offset,
  });

  return NextResponse.json({ ok: true, notifications: items });
}

export async function POST(request: Request) {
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

  const recipient = typeof body.recipient === "string" ? body.recipient.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const notificationType = typeof body.notificationType === "string" ? body.notificationType.trim() : "";
  const channel = (typeof body.channel === "string" ? body.channel.trim() : "whatsapp") as NotificationChannel;
  const branchId = typeof body.branchId === "string" && body.branchId.trim().length > 0 ? body.branchId.trim() : null;
  const contactId = typeof body.contactId === "string" && body.contactId.trim().length > 0 ? body.contactId.trim() : null;
  const appointmentId = typeof body.appointmentId === "string" && body.appointmentId.trim().length > 0 ? body.appointmentId.trim() : null;
  const conversationId = typeof body.conversationId === "string" && body.conversationId.trim().length > 0 ? body.conversationId.trim() : null;
  const scheduledFor = typeof body.scheduledFor === "string" || typeof body.scheduledFor === "number" || body.scheduledFor instanceof Date ? body.scheduledFor : null;
  const idempotencyKey = typeof body.idempotencyKey === "string" && body.idempotencyKey.trim().length > 0 ? body.idempotencyKey.trim() : null;

  if (!recipient) {
    return NextResponse.json({ ok: false, error: "Recipient phone/address is required" }, { status: 400 });
  }

  if (!content) {
    return NextResponse.json({ ok: false, error: "Content is required" }, { status: 400 });
  }

  if (!notificationType) {
    return NextResponse.json({ ok: false, error: "Valid notificationType is required" }, { status: 400 });
  }

  // Branch IDOR validation
  if (branchId) {
    const branch = await branchesRepository.get(session.org, branchId);
    if (!branch) {
      return NextResponse.json(
        { ok: false, error: "Branch not found or does not belong to your organization" },
        { status: 400 }
      );
    }
  }

  // Contact IDOR validation
  if (contactId) {
    const contact = await contactsRepository.get(session.org, contactId);
    if (!contact) {
      return NextResponse.json(
        { ok: false, error: "Contact not found or does not belong to your organization" },
        { status: 400 }
      );
    }

    // Check contact preferences
    const isEnabled = await notificationPreferencesRepository.isEnabled(
      session.org,
      contactId,
      channel,
      notificationType as NotificationType
    );

    if (!isEnabled) {
      return NextResponse.json(
        { ok: false, error: "Patient has opted out of this notification type" },
        { status: 422 }
      );
    }
  }

  // Appointment IDOR validation (VULN-07)
  if (appointmentId) {
    const appointment = await appointmentsRepository.get(session.org, appointmentId);
    if (!appointment) {
      return NextResponse.json(
        { ok: false, error: "Appointment not found or does not belong to your organization" },
        { status: 400 }
      );
    }
  }

  // Conversation IDOR validation (VULN-07)
  if (conversationId) {
    const conversation = await conversationsRepository.get(session.org, conversationId);
    if (!conversation) {
      return NextResponse.json(
        { ok: false, error: "Conversation not found or does not belong to your organization" },
        { status: 400 }
      );
    }
  }

  const finalIdempotencyKey =
    idempotencyKey || `manual:${session.org}:${Date.now()}:${randomBytes(6).toString("hex")}`;

  const { notification, created } = await notificationsRepository.createIfNew({
    organizationId: session.org,
    branchId,
    contactId,
    appointmentId,
    conversationId,
    channel,
    notificationType: notificationType as NotificationType,
    recipient,
    content,
    scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
    idempotencyKey: finalIdempotencyKey,
  });

  await recordAuditEvent({
    organizationId: session.org,
    actorUserId: session.sub,
    actorEmail: session.email,
    actorName: session.name,
    action: "notification.created",
    entityType: "notification",
    entityId: notification.id,
    metadata: {
      type: notification.notificationType,
      recipient: notification.recipient,
      channel: notification.channel,
      created,
    },
    ...extractClientContext(request),
  });

  return NextResponse.json({ ok: true, notification, created }, { status: 201 });
}
