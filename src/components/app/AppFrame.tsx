import type { ReactNode } from "react";
import { can, type Permission } from "@/server/auth/permissions";
import type { Role, WorkspaceUser } from "@/lib/types";
import { SidebarNav, type NavGroup, type NavIconKey } from "./SidebarNav";
import { Topbar } from "./Topbar";
import { LogoutButton, UserBlock, WorkspaceBrand } from "./ShellParts";

const NAV_DEFINITION: {
  href: string;
  label: string;
  iconKey: NavIconKey;
  permission: Permission;
}[] = [
  { href: "/app", label: "Overview", iconKey: "overview", permission: "dashboard.view" },
  { href: "/app/inbox", label: "Inbox", iconKey: "inbox", permission: "inbox.view" },
  { href: "/app/leads", label: "Leads", iconKey: "leads", permission: "leads.view" },
  { href: "/app/bookings", label: "Bookings", iconKey: "bookings", permission: "bookings.view" },
  { href: "/app/services", label: "Services", iconKey: "services", permission: "services.view" },
  { href: "/app/departments", label: "Departments", iconKey: "departments", permission: "departments.view" },
  { href: "/app/knowledge", label: "Knowledge", iconKey: "knowledge", permission: "knowledge.view" },
  { href: "/app/faqs", label: "FAQs", iconKey: "faqs", permission: "faq.view" },
  { href: "/app/analytics", label: "Analytics", iconKey: "analytics", permission: "analytics.view" },
  { href: "/app/settings", label: "Settings", iconKey: "settings", permission: "settings.view" },
  { href: "/app/ai", label: "AI Receptionist", iconKey: "ai", permission: "ai.view" },
];

const GROUP_LABELS: { after: string; label?: string }[] = [
  { after: "/app", label: undefined },
  { after: "/app/bookings", label: "Patient Operations" },
  { after: "/app/faqs", label: "Clinic Configuration" },
  { after: "/app/analytics", label: "Insights" },
  { after: "/app/settings", label: "Administration" },
];

function buildGroups(role: Role): NavGroup[] {
  const visible = NAV_DEFINITION.filter((entry) => can(role, entry.permission)).map(
    ({ href, label, iconKey }) => ({ href, label, iconKey })
  );
  const groups: NavGroup[] = [];
  let current: NavGroup = { items: [] };
  const orderedEndings = [...GROUP_LABELS].reverse();
  for (const item of visible) {
    const marker = orderedEndings.find((m) => m.after === item.href);
    if (marker && current.items.length > 0) {
      groups.push(current);
      current = { label: marker.label, items: [] };
    } else if (marker) {
      current.label = marker.label;
    }
    current.items.push(item);
  }
  if (current.items.length > 0) groups.push(current);
  return groups.filter((group) => group.items.length > 0 || group.label);
}

export function AppFrame({
  user,
  children,
}: {
  user: WorkspaceUser;
  children: ReactNode;
}) {
  const groups = buildGroups(user.role);

  return (
    <div className="min-h-svh bg-background">
      <div className="lg:flex">
        <aside className="fixed inset-y-0 start-0 hidden w-64 flex-col border-e border-line bg-surface lg:flex">
          <div className="flex h-14 shrink-0 items-center border-b border-line px-4 text-ink">
            <WorkspaceBrand />
          </div>
          <nav aria-label="Workspace" className="flex-1 overflow-y-auto p-3">
            <SidebarNav groups={groups} />
          </nav>
          <div className="pb-3">
            <div className="px-1 pb-1">
              <LogoutButton />
            </div>
            <UserBlock name={user.name} role={user.role} />
          </div>
        </aside>

        <div className="min-w-0 flex-1 lg:ms-64">
          <Topbar user={user} groups={groups} />
          <main
            id="main"
            className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export type { NavGroup };
