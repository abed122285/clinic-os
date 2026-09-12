import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { faqsRepository } from "@/server/data/repository";
import { EmptyState } from "@/components/ui/EmptyState";
import { FaqsManager } from "@/components/app/entities/FaqsManager";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "FAQs" };

export default async function FaqsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "faq.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.faqs.accessRestrictedTitle}
        body={t.faqs.accessRestrictedBody}
      />
    );
  }

  const items = await faqsRepository.list(session.org);

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.faqs.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.faqs.subtitle}
        </p>
      </header>

      <div className="mt-6">
        <FaqsManager items={items} canManage={can(session.role, "faq.manage")} />
      </div>
    </div>
  );
}
