import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { departmentsRepository, servicesRepository } from "@/server/data/repository";
import { EmptyState } from "@/components/ui/EmptyState";
import { ServicesManager } from "@/components/app/entities/ServicesManager";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "services.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.services.accessRestrictedTitle}
        body={t.services.accessRestrictedBody}
      />
    );
  }

  const items = await servicesRepository.list(session.org);
  const departments = await departmentsRepository.list(session.org);

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.services.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.services.subtitle}
        </p>
      </header>

      <div className="mt-6">
        <ServicesManager
          items={items}
          departments={departments}
          canManage={can(session.role, "services.manage")}
        />
      </div>
    </div>
  );
}
