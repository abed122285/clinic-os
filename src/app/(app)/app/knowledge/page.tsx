import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { knowledgeRepository } from "@/server/data/repository";
import { EmptyState } from "@/components/ui/EmptyState";
import { KnowledgeManager } from "@/components/app/entities/KnowledgeManager";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Knowledge" };

export default async function KnowledgePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "knowledge.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.knowledge.accessRestrictedTitle}
        body={t.knowledge.accessRestrictedBody}
      />
    );
  }

  const items = await knowledgeRepository.list(session.org);

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.knowledge.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.knowledge.subtitle}
          </p>
        </div>
      </header>

      <div className="mt-6">
        <KnowledgeManager items={items} canManage={can(session.role, "knowledge.manage")} />
      </div>
    </div>
  );
}
