import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import {
  automationRulesRepository,
  branchesRepository,
} from "@/server/data/repository";
import { getEffectiveSubscription } from "@/server/billing/entitlements";
import { getResourceUsage } from "@/server/billing/usage";
import { EmptyState } from "@/components/ui/EmptyState";
import { AutomationsClient } from "./AutomationsClient";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Automations & Notifications · ClinicOS" };

export default async function AutomationsSettingsPage() {
  const { t } = await getServerTranslation();
  const session = await getSession();
  if (!session) redirect("/login");

  if (!can(session.role, "automation.read")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.automations.accessRestrictedTitle}
        body={t.automations.accessRestrictedBody}
      />
    );
  }

  const [rules, branches, { plan }] = await Promise.all([
    automationRulesRepository.list(session.org),
    branchesRepository.list(session.org),
    getEffectiveSubscription(session.org),
  ]);

  const rulesCount = await getResourceUsage(session.org, "automationRules");
  const ruleLimit = plan.limits.automationRules;
  const isUnlimited = ruleLimit === -1;
  const canManage = can(session.role, "automation.manage");

  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-muted mb-2">
        <Link href="/app/settings" className="hover:text-ink transition-colors">
          {t.settings.title}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{t.automations.title}</span>
      </div>

      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {t.automations.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {t.automations.subtitle}
        </p>
      </header>

      <AutomationsClient
        initialRules={rules}
        branches={branches}
        canManage={canManage}
        rulesQuota={{
          used: rulesCount,
          limit: ruleLimit,
          isUnlimited,
        }}
      />
    </div>
  );
}
