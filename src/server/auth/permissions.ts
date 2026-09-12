import type { Role } from "@/lib/types";

export type Permission =
  | "dashboard.view"
  | "inbox.view"
  | "leads.view"
  | "leads.manage"
  | "bookings.view"
  | "bookings.manage"
  | "analytics.view"
  | "settings.view"
  | "team.manage"
  | "integrations.view"
  | "knowledge.view"
  | "knowledge.manage"
  | "services.view"
  | "services.manage"
  | "departments.view"
  | "departments.manage"
  | "faq.view"
  | "faq.manage"
  | "ai.view"
  | "integrations.manage"
  | "audit.read"
  | "billing.read"
  | "billing.manage"
  | "branches.read"
  | "branches.manage"
  | "automation.read"
  | "automation.manage"
  | "notification.read"
  | "notification.manage";

const VIEW_ONLY_DOMAIN: Permission[] = [
  "knowledge.view",
  "services.view",
  "departments.view",
  "faq.view",
];

const MANAGE_DOMAIN: Permission[] = [
  "knowledge.manage",
  "services.manage",
  "departments.manage",
  "faq.manage",
];

const MATRIX: Record<Role, Permission[]> = {
  owner: [
    "dashboard.view",
    "inbox.view",
    "leads.view",
    "leads.manage",
    "bookings.view",
    "bookings.manage",
    "analytics.view",
    "settings.view",
    "team.manage",
    "integrations.view",
    ...VIEW_ONLY_DOMAIN,
    ...MANAGE_DOMAIN,
    "ai.view",
    "integrations.manage",
    "audit.read",
    "billing.read",
    "billing.manage",
    "branches.read",
    "branches.manage",
    "automation.read",
    "automation.manage",
    "notification.read",
    "notification.manage",
  ],
  admin: [
    "dashboard.view",
    "inbox.view",
    "leads.view",
    "leads.manage",
    "bookings.view",
    "bookings.manage",
    "analytics.view",
    "settings.view",
    "team.manage",
    "integrations.view",
    ...VIEW_ONLY_DOMAIN,
    ...MANAGE_DOMAIN,
    "ai.view",
    "integrations.manage",
    "audit.read",
    "billing.read",
    "billing.manage",
    "branches.read",
    "branches.manage",
    "automation.read",
    "automation.manage",
    "notification.read",
    "notification.manage",
  ],
  staff: [
    "dashboard.view",
    "inbox.view",
    "leads.view",
    "leads.manage",
    "bookings.view",
    "bookings.manage",
    "settings.view",
    "integrations.view",
    ...VIEW_ONLY_DOMAIN,
    "branches.read",
    "notification.read",
    "notification.manage",
  ],
  analyst: [
    "dashboard.view",
    "inbox.view",
    "leads.view",
    "bookings.view",
    "analytics.view",
    ...VIEW_ONLY_DOMAIN,
    "branches.read",
    "automation.read",
    "notification.read",
  ],
};

export function can(role: Role, permission: Permission): boolean {
  return MATRIX[role]?.includes(permission) ?? false;
}
