import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { getEffectiveSubscription } from "@/server/billing/entitlements";
import { getOrganizationUsage } from "@/server/billing/usage";
import { plansRepository } from "@/server/data/repository";
import { Badge } from "@/components/ui/Badge";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Sparkles, AlertTriangle, Clock } from "lucide-react";
import { PlanSelectButton } from "./BillingClientControls";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Subscription Management · ClinicOS" };

function formatRiyadhDate(dateStr: string | Date, locale: string): string {
  try {
    const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-GB", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(d);
  } catch {
    return String(dateStr);
  }
}

export default async function BillingPage() {
  const { t, locale, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/app/settings/billing");
  }

  if (!can(session.role, "billing.read")) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="rounded-xl border border-line bg-surface p-6 text-center">
          <h2 className="text-lg font-bold text-ink">{t.billing.accessRestrictedTitle}</h2>
          <p className="mt-2 text-sm text-muted">
            {t.billing.accessRestrictedBody}
          </p>
          <Link
            href="/app/settings"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />} {t.billing.backToSettings}
          </Link>
        </div>
      </div>
    );
  }

  const { subscription, plan, effectiveStatus } = await getEffectiveSubscription(session.org);
  const periodStart = new Date(subscription.currentPeriodStart);
  const periodEnd = new Date(subscription.currentPeriodEnd);
  const usage = await getOrganizationUsage(session.org, plan.limits, periodStart, periodEnd);
  const allPlans = await plansRepository.list();
  const canManage = can(session.role, "billing.manage");

  function getStatusBadge(status: string) {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {t.billing.statuses.active}
          </span>
        );
      case "trialing":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="h-3 w-3" />
            {t.billing.statuses.trialing}
          </span>
        );
      case "past_due":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="h-3 w-3" />
            {t.billing.statuses.pastDue}
          </span>
        );
      case "expired":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            {t.billing.statuses.expired}
          </span>
        );
      case "suspended":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-300">
            {t.billing.statuses.suspended}
          </span>
        );
      default:
        return <Badge tone="default">{status}</Badge>;
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6">
      {/* Header */}
      <div>
        <Link
          href="/app/settings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors mb-3"
        >
          {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />} {t.billing.backToSettings}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">{t.billing.title}</h1>
            <p className="mt-1 text-sm text-muted">
              {t.billing.subtitle}
            </p>
          </div>
          <div>{getStatusBadge(effectiveStatus)}</div>
        </div>
      </div>

      {/* Current Subscription Card */}
      <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-line">
          <div>
            <span className="text-xs font-medium text-muted uppercase tracking-wider">{t.billing.activePlan}</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-ink">{plan.name}</span>
              <span className="text-sm font-medium text-muted">
                {(plan.monthlyPrice / 100).toLocaleString(locale === "ar" ? "ar-SA" : "en-US")} {plan.currency} {isRtl ? "/ شهريًا" : "/ mo"}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted leading-relaxed">{plan.description}</p>
          </div>

          <div className="pt-4 md:pt-0 md:ps-6">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">{t.billing.currentPeriod}</span>
            <div className="mt-1 text-sm font-semibold text-ink" dir="ltr">
              {formatRiyadhDate(subscription.currentPeriodStart, locale)} — {formatRiyadhDate(subscription.currentPeriodEnd, locale)}
            </div>
            <p className="mt-1 text-xs text-muted">
              {isRtl ? "تجديد تلقائي في كل دورة فوترة بتوقيت الرياض." : "Renewed automatically each billing cycle in Riyadh time (Asia/Riyadh)."}
            </p>
          </div>

          <div className="pt-4 md:pt-0 md:ps-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-medium text-muted uppercase tracking-wider">{isRtl ? "طريقة الفوترة" : "Payment Mode"}</span>
              <div className="mt-1 text-sm font-semibold text-ink flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {isRtl ? "فوترة مؤسسية معتمدة / مباشر" : "Enterprise Invoicing / Direct"}
              </div>
              <p className="mt-1 text-xs text-muted">
                {isRtl ? "لتسوية الفواتير أو تعديل شروط التعاقد، يرجى التواصل مع إدارة النظام." : "Provider-agnostic billing. To settle enterprise invoices or adjust terms, contact clinic admin."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Metering Dashboard */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink">{t.billing.usageAndQuotas}</h2>
          <p className="text-xs text-muted">
            {isRtl ? "إحصاءات استهلاك الموارد مسحوبة مباشرة ومحدثة من قاعدة البيانات." : "Aggregated directly from your clinic’s live PostgreSQL database for the current billing window."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Monthly AI Messages */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-brand" /> {t.billing.messagesQuota}
              </span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.monthlyAiMessages.used.toLocaleString()} / {usage.monthlyAiMessages.limit.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usage.monthlyAiMessages.percentage >= 90
                    ? "bg-rose-500"
                    : usage.monthlyAiMessages.percentage >= 70
                    ? "bg-amber-500"
                    : "bg-brand"
                }`}
                style={{ width: `${usage.monthlyAiMessages.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.monthlyAiMessages.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "هذا الشهر" : "This month"}</span>
            </div>
          </div>

          {/* WhatsApp Instances */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{isRtl ? "أرقام واتساب" : "WhatsApp Instances"}</span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.whatsappInstances.used} / {usage.whatsappInstances.limit}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usage.whatsappInstances.percentage >= 100 ? "bg-rose-500" : "bg-emerald-500"
                }`}
                style={{ width: `${usage.whatsappInstances.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.whatsappInstances.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "خطوط نشطة" : "Active instances"}</span>
            </div>
          </div>

          {/* Staff Seats */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{t.billing.seatsQuota}</span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.staffSeats.used} / {usage.staffSeats.limit}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usage.staffSeats.percentage >= 100 ? "bg-rose-500" : "bg-navy"
                }`}
                style={{ width: `${usage.staffSeats.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.staffSeats.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "أعضاء الفريق" : "Team members"}</span>
            </div>
          </div>

          {/* Contacts / Patients */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{isRtl ? "المرضى / جهات الاتصال" : "Patients / Contacts"}</span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.contacts.used.toLocaleString()} / {usage.contacts.limit.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${usage.contacts.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.contacts.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "إجمالي السجلات" : "Total CRM records"}</span>
            </div>
          </div>

          {/* Monthly Conversations */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{isRtl ? "المحادثات الشهرية" : "Monthly Conversations"}</span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.monthlyConversations.used.toLocaleString()} / {usage.monthlyConversations.limit.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${usage.monthlyConversations.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.monthlyConversations.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "هذا الشهر" : "This month"}</span>
            </div>
          </div>

          {/* Knowledge Base */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{isRtl ? "قاعدة المعرفة" : "Knowledge Items"}</span>
              <span className="text-xs font-mono font-semibold text-ink" dir="ltr">
                {usage.knowledgeItems.used} / {usage.knowledgeItems.limit}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${usage.knowledgeItems.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted">
              <span>{usage.knowledgeItems.percentage}% {t.billing.used}</span>
              <span>{isRtl ? "مقالات نشطة" : "Active items"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Catalog / Upgrade Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink">{isRtl ? "خطط وباقات العيادة المتاحة" : "Available Clinic Plans"}</h2>
          <p className="text-xs text-muted">
            {isRtl ? "ترقية أو تغيير الباقة لتوسيع حدود الموارد وميزات الامتثال المؤسسي." : "Upgrade or switch tiers to adjust resource limits and unlock enterprise compliance capabilities."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {allPlans.map((p) => {
            const isCurrent = p.id === plan.id;
            return (
              <div
                key={p.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? "border-brand bg-brand/5 ring-1 ring-brand shadow-sm"
                    : "border-line bg-surface hover:border-ink/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">{p.name}</span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                        {isRtl ? "الحالية" : "Current"}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-xl font-extrabold text-ink">
                      {(p.monthlyPrice / 100).toLocaleString(locale === "ar" ? "ar-SA" : "en-US")}
                    </span>
                    <span className="text-xs text-muted font-medium">{p.currency} {isRtl ? "/ شهريًا" : "/ mo"}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted line-clamp-2 leading-relaxed">{p.description}</p>

                  <div className="mt-4 pt-3 border-t border-line/60 space-y-2 text-xs text-ink">
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{p.limits.monthlyAiMessages.toLocaleString()} {isRtl ? "رسالة ذكاء اصطناعي" : "AI messages"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{p.limits.whatsappInstances} {isRtl ? "رقم واتساب" : "WhatsApp instance(s)"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{p.limits.staffSeats} {isRtl ? "مقاعد للموظفين" : "staff seat(s)"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{p.limits.contacts.toLocaleString()} {isRtl ? "مريض / جهة اتصال" : "patients"}</span>
                    </div>
                    {p.features.auditLogs && (
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                        <span className="font-semibold text-brand">{isRtl ? "سجل تدقيق أمني للمؤسسات" : "Enterprise Audit Trail"}</span>
                      </div>
                    )}
                    {p.features.advancedAnalytics && (
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                        <span>{isRtl ? "تحليلات متقدمة" : "Advanced Analytics"}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-3 border-t border-line/60">
                  <PlanSelectButton plan={p} isCurrent={isCurrent} canManage={canManage} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safety & Enterprise Notice */}
      <div className="rounded-xl border border-line bg-surface/60 p-4 text-xs text-muted space-y-1">
        <p className="font-semibold text-ink">{isRtl ? "ضمان الاحتفاظ بالبيانات والاستمرارية" : "Data Retention & Safe Degradation Guarantee"}</p>
        <p>
          {isRtl
            ? "لا يقوم نظام ClinicOS أبدًا بحذف أو إخفاء سجلات المرضى أو المواعيد عند الوصول للحد الأقصى أو انتهاء الاشتراك، بل يتم الاحتفاظ بها بالكامل وتنتقل المهام بسلاسة إلى الفريق البشري."
            : "Clinic OS never deletes, archives, or hides patient records, conversations, appointments, or messages when a plan limit is reached or when a subscription expires. Writes exceeding quota are safely held and AI receptionist interactions seamlessly transition to your clinical team."}
        </p>
      </div>
    </div>
  );
}
