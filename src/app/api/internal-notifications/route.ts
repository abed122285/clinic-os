import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { internalNotificationsRepository } from "@/server/data/repository";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const isReadParam = url.searchParams.get("isRead");
  const isRead = isReadParam !== null ? isReadParam === "true" : undefined;
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "30", 10)));
  const branchId = url.searchParams.get("branchId") || undefined;

  const [notifications, unreadCount] = await Promise.all([
    internalNotificationsRepository.list(session.org, {
      userId: session.sub,
      isRead,
      branchId,
      limit,
    }),
    internalNotificationsRepository.getUnreadCount(session.org, session.sub, branchId),
  ]);

  return NextResponse.json({ ok: true, notifications, unreadCount });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const all = Boolean(body.all);
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const branchId = typeof body.branchId === "string" ? body.branchId.trim() : undefined;

  if (all) {
    const updatedCount = await internalNotificationsRepository.markAllAsRead(
      session.org,
      session.sub,
      branchId
    );
    return NextResponse.json({ ok: true, count: updatedCount });
  }

  if (!id) {
    return NextResponse.json({ ok: false, error: "id is required" }, { status: 400 });
  }

  const updated = await internalNotificationsRepository.markAsRead(session.org, id, session.sub);
  if (!updated) {
    return NextResponse.json({ ok: false, error: "Notification not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, notification: updated });
}
