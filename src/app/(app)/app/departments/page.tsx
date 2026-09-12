import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { departmentsRepository } from "@/server/data/repository";
import { EmptyState } from "@/components/ui/EmptyState";
import { DepartmentsManager } from "@/components/app/entities/DepartmentsManager";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Departments" };

export default async function DepartmentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "departments.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.departments.accessRestrictedTitle}
        body={t.departments.accessRestrictedBody}
      />
    );
  }

  const items = await departmentsRepository.list(session.org);

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.departments.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.departments.subtitle}
        </p>
      </header>

      <div className="mt-6">
        <DepartmentsManager items={items} canManage={can(session.role, "departments.manage")} />
      </div>
    </div>
  );
}
