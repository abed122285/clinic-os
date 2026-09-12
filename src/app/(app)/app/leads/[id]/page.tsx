import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { EmptyState } from "@/components/ui/EmptyState";
import { contactsRepository, servicesRepository } from "@/server/data/repository";
import { getServerTranslation } from "@/lib/i18n/server";
import { Patient360Workspace } from "./Patient360Workspace";

export const metadata = { title: "Patient 360" };

export default async function PatientDetailsPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "leads.view")) {
    return redirect("/app");
  }

  const resolvedParams = await Promise.resolve(params);
  const patientData = await contactsRepository.getPatient360(session.org, resolvedParams.id);

  if (!patientData) {
    return (
      <EmptyState
        tone="restricted"
        title={t.crm.patient360.patientNotFound}
        body={t.crm.patient360.patientNotFoundBody}
        action={{ label: t.crm.patient360.backToPatients, href: "/app/leads" }}
      />
    );
  }

  const services = await servicesRepository.list(session.org);
  const canManage = can(session.role, "leads.manage");

  return (
    <Patient360Workspace
      patientData={patientData}
      services={services.filter((s) => s.status === "active")}
      canManage={canManage}
    />
  );
}
