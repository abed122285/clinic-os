import { db } from "@/server/data/db";
import * as schema from "@/server/data/schema";
import { eq, and, gte, lte, sql, count } from "drizzle-orm";

export type DateRange = { from: string; to: string };

const DEFAULT_TIMEZONE = "Asia/Riyadh";

export function parseDateRange(
  range: string | null,
  from: string | null,
  to: string | null,
  timezone: string = DEFAULT_TIMEZONE
): DateRange | null {
  if (from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return { from, to };
  }

  const now = new Date();
  const todayStr = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);

  if (range === "today") return { from: todayStr, to: todayStr };

  if (range === "7d") {
    const d = new Date(todayStr + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - 6);
    const fromStr = d.toISOString().slice(0, 10);
    return { from: fromStr, to: todayStr };
  }

  if (range === "30d") {
    const d = new Date(todayStr + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - 29);
    const fromStr = d.toISOString().slice(0, 10);
    return { from: fromStr, to: todayStr };
  }

  return null;
}

export function getDayBoundaries(fromStr: string, toStr: string, timezone: string = DEFAULT_TIMEZONE) {
  const getOffset = (d: Date, tz: string) => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        timeZoneName: "longOffset",
      });
      const parts = formatter.formatToParts(d);
      const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;
      if (tzPart && tzPart.startsWith("GMT")) {
        return tzPart.slice(3);
      }
    } catch {
      // Fallback
    }
    return "+03:00";
  };

  const sampleDate = new Date(`${fromStr}T12:00:00Z`);
  const offset = getOffset(sampleDate, timezone);
  const startDate = new Date(`${fromStr}T00:00:00.000${offset}`);
  const endDate = new Date(`${toStr}T23:59:59.999${offset}`);
  return { startDate, endDate };
}

export function safeDivide(numerator: number, denominator: number, fallback = 0): number {
  if (!denominator || !Number.isFinite(denominator) || denominator <= 0) return fallback;
  const result = (numerator / denominator) * 100;
  return Number.isFinite(result) ? Math.round(result * 10) / 10 : fallback;
}

export async function getDashboardAnalytics(
  organizationId: string,
  rangeParam: string | null,
  fromParam: string | null,
  toParam: string | null,
  timezone: string = DEFAULT_TIMEZONE,
  branchId?: string | null
) {
  const range = parseDateRange(rangeParam, fromParam, toParam, timezone);

  // Date & Tenant filters
  let convFilter = eq(schema.conversations.organizationId, organizationId);
  let msgFilter = eq(schema.messages.organizationId, organizationId);
  let apptFilter = eq(schema.appointments.organizationId, organizationId);
  let contactFilter = eq(schema.contacts.organizationId, organizationId);

  if (branchId) {
    convFilter = and(convFilter, eq(schema.conversations.branchId, branchId))!;
    apptFilter = and(apptFilter, eq(schema.appointments.branchId, branchId))!;
  }

  if (range) {
    const { startDate, endDate } = getDayBoundaries(range.from, range.to, timezone);

    convFilter = and(convFilter, gte(schema.conversations.createdAt, startDate), lte(schema.conversations.createdAt, endDate))!;
    msgFilter = and(msgFilter, gte(schema.messages.createdAt, startDate), lte(schema.messages.createdAt, endDate))!;
    apptFilter = and(apptFilter, gte(schema.appointments.createdAt, startDate), lte(schema.appointments.createdAt, endDate))!;
    contactFilter = and(contactFilter, gte(schema.contacts.createdAt, startDate), lte(schema.contacts.createdAt, endDate))!;
  }

  // --- Conversations ---
  const convAgg = await db.select({
    status: schema.conversations.status,
    handoffRequired: schema.conversations.handoffRequired,
    handoffReason: schema.conversations.handoffReason,
    count: count()
  }).from(schema.conversations)
  .where(convFilter)
  .groupBy(schema.conversations.status, schema.conversations.handoffRequired, schema.conversations.handoffReason);

  let totalConversations = 0;
  let openConversations = 0;
  let pendingHandoff = 0;
  let closedConversations = 0;
  let aiHandled = 0;
  let handoffs = 0;
  const handoffByReason: Record<string, number> = {};

  for (const row of convAgg) {
    const c = Number(row.count);
    totalConversations += c;
    if (row.status === "open") openConversations += c;
    if (row.status === "pending_handoff") pendingHandoff += c;
    if (row.status === "closed" || row.status === "human_active") closedConversations += c;

    if (row.handoffRequired) {
      handoffs += c;
      if (row.handoffReason) {
        handoffByReason[row.handoffReason] = (handoffByReason[row.handoffReason] || 0) + c;
      }
    } else {
      aiHandled += c;
    }
  }

  // --- Messages ---
  const msgAgg = await db.select({
    direction: schema.messages.direction,
    senderType: schema.messages.senderType,
    status: schema.messages.status,
    count: count()
  }).from(schema.messages)
  .where(msgFilter)
  .groupBy(schema.messages.direction, schema.messages.senderType, schema.messages.status);

  let inboundMessages = 0;
  let outboundMessages = 0;
  let aiResponses = 0;
  let failedOutbound = 0;
  let totalMessages = 0;

  for (const row of msgAgg) {
    const c = Number(row.count);
    totalMessages += c;
    if (row.direction === "inbound") inboundMessages += c;
    if (row.direction === "outbound") outboundMessages += c;
    if (row.senderType === "ai") aiResponses += c;
    if (row.direction === "outbound" && row.status === "failed") failedOutbound += c;
  }

  // --- Appointments ---
  const apptAgg = await db.select({
    status: schema.appointments.status,
    count: count()
  }).from(schema.appointments)
  .where(apptFilter)
  .groupBy(schema.appointments.status);

  let totalAppointments = 0;
  let requested = 0;
  let confirmed = 0;
  let completed = 0;
  let cancelled = 0;
  let noShow = 0;

  for (const row of apptAgg) {
    const c = Number(row.count);
    totalAppointments += c;
    if (row.status === "REQUESTED") requested += c;
    if (row.status === "CONFIRMED") confirmed += c;
    if (row.status === "COMPLETED") completed += c;
    if (row.status === "CANCELLED") cancelled += c;
    if (row.status === "NO_SHOW") noShow += c;
  }

  // --- Revenue & Services ---
  // Ensure strict tenant isolation when joining services
  const apptServices = await db.select({
    status: schema.appointments.status,
    price: schema.services.price,
    priceType: schema.services.priceType,
    serviceName: schema.services.name,
    count: count()
  }).from(schema.appointments)
  .innerJoin(
    schema.services,
    and(
      eq(schema.appointments.serviceId, schema.services.id),
      eq(schema.services.organizationId, organizationId)
    )
  )
  .where(apptFilter)
  .groupBy(schema.appointments.status, schema.services.price, schema.services.priceType, schema.services.name);

  let realizedFixed = 0;
  let realizedEstimated = 0;
  let pipelineFixed = 0;
  let pipelineEstimated = 0;
  const servicePopularity: Record<string, number> = {};

  for (const row of apptServices) {
    const c = Number(row.count);
    const sName = row.serviceName || "Unknown Service";
    servicePopularity[sName] = (servicePopularity[sName] || 0) + c;

    const rev = (row.price || 0) * c;
    if (row.status === "COMPLETED") {
      if (row.priceType === "fixed") {
        realizedFixed += rev;
      } else if (row.priceType === "starting_from") {
        realizedEstimated += rev;
      }
      // consultation_only and custom are not represented as exact known revenue
    } else if (row.status === "REQUESTED" || row.status === "CONFIRMED") {
      if (row.priceType === "fixed") {
        pipelineFixed += rev;
      } else if (row.priceType === "starting_from") {
        pipelineEstimated += rev;
      }
    }
  }

  const topServices = Object.entries(servicePopularity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // --- Leads ---
  const leadsAgg = await db.select({
    source: schema.contacts.source,
    count: count()
  }).from(schema.contacts)
  .where(contactFilter)
  .groupBy(schema.contacts.source);

  let totalLeads = 0;
  const leadsBySource: Record<string, number> = {};
  for (const row of leadsAgg) {
    const c = Number(row.count);
    totalLeads += c;
    const src = row.source || "unknown";
    leadsBySource[src] = (leadsBySource[src] || 0) + c;
  }

  // --- WhatsApp Instances ---
  const instances = await db.select({ status: schema.whatsappInstances.status })
    .from(schema.whatsappInstances)
    .where(eq(schema.whatsappInstances.organizationId, organizationId));
  const connectedInstances = instances.filter((i) => i.status === "connected").length;
  const disconnectedInstances = instances.filter((i) => i.status !== "connected").length;

  // --- Time Series ---
  // Formatted safely in clinic timezone to avoid UTC day-boundary drift
  const tsQuery = await db.select({
    date: sql<string>`to_char((${schema.conversations.createdAt} AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Riyadh', 'YYYY-MM-DD')`,
    count: count()
  }).from(schema.conversations)
  .where(convFilter)
  .groupBy(sql`1`)
  .orderBy(sql`1`);

  const overTime = tsQuery.map((r) => ({
    date: r.date,
    count: Number(r.count)
  }));

  const finalOverTime = fillDateBuckets(overTime, range);

  return {
    range: range ?? { from: "all", to: "all" },
    conversations: {
      total: totalConversations,
      open: openConversations,
      pendingHandoff,
      closed: closedConversations,
      overTime: finalOverTime
    },
    messages: {
      inbound: inboundMessages,
      outbound: outboundMessages,
      aiResponses,
      failedOutbound,
      total: totalMessages
    },
    appointments: {
      total: totalAppointments,
      requested,
      confirmed,
      completed,
      cancelled,
      noShow
    },
    ai: {
      handled: aiHandled,
      handoffs,
      handoffByReason,
      failures: 0,
      unsupported: handoffByReason["unsupported_information"] || 0
    },
    whatsapp: {
      connected: connectedInstances,
      disconnected: disconnectedInstances,
      deliveryFailures: failedOutbound,
      webhookFailures: 0,
      totalInstances: instances.length
    },
    revenue: {
      realizedFixed,
      realizedEstimated,
      pipelineFixed,
      pipelineEstimated
    },
    services: topServices,
    leads: {
      total: totalLeads,
      bySource: leadsBySource
    }
  };
}

function fillDateBuckets(overTime: { date: string; count: number }[], range: DateRange | null) {
  if (!range || range.from === "all") return overTime;

  const map = new Map(overTime.map((o) => [o.date, o.count]));
  const start = new Date(range.from + "T00:00:00");
  const end = new Date(range.to + "T00:00:00");

  const result = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    result.push({ date: dStr, count: map.get(dStr) || 0 });
  }
  return result;
}

export async function getAnalyticsOverview(
  organizationId: string,
  rangeParam: string | null,
  fromParam: string | null,
  toParam: string | null,
  timezone: string = DEFAULT_TIMEZONE,
  branchId?: string | null
) {
  return getDashboardAnalytics(organizationId, rangeParam, fromParam, toParam, timezone, branchId);
}
