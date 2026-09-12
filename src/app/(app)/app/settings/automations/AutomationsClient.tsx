"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { SectionCard } from "@/components/ui/MetricCard";
import { Plus, Trash2, Power, AlertCircle, Clock, Zap } from "lucide-react";
import {
  AutomationRuleItem,
  BranchItem,
  TriggerType,
  AutomationCondition,
  AutomationAction,
} from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

interface AutomationsClientProps {
  initialRules: AutomationRuleItem[];
  branches: BranchItem[];
  canManage: boolean;
  rulesQuota: {
    used: number;
    limit: number;
    isUnlimited: boolean;
  };
}

const TRIGGER_LABELS_AR: Partial<Record<TriggerType, string>> = {
  APPOINTMENT_BOOKED: "حجز موعد جديد",
  APPOINTMENT_CONFIRMED: "تأكيد موعد",
  APPOINTMENT_CANCELLED: "إلغاء موعد",
  APPOINTMENT_RESCHEDULED: "إعادة جدولة موعد",
  APPOINTMENT_COMPLETED: "اكتمال الموعد",
  HUMAN_HANDOFF_REQUESTED: "طلب تحويل لموظف",
  NEW_LEAD_CAPTURED: "عميل محتمل جديد",
  TIME_BEFORE_APPOINTMENT: "قبل وقت الموعد المحدد",
  TIME_AFTER_APPOINTMENT: "بعد وقت الموعد المحدد",
};

const TRIGGER_LABELS_EN: Partial<Record<TriggerType, string>> = {
  APPOINTMENT_BOOKED: "Appointment Booked",
  APPOINTMENT_CONFIRMED: "Appointment Confirmed",
  APPOINTMENT_CANCELLED: "Appointment Cancelled",
  APPOINTMENT_RESCHEDULED: "Appointment Rescheduled",
  APPOINTMENT_COMPLETED: "Appointment Completed",
  HUMAN_HANDOFF_REQUESTED: "Human Handoff Requested",
  NEW_LEAD_CAPTURED: "New Lead Captured",
  TIME_BEFORE_APPOINTMENT: "Time Before Appointment",
  TIME_AFTER_APPOINTMENT: "Time After Appointment",
};

export function AutomationsClient({
  initialRules,
  branches,
  canManage,
  rulesQuota,
}: AutomationsClientProps) {
  const { t, isRtl } = useLanguage();
  const [rules, setRules] = useState<AutomationRuleItem[]>(initialRules);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const triggerLabels = isRtl ? TRIGGER_LABELS_AR : TRIGGER_LABELS_EN;

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [triggerType, setTriggerType] = useState<TriggerType>("APPOINTMENT_BOOKED");
  const [branchId, setBranchId] = useState<string>("");
  const [conditions, setConditions] = useState<AutomationCondition[]>([]);
  const [actions, setActions] = useState<AutomationAction[]>([
    {
      type: "SEND_WHATSAPP",
      channel: "whatsapp",
      delayMinutes: 0,
      customMessage: "",
    },
  ]);

  const handleToggleActive = async (rule: AutomationRuleItem) => {
    if (!canManage) return;
    try {
      const res = await fetch(`/api/automations/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !rule.isActive }),
      });
      if (res.ok) {
        const data = await res.json();
        setRules((prev) => prev.map((r) => (r.id === rule.id ? data.rule : r)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!canManage) return;
    if (!confirm(isRtl ? "هل أنت متأكد من رغبتك في حذف قاعدة الأتمتة هذه؟" : "Are you sure you want to delete this automation rule?")) return;
    try {
      const res = await fetch(`/api/automations/${ruleId}`, { method: "DELETE" });
      if (res.ok) {
        setRules((prev) => prev.filter((r) => r.id !== ruleId));
      }
    } catch {
      // ignore
    }
  };

  const handleAddCondition = () => {
    setConditions((prev) => [
      ...prev,
      { field: "source", operator: "equals", value: "dashboard" },
    ]);
  };

  const handleRemoveCondition = (index: number) => {
    setConditions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddAction = () => {
    setActions((prev) => [
      ...prev,
      {
        type: "SEND_WHATSAPP",
        channel: "whatsapp",
        delayMinutes: 0,
        customMessage: "",
      },
    ]);
  };

  const handleRemoveAction = (index: number) => {
    setActions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(isRtl ? "اسم القاعدة مطلوب" : "Rule name is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          triggerType,
          branchId: branchId || null,
          conditions,
          actions,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isRtl ? "فشل إنشاء القاعدة" : "Failed to create rule"));
        return;
      }

      setRules((prev) => [data.rule, ...prev]);
      setModalOpen(false);
      // Reset form
      setName("");
      setDescription("");
      setConditions([]);
      setActions([
        {
          type: "SEND_WHATSAPP",
          channel: "whatsapp",
          delayMinutes: 0,
          customMessage: "",
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : (isRtl ? "حدث خطأ غير متوقع" : "An unexpected error occurred"));
    } finally {
      setLoading(false);
    }
  };

  const isLimitReached = !rulesQuota.isUnlimited && rulesQuota.used >= rulesQuota.limit;

  return (
    <div>
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-ink">{t.automations.rulesList}</h2>
          <p className="text-xs text-muted">
            {t.automations.subtitle}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={isLimitReached}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={15} />
            <span>{t.automations.addRule}</span>
          </button>
        )}
      </div>

      {/* Quota Banner */}
      <div className="mt-4 rounded-lg border border-line bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-indigo-600" />
          <span className="font-semibold text-ink">{isRtl ? "حصة القواعد النشطة:" : "Active Rules Quota:"}</span>
          <span className="text-muted">
            {rulesQuota.used} / {rulesQuota.isUnlimited ? t.billing.unlimited : rulesQuota.limit} {isRtl ? "مستخدمة" : "used"}
          </span>
        </div>
        {isLimitReached && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
            <AlertCircle size={12} />
            {t.automations.quotaBanner}
          </span>
        )}
      </div>

      {/* Rules List */}
      <div className="mt-6 space-y-3">
        {rules.length === 0 ? (
          <div className="rounded-lg border border-line bg-surface p-8 text-center text-xs text-muted">
            {t.automations.noRulesBody}
          </div>
        ) : (
          rules.map((rule) => {
            const branch = branches.find((b) => b.id === rule.branchId);
            return (
              <SectionCard key={rule.id}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-ink">{rule.name}</h3>
                      <Badge tone={rule.isActive ? "success" : "default"}>
                        {rule.isActive ? t.automations.statusActive : t.automations.statusInactive}
                      </Badge>
                      <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                        {triggerLabels[rule.triggerType] || rule.triggerType}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                        {branch ? `${isRtl ? "الفرع:" : "Branch:"} ${branch.name}` : (isRtl ? "كافة الفروع" : "All Branches")}
                      </span>
                    </div>

                    {rule.description && (
                      <p className="text-xs text-muted mt-1">{rule.description}</p>
                    )}

                    <div className="mt-2 flex items-center gap-4 text-xs text-muted">
                      <span>{isRtl ? "الشروط:" : "Conditions:"} {rule.conditions?.length || 0}</span>
                      <span>•</span>
                      <span>{isRtl ? "الإجراءات:" : "Actions:"} {rule.actions?.length || 0}</span>
                      <span>•</span>
                      <span>
                        {isRtl ? "تاريخ الإنشاء: " : "Created: "}
                        {new Date(rule.createdAt).toLocaleDateString(isRtl ? "ar-SA" : "en-GB")}
                      </span>
                    </div>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(rule)}
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium border transition-colors ${
                          rule.isActive
                            ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            : "border-line text-muted hover:bg-slate-50"
                        }`}
                      >
                        <Power size={13} />
                        <span>{rule.isActive ? (isRtl ? "تعطيل" : "Disable") : (isRtl ? "تفعيل" : "Enable")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-1.5 rounded text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                        title={t.common.delete}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </SectionCard>
            );
          })
        )}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg border border-line bg-surface p-5 shadow-lift">
            <h3 className="text-base font-bold text-ink">{isRtl ? "قاعدة أتمتة جديدة" : "New Automation Rule"}</h3>
            <p className="text-xs text-muted mt-0.5">
              {isRtl ? "حدد الحدث المحفز، الشروط الاختيارية، والإجراءات المنفذة تلقائيًا." : "Define triggers, optional conditions, and automated actions."}
            </p>

            {error && (
              <div className="mt-3 rounded-md bg-red-50 p-2.5 text-xs text-red-700 flex items-center gap-1.5">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateRule} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-ink mb-1">
                  {isRtl ? "اسم القاعدة *" : "Rule Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isRtl ? "مثال: إشعار تأكيد الموعد عبر واتساب" : "e.g., Booking Confirmation SMS & WhatsApp"}
                  className="w-full rounded border border-line px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink mb-1">
                  {t.common.description}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isRtl ? "مثال: إرسال تفاصيل الموعد تلقائيًا للمريض عند التأكيد" : "e.g., Automatically confirms appointment bookings"}
                  className="w-full rounded border border-line px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink mb-1">
                    {t.automations.trigger}
                  </label>
                  <select
                    value={triggerType}
                    onChange={(e) => setTriggerType(e.target.value as TriggerType)}
                    className="w-full rounded border border-line px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
                  >
                    {Object.entries(triggerLabels).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-ink mb-1">
                    {isRtl ? "نطاق الفرع" : "Branch Scope"}
                  </label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full rounded border border-line px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
                  >
                    <option value="">{isRtl ? "كافة الفروع (على مستوى العيادة)" : "All Branches (Org-wide)"}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conditions */}
              <div className="border-t border-line pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-ink">
                    {isRtl ? "الشروط (تصفية اختيارية)" : "Conditions (Optional Filters)"}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddCondition}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    {isRtl ? "+ إضافة شرط" : "+ Add Condition"}
                  </button>
                </div>

                {conditions.map((cond, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={cond.field}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConditions((prev) =>
                          prev.map((c, idx) => (idx === i ? { ...c, field: val } : c))
                        );
                      }}
                      placeholder={isRtl ? "الحقل (مثل source)" : "Field (e.g. source)"}
                      className="w-1/3 rounded border border-line px-2 py-1 text-xs"
                    />
                    <select
                      value={cond.operator}
                      onChange={(e) => {
                        const val = e.target.value as AutomationCondition["operator"];
                        setConditions((prev) =>
                          prev.map((c, idx) => (idx === i ? { ...c, operator: val } : c))
                        );
                      }}
                      className="w-1/3 rounded border border-line px-2 py-1 text-xs"
                    >
                      <option value="equals">{isRtl ? "يساوي" : "Equals"}</option>
                      <option value="not_equals">{isRtl ? "لا يساوي" : "Not Equals"}</option>
                      <option value="contains">{isRtl ? "يحتوي على" : "Contains"}</option>
                      <option value="greater_than">{isRtl ? "أكبر من" : "Greater Than"}</option>
                      <option value="less_than">{isRtl ? "أصغر من" : "Less Than"}</option>
                    </select>
                    <input
                      type="text"
                      value={String(cond.value || "")}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConditions((prev) =>
                          prev.map((c, idx) => (idx === i ? { ...c, value: val } : c))
                        );
                      }}
                      placeholder={isRtl ? "القيمة" : "Value"}
                      className="w-1/3 rounded border border-line px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveCondition(i)}
                      className="text-muted hover:text-red-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="border-t border-line pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-ink">{isRtl ? "الإجراءات المنفذة" : "Actions to Execute"}</span>
                  <button
                    type="button"
                    onClick={handleAddAction}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    {isRtl ? "+ إضافة إجراء" : "+ Add Action"}
                  </button>
                </div>

                {actions.map((act, i) => (
                  <div
                    key={i}
                    className="p-3 rounded border border-line bg-slate-50/50 mb-2 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <select
                          value={act.type}
                          onChange={(e) => {
                            const val = e.target.value as AutomationAction["type"];
                            setActions((prev) =>
                              prev.map((a, idx) => (idx === i ? { ...a, type: val } : a))
                            );
                          }}
                          className="rounded border border-line px-2 py-1 text-xs font-medium"
                        >
                          <option value="SEND_WHATSAPP">{t.automations.actionsList.sendWhatsappMessage}</option>
                          <option value="SCHEDULE_NOTIFICATION">
                            {isRtl ? "جدولة إشعار لاحق" : "Schedule Delayed Notification"}
                          </option>
                          <option value="CREATE_INTERNAL_NOTIFICATION">
                            {t.automations.actionsList.notifyStaff}
                          </option>
                        </select>
                        <div className="flex items-center gap-1 text-muted text-[11px]">
                          <Clock size={12} />
                          <span>{isRtl ? "تأخير:" : "Delay:"}</span>
                          <input
                            type="number"
                            min="0"
                            value={act.delayMinutes || 0}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10) || 0;
                              setActions((prev) =>
                                prev.map((a, idx) =>
                                  idx === i ? { ...a, delayMinutes: val } : a
                                )
                              );
                            }}
                            className="w-14 rounded border border-line px-1 py-0.5 text-xs"
                          />
                          <span>{isRtl ? "دقيقة" : "min"}</span>
                        </div>
                      </div>
                      {actions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAction(i)}
                          className="text-muted hover:text-red-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={act.customMessage || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setActions((prev) =>
                            prev.map((a, idx) =>
                              idx === i ? { ...a, customMessage: val } : a
                            )
                          );
                        }}
                        placeholder={isRtl ? "نص مخصص (اتركه فارغًا لاستخدام القالب الافتراضي، يدعم {{patientName}} و {{appointmentTime}})" : "Custom message (leave empty to use default template, supports {{patientName}}, {{appointmentTime}})"}
                        className="w-full rounded border border-line px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded px-3 py-1.5 text-xs text-muted hover:text-ink transition-colors"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 transition-colors disabled:opacity-50"
                >
                  {loading ? t.common.saving : (isRtl ? "حفظ القاعدة" : "Save Rule")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
