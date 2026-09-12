import { subscriptionsRepository } from "@/server/data/repository";
import { getResourceUsage } from "./usage";
import { getPlanByKey } from "./plans";
import type {
  PlanFeatures,
  PlanLimits,
  PlanItem,
  SubscriptionItem,
  SubscriptionStatus,
  EntitlementCheckResult,
} from "@/lib/types";

const GRACE_PERIOD_MS = 7 * 24 * 60 * 60 * 1000; // 7 days grace for past_due

export interface EffectiveSubscriptionContext {
  subscription: SubscriptionItem;
  plan: PlanItem;
  effectiveStatus: SubscriptionStatus;
}

export function computeEffectiveStatus(
  subscription: SubscriptionItem,
  now = new Date()
): SubscriptionStatus {
  const periodEnd = new Date(subscription.currentPeriodEnd);

  switch (subscription.status) {
    case "trialing": {
      if (subscription.trialEnd && now > new Date(subscription.trialEnd)) {
        return "expired";
      }
      return "trialing";
    }

    case "canceled": {
      if (now > periodEnd) {
        return "expired";
      }
      return "active"; // Still active until period end
    }

    case "past_due": {
      if (now.getTime() - periodEnd.getTime() > GRACE_PERIOD_MS) {
        return "expired";
      }
      return "past_due";
    }

    case "active": {
      if (now > periodEnd) {
        return "expired";
      }
      return "active";
    }

    case "expired":
    case "suspended":
    default:
      return subscription.status;
  }
}

export async function getEffectiveSubscription(
  orgId: string,
  now = new Date()
): Promise<EffectiveSubscriptionContext> {
  const { subscription, plan } = await subscriptionsRepository.ensureSubscription(orgId);
  const effectiveStatus = computeEffectiveStatus(subscription, now);
  return { subscription, plan, effectiveStatus };
}

export async function canUseFeature(
  orgId: string,
  feature: keyof PlanFeatures,
  now = new Date()
): Promise<boolean> {
  const { plan, effectiveStatus } = await getEffectiveSubscription(orgId, now);

  // Expired or suspended subscriptions cannot use premium or operational features
  if (effectiveStatus === "expired" || effectiveStatus === "suspended") {
    return false;
  }

  return Boolean(plan.features[feature]);
}

export async function getLimit(
  orgId: string,
  resource: keyof PlanLimits
): Promise<number> {
  const { plan } = await getEffectiveSubscription(orgId);
  return plan.limits[resource] ?? getPlanByKey(plan.key)?.limits[resource] ?? 0;
}

function formatResourceName(resource: keyof PlanLimits): string {
  switch (resource) {
    case "staffSeats":
      return "Staff seats";
    case "whatsappInstances":
      return "WhatsApp instances";
    case "monthlyAiMessages":
      return "Monthly AI messages";
    case "contacts":
      return "Patients / Contacts";
    case "monthlyConversations":
      return "Monthly conversations";
    case "services":
      return "Active services";
    case "knowledgeItems":
      return "Knowledge base items";
    case "branches":
      return "Branches";
    case "automationRules":
      return "Automation rules";
    case "monthlyNotifications":
      return "Monthly notifications";
    default:
      return resource;
  }
}

export async function checkLimit(
  orgId: string,
  resource: keyof PlanLimits,
  requestedAmount = 1,
  now = new Date()
): Promise<EntitlementCheckResult> {
  const { subscription, plan, effectiveStatus } = await getEffectiveSubscription(orgId, now);
  const limit = plan.limits[resource] ?? getPlanByKey(plan.key)?.limits[resource] ?? 0;

  const pStart = new Date(subscription.currentPeriodStart);
  const pEnd = new Date(subscription.currentPeriodEnd);
  const currentUsage = await getResourceUsage(orgId, resource, pStart, pEnd);

  if (effectiveStatus === "expired") {
    return {
      allowed: false,
      reason: "Your clinic subscription has expired. Please renew your plan to continue creating resources.",
      currentUsage,
      limit,
      upgradeRequired: true,
    };
  }

  if (effectiveStatus === "suspended") {
    return {
      allowed: false,
      reason: "Your clinic subscription is suspended. Please contact clinic support.",
      currentUsage,
      limit,
      upgradeRequired: true,
    };
  }

  if (limit !== -1 && currentUsage + requestedAmount > limit) {
    const resName = formatResourceName(resource);
    return {
      allowed: false,
      reason: `Plan limit reached for ${resName} (${currentUsage}/${limit} on ${plan.name} plan). Upgrade your plan to expand limits.`,
      currentUsage,
      limit,
      upgradeRequired: true,
    };
  }

  return {
    allowed: true,
    currentUsage,
    limit,
    upgradeRequired: false,
  };
}
