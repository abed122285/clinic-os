import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getOrganization, getUserById } from "@/server/data/seed";
import { AppFrame } from "@/components/app/AppFrame";
import type { WorkspaceUser } from "@/lib/types";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = (await getUserById(session.sub));
  if (!user) redirect("/login");

  const organization = (await getOrganization(user.organizationId));
  const workspaceUser: WorkspaceUser = {
    name: user.name,
    email: user.email,
    role: user.role,
    organizationName: organization?.name ?? "Your clinic",
    plan: organization?.plan ?? "",
  };

  return <AppFrame user={workspaceUser}>{children}</AppFrame>;
}
