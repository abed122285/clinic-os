import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import {
  getOrganization,
  getTeamMembers,
} from "@/server/data/seed";
import { can } from "@/server/auth/permissions";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionCard } from "@/components/ui/MetricCard";
import { WhatsAppIntegration } from "@/components/app/entities/WhatsAppIntegration";
import { ClinicOperationsSettings } from "@/components/app/entities/ClinicOperationsSettings";
import {
  instancesRepository,
  workingHoursRepository,
  bookingRulesRepository,
  branchesRepository,
} from "@/server/data/repository";
import { getWhatsAppProvider } from "@/server/whatsapp/provider-factory";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Settings · ClinicOS" };

export default async function SettingsPage() {
  const { t } = await getServerTranslation();
  const session = await getSession();
  if (!session) redirect("/login");

  if (!can(session.role, "settings.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.settings.accessRestrictedTitle}
        body={t.settings.accessRestrictedBody}
      />
    );
  }

  const organization = await getOrganization(session.org);
  const team = can(session.role, "team.manage")
    ? await getTeamMembers(session.org)
    : [];
  const instances = await instancesRepository.list(session.org);
  const branches = await branchesRepository.list(session.org, { isActive: true });
  const workingHours = await workingHoursRepository.list(session.org);
  const bookingRules = await bookingRulesRepository.getOrCreateDefault(session.org);
  const provider = getWhatsAppProvider();

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.settings.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.settings.subtitle}
        </p>
      </header>

      <div className="mt-7 max-w-3xl space-y-6">
        <ClinicOperationsSettings
          initialWorkingHours={workingHours}
          initialBookingRules={bookingRules}
          canManage={can(session.role, "services.manage")}
        />

        <SectionCard title={t.settings.clinicProfile}>
          <dl className="mt-4 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-sm font-medium text-muted">{t.settings.clinicName}</dt>
              <dd className="text-sm font-semibold text-ink">{organization?.name}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-sm font-medium text-muted">{t.settings.plan}</dt>
              <dd>
                <Badge>{organization?.plan} {t.settings.planSuffix}</Badge>
              </dd>
            </div>
          </dl>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            {t.settings.profileNote}
          </p>
        </SectionCard>

        <SectionCard title={t.settings.team.title}>
          {can(session.role, "team.manage") ? (
            team.length > 0 ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[420px] text-start text-sm">
                  <thead>
                    <tr className="border-b border-line text-start">
                      <th scope="col" className="pb-2.5 pe-4 text-start text-xs font-semibold uppercase tracking-wide text-muted">
                        {t.settings.team.columns.name}
                      </th>
                      <th scope="col" className="pb-2.5 pe-4 text-start text-xs font-semibold uppercase tracking-wide text-muted">
                        {t.settings.team.columns.role}
                      </th>
                      <th scope="col" className="pb-2.5 text-start text-xs font-semibold uppercase tracking-wide text-muted">
                        {t.settings.team.columns.email}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {team.map((member) => (
                      <tr key={member.email} className="border-b border-line/60 last:border-0">
                        <td className="py-3 pe-4 font-medium text-ink">{member.name}</td>
                        <td className="py-3 pe-4 capitalize text-muted">
                          {t.common.roles[member.role as keyof typeof t.common.roles] || member.role}
                        </td>
                        <td className="py-3 text-muted" dir="ltr">
                          {member.email}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  {t.settings.team.invitationsNote}
                </p>
              </div>
            ) : (
              <EmptyState
                compact
                title={t.settings.team.noMembers}
                body={t.settings.team.noMembersBody}
              />
            )
          ) : (
            <EmptyState
              tone="restricted"
              compact
              title={t.settings.team.restrictedTitle}
              body={t.settings.team.restrictedBody}
            />
          )}
        </SectionCard>

        <SectionCard title={t.whatsapp.title}>
          <WhatsAppIntegration
            providerName={provider.name}
            configured={provider.configured}
            instances={instances.map((instance) => ({
              id: instance.id,
              instanceName: instance.instanceName,
              phoneNumber: instance.phoneNumber,
              status: instance.status,
              aiEnabled: instance.aiEnabled,
              lastSyncAt: instance.lastSyncAt,
              lastConnectedAt: instance.lastConnectedAt,
              lastDisconnectedAt: instance.lastDisconnectedAt,
              errorState: instance.errorState,
              lastError: instance.lastError,
              branchId: instance.branchId,
              connectionMetadata: instance.connectionMetadata as Record<string, unknown> | null,
            }))}
            branches={branches.map((b) => ({ id: b.id, name: b.name }))}
            canManage={can(session.role, "integrations.manage")}
          />
        </SectionCard>

        {can(session.role, "billing.read") ? (
          <SectionCard title={t.billing.title}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">{t.settings.cards.billingTitle}</p>
                <p className="text-xs text-muted mt-0.5">
                  {t.settings.cards.billingDesc}
                </p>
              </div>
              <Link
                href="/app/settings/billing"
                className="inline-flex items-center justify-center rounded-md bg-navy px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors whitespace-nowrap"
              >
                {t.settings.cards.billingButton}
              </Link>
            </div>
          </SectionCard>
        ) : null}

        {can(session.role, "branches.read") ? (
          <SectionCard title={t.branches.title}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">{t.settings.cards.branchesTitle}</p>
                <p className="text-xs text-muted mt-0.5">
                  {t.settings.cards.branchesDesc}
                </p>
              </div>
              <Link
                href="/app/settings/branches"
                className="inline-flex items-center justify-center rounded-md bg-navy px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors whitespace-nowrap"
              >
                {t.settings.cards.branchesButton}
              </Link>
            </div>
          </SectionCard>
        ) : null}

        {can(session.role, "audit.read") ? (
          <SectionCard title={t.audit.title}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">{t.settings.cards.auditTitle}</p>
                <p className="text-xs text-muted mt-0.5">
                  {t.settings.cards.auditDesc}
                </p>
              </div>
              <Link
                href="/app/settings/audit"
                className="inline-flex items-center justify-center rounded-md bg-navy px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors whitespace-nowrap"
              >
                {t.settings.cards.auditButton}
              </Link>
            </div>
          </SectionCard>
        ) : null}

        {can(session.role, "automation.read") ? (
          <SectionCard title={t.automations.title}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">{t.settings.cards.automationsTitle}</p>
                <p className="text-xs text-muted mt-0.5">
                  {t.settings.cards.automationsDesc}
                </p>
              </div>
              <Link
                href="/app/settings/automations"
                className="inline-flex items-center justify-center rounded-md bg-navy px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors whitespace-nowrap"
              >
                {t.settings.cards.automationsButton}
              </Link>
            </div>
          </SectionCard>
        ) : null}
      </div>
    </div>
  );
}
