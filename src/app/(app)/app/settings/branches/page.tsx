import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { branchesRepository, branchMembershipsRepository } from "@/server/data/repository";
import { getEffectiveSubscription } from "@/server/billing/entitlements";
import { getResourceUsage } from "@/server/billing/usage";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionCard } from "@/components/ui/MetricCard";
import { BranchClientControls } from "./BranchClientControls";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Branches & Locations · ClinicOS" };

export default async function BranchesSettingsPage() {
  const { t, locale, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (!session) redirect("/login");

  if (!can(session.role, "branches.read")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.branches.accessRestrictedTitle}
        body={t.branches.accessRestrictedBody}
      />
    );
  }

  const branches = await branchesRepository.list(session.org);
  const { plan } = await getEffectiveSubscription(session.org);
  const branchCount = await getResourceUsage(session.org, "branches");

  const branchLimit = plan.limits.branches;
  const isUnlimited = branchLimit === -1;
  const canManage = can(session.role, "branches.manage");

  // Fetch member counts for each branch
  const branchesWithMembers = await Promise.all(
    branches.map(async (branch) => {
      const members = await branchMembershipsRepository.listByBranch(session.org, branch.id);
      return {
        ...branch,
        memberCount: members.length,
      };
    })
  );

  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-muted mb-2">
        <Link href="/app/settings" className="hover:text-ink transition-colors">
          {t.settings.title}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{t.branches.title}</span>
      </div>

      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.branches.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.branches.subtitle}
          </p>
        </div>

        <BranchClientControls canManage={canManage} />
      </header>

      {/* Plan Branch Quota Banner */}
      <div className="mt-6 rounded-lg border border-line bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <span className="font-semibold text-ink">
            {isRtl ? "الباقة الفعالة:" : "Active Plan:"} {plan.name}
          </span>
          <span className="text-muted ms-2">
            ({branchCount} / {isUnlimited ? t.billing.unlimited : branchLimit} {isRtl ? "فروع مهيأة" : "branches configured"})
          </span>
        </div>
        {!isUnlimited && branchCount >= branchLimit && (
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800 font-medium">
            {t.branches.quotaReached}
          </span>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {branchesWithMembers.length > 0 ? (
          branchesWithMembers.map((branch) => (
            <SectionCard key={branch.id}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-ink">{branch.name}</h3>
                    <Badge tone={branch.isActive ? "success" : "default"}>
                      {branch.isActive ? t.common.active : t.common.inactive}
                    </Badge>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                      {branch.code}
                    </span>
                  </div>

                  <p className="text-xs text-muted">
                    {[branch.address, branch.city, branch.country].filter(Boolean).join(" • ") || (isRtl ? "لم يتم تسجيل عنوان" : "No address recorded")}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted pt-2">
                    {branch.phone && (
                      <span>
                        📞 <span dir="ltr">{branch.phone}</span>
                      </span>
                    )}
                    <span>🌐 {branch.timezone}</span>
                    <span>👥 {branch.memberCount} {t.branches.membersCount}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted">
                    {isRtl ? "تاريخ الإنشاء: " : "Created "}
                    {new Date(branch.createdAt).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-GB")}
                  </span>
                </div>
              </div>
            </SectionCard>
          ))
        ) : (
          <EmptyState
            title={isRtl ? "لا توجد فروع مهيأة بعد" : "No branches configured yet"}
            body={isRtl
              ? "يعمل النظام حاليًا في النمط الافتراضي الموحد للعيادة. انقر على 'إضافة فرع' لإنشاء أول فرع لعيادتك."
              : "Clinic OS is currently operating in organization-wide default mode. Click 'Add Branch' above to set up your primary clinic site or multi-branch network."}
          />
        )}
      </div>
    </div>
  );
}
