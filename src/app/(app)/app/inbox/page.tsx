import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { EmptyState } from "@/components/ui/EmptyState";
import { getInboxData, getConversationDetails } from "./actions";
import { InboxWorkspace } from "./InboxWorkspace";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Inbox" };

export default async function InboxPage({ searchParams }: { searchParams: { c?: string, search?: string, status?: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "inbox.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.inbox.title}
        body={t.bookings.accessRestrictedBody}
      />
    );
  }

  const { c, search, status } = searchParams;
  const conversations = await getInboxData(search, status);
  let activeDetails = null;

  if (c) {
    activeDetails = await getConversationDetails(c);
  }

  return (
    <div className="flex h-[calc(100vh-140px)] w-full overflow-hidden rounded-md border border-line bg-surface shadow-float">
      <InboxWorkspace 
        conversations={conversations || []} 
        activeDetails={activeDetails} 
        activeId={c} 
        search={search || ""} 
        statusFilter={status || "all"} 
        canReply={can(session.role, "inbox.view")}
      />
    </div>
  );
}
