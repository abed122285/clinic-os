import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { EmptyState } from "@/components/ui/EmptyState";
import { AppointmentsManager } from "@/components/app/entities/AppointmentsManager";
import { appointmentsRepository, contactsRepository, servicesRepository } from "@/server/data/repository";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Bookings" };

export default async function BookingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "bookings.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.bookings.accessRestrictedTitle}
        body={t.bookings.accessRestrictedBody}
      />
    );
  }

  const appointments = await appointmentsRepository.list(session.org);
  const enriched = await Promise.all(
    appointments.map(async (appt) => {
      const contact = await contactsRepository.get(session.org, appt.contactId);
      const service = appt.serviceId ? await servicesRepository.get(session.org, appt.serviceId) : null;
      return {
        ...appt,
        contactName: contact?.displayName || contact?.phone || t.crm.unknownPatient,
        contactPhone: contact?.phone ?? "",
        serviceNameDisplay: service?.name ?? appt.serviceName ?? "—",
      };
    })
  );

  const contacts = await contactsRepository.list(session.org);
  const services = await servicesRepository.list(session.org);

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.bookings.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.bookings.subtitle}
        </p>
      </header>
      <div className="mt-7">
        <AppointmentsManager 
          appointments={enriched} 
          canManage={can(session.role, "bookings.manage")} 
          contacts={contacts}
          services={services}
        />
      </div>
    </div>
  );
}
