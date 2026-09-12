import { db } from "@/server/data/db";
import * as schema from "@/server/data/schema";
import { eq, and, gte, lt, ne, count } from "drizzle-orm";
import type { PlanLimits, UsageMetrics, ResourceUsageDetail } from "@/lib/types";

export type BillableResource = keyof PlanLimits;

export async function getResourceUsage(
  orgId: string,
  resource: BillableResource,
  periodStart?: Date,
  periodEnd?: Date
): Promise<number> {
  const pStart = periodStart ?? new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const pEnd = periodEnd ?? new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);

  switch (resource) {
    case "staffSeats": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.users)
        .where(eq(schema.users.organizationId, orgId));
      return Number(row?.count ?? 0);
    }

    case "whatsappInstances": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.whatsappInstances)
        .where(
          and(
            eq(schema.whatsappInstances.organizationId, orgId),
            ne(schema.whatsappInstances.status, "archived")
          )
        );
      return Number(row?.count ?? 0);
    }

    case "contacts": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.contacts)
        .where(eq(schema.contacts.organizationId, orgId));
      return Number(row?.count ?? 0);
    }

    case "monthlyAiMessages": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.messages)
        .where(
          and(
            eq(schema.messages.organizationId, orgId),
            eq(schema.messages.senderType, "ai"),
            gte(schema.messages.createdAt, pStart),
            lt(schema.messages.createdAt, pEnd)
          )
        );
      return Number(row?.count ?? 0);
    }

    case "monthlyConversations": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.conversations)
        .where(
          and(
            eq(schema.conversations.organizationId, orgId),
            gte(schema.conversations.createdAt, pStart),
            lt(schema.conversations.createdAt, pEnd)
          )
        );
      return Number(row?.count ?? 0);
    }

    case "services": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.services)
        .where(
          and(
            eq(schema.services.organizationId, orgId),
            ne(schema.services.status, "archived")
          )
        );
      return Number(row?.count ?? 0);
    }

    case "knowledgeItems": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.knowledge)
        .where(
          and(
            eq(schema.knowledge.organizationId, orgId),
            ne(schema.knowledge.status, "archived")
          )
        );
      return Number(row?.count ?? 0);
    }

    case "branches": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.branches)
        .where(
          and(
            eq(schema.branches.organizationId, orgId),
            eq(schema.branches.isActive, true)
          )
        );
      return Number(row?.count ?? 0);
    }

    case "automationRules": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.automationRules)
        .where(
          and(
            eq(schema.automationRules.organizationId, orgId),
            eq(schema.automationRules.isActive, true)
          )
        );
      return Number(row?.count ?? 0);
    }

    case "monthlyNotifications": {
      const [row] = await db
        .select({ count: count() })
        .from(schema.notifications)
        .where(
          and(
            eq(schema.notifications.organizationId, orgId),
            gte(schema.notifications.createdAt, pStart),
            lt(schema.notifications.createdAt, pEnd)
          )
        );
      return Number(row?.count ?? 0);
    }

    default:
      return 0;
  }
}

function calculateDetail(used: number, limit: number): ResourceUsageDetail {
  if (limit === -1) {
    return { used, limit, percentage: 0 };
  }
  const safeLimit = Math.max(1, limit);
  const percentage = Math.min(100, Math.round((used / safeLimit) * 100));
  return { used, limit, percentage };
}

export async function getOrganizationUsage(
  orgId: string,
  limits: PlanLimits,
  periodStart: Date,
  periodEnd: Date
): Promise<UsageMetrics> {
  const [
    staffSeats,
    whatsappInstances,
    monthlyAiMessages,
    contacts,
    monthlyConversations,
    services,
    knowledgeItems,
    branches,
    automationRules,
    monthlyNotifications,
  ] = await Promise.all([
    getResourceUsage(orgId, "staffSeats"),
    getResourceUsage(orgId, "whatsappInstances"),
    getResourceUsage(orgId, "monthlyAiMessages", periodStart, periodEnd),
    getResourceUsage(orgId, "contacts"),
    getResourceUsage(orgId, "monthlyConversations", periodStart, periodEnd),
    getResourceUsage(orgId, "services"),
    getResourceUsage(orgId, "knowledgeItems"),
    getResourceUsage(orgId, "branches"),
    getResourceUsage(orgId, "automationRules"),
    getResourceUsage(orgId, "monthlyNotifications", periodStart, periodEnd),
  ]);

  return {
    staffSeats: calculateDetail(staffSeats, limits.staffSeats),
    whatsappInstances: calculateDetail(whatsappInstances, limits.whatsappInstances),
    monthlyAiMessages: calculateDetail(monthlyAiMessages, limits.monthlyAiMessages),
    contacts: calculateDetail(contacts, limits.contacts),
    monthlyConversations: calculateDetail(monthlyConversations, limits.monthlyConversations),
    services: calculateDetail(services, limits.services),
    knowledgeItems: calculateDetail(knowledgeItems, limits.knowledgeItems),
    branches: calculateDetail(branches, limits.branches),
    automationRules: calculateDetail(automationRules, limits.automationRules),
    monthlyNotifications: calculateDetail(monthlyNotifications, limits.monthlyNotifications),
  };
}
