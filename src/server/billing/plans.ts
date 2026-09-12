import type { PlanItem } from "@/lib/types";

export const DEFAULT_PLANS: Omit<PlanItem, "createdAt" | "updatedAt">[] = [
  {
    id: "plan_starter",
    key: "starter",
    name: "Starter",
    description: "Ideal for solo clinics and boutique private practices getting started with AI reception.",
    monthlyPrice: 29900, // 299 SAR (stored in cents/subunits)
    annualPrice: 299000, // 2,990 SAR/yr (2 months free)
    currency: "SAR",
    active: true,
    limits: {
      staffSeats: 2,
      whatsappInstances: 1,
      monthlyAiMessages: 500,
      contacts: 500,
      monthlyConversations: 200,
      services: 10,
      knowledgeItems: 20,
      branches: 1,
      automationRules: 3,
      monthlyNotifications: 500,
    },
    features: {
      aiReceptionist: true,
      whatsapp: true,
      analytics: true,
      advancedAnalytics: false,
      auditLogs: false,
      customRoles: false,
      prioritySupport: false,
      automations: true,
    },
  },
  {
    id: "plan_growth",
    key: "growth",
    name: "Growth",
    description: "Designed for expanding multi-doctor clinics requiring higher patient throughput and deeper analytics.",
    monthlyPrice: 59900, // 599 SAR
    annualPrice: 599000, // 5,990 SAR/yr
    currency: "SAR",
    active: true,
    limits: {
      staffSeats: 5,
      whatsappInstances: 2,
      monthlyAiMessages: 2500,
      contacts: 2500,
      monthlyConversations: 1000,
      services: 30,
      knowledgeItems: 100,
      branches: 3,
      automationRules: 10,
      monthlyNotifications: 2500,
    },
    features: {
      aiReceptionist: true,
      whatsapp: true,
      analytics: true,
      advancedAnalytics: true,
      auditLogs: false,
      customRoles: false,
      prioritySupport: false,
      automations: true,
    },
  },
  {
    id: "plan_pro",
    key: "pro",
    name: "Pro",
    description: "Comprehensive medical center suite with full compliance audit trails and high-volume AI automation.",
    monthlyPrice: 119900, // 1,199 SAR
    annualPrice: 1199000, // 11,990 SAR/yr
    currency: "SAR",
    active: true,
    limits: {
      staffSeats: 15,
      whatsappInstances: 5,
      monthlyAiMessages: 10000,
      contacts: 10000,
      monthlyConversations: 5000,
      services: 100,
      knowledgeItems: 500,
      branches: 10,
      automationRules: 50,
      monthlyNotifications: 10000,
    },
    features: {
      aiReceptionist: true,
      whatsapp: true,
      analytics: true,
      advancedAnalytics: true,
      auditLogs: true,
      customRoles: false,
      prioritySupport: true,
      automations: true,
    },
  },
  {
    id: "plan_enterprise",
    key: "enterprise",
    name: "Enterprise",
    description: "For hospital networks, polyclinics, and high-volume enterprise healthcare groups.",
    monthlyPrice: 249900, // 2,499 SAR
    annualPrice: 2499000, // 24,990 SAR/yr
    currency: "SAR",
    active: true,
    limits: {
      staffSeats: 100,
      whatsappInstances: 20,
      monthlyAiMessages: 50000,
      contacts: 100000,
      monthlyConversations: 25000,
      services: 500,
      knowledgeItems: 2000,
      branches: -1,
      automationRules: -1,
      monthlyNotifications: -1,
    },
    features: {
      aiReceptionist: true,
      whatsapp: true,
      analytics: true,
      advancedAnalytics: true,
      auditLogs: true,
      customRoles: true,
      prioritySupport: true,
      automations: true,
    },
  },
];

export function getPlanByKey(key: string) {
  const normalized = key.trim().toLowerCase();
  return DEFAULT_PLANS.find((p) => p.key === normalized || p.id === normalized || p.name.toLowerCase() === normalized) ?? DEFAULT_PLANS[0];
}
