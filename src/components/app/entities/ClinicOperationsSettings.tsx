"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Sliders, CheckCircle2, AlertCircle } from "lucide-react";
import type { ClinicWorkingHoursItem, ClinicBookingRulesItem } from "@/lib/types";
import { SectionCard } from "@/components/ui/MetricCard";
import { Input, Label, Select } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

const DAYS_OF_WEEK_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DAYS_OF_WEEK_AR = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export function ClinicOperationsSettings({
  initialWorkingHours,
  initialBookingRules,
  canManage,
}: {
  initialWorkingHours: ClinicWorkingHoursItem[];
  initialBookingRules: ClinicBookingRulesItem;
  canManage: boolean;
}) {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const daysOfWeek = isRtl ? DAYS_OF_WEEK_AR : DAYS_OF_WEEK_EN;

  // Working Hours State
  const [hours, setHours] = useState<ClinicWorkingHoursItem[]>(() => {
    // Ensure all 7 days exist
    const map = new Map(initialWorkingHours.map((h) => [h.dayOfWeek, h]));
    const list: ClinicWorkingHoursItem[] = [];
    for (let day = 0; day < 7; day++) {
      if (map.has(day)) {
        list.push(map.get(day)!);
      } else {
        list.push({
          id: `temp_${day}`,
          organizationId: initialBookingRules.organizationId,
          dayOfWeek: day,
          openTime: day === 5 ? "" : "09:00",
          closeTime: day === 5 ? "" : "21:00",
          isClosed: day === 5,
          createdAt: "",
          updatedAt: "",
        });
      }
    }
    return list;
  });

  const [rules, setRules] = useState<ClinicBookingRulesItem>(initialBookingRules);
  const [savingHours, setSavingHours] = useState(false);
  const [savingRules, setSavingRules] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  const handleHourChange = (
    index: number,
    field: "openTime" | "closeTime" | "isClosed",
    value: string | boolean
  ) => {
    setHours((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const saveWorkingHours = async () => {
    setSavingHours(true);
    setNotice(null);
    try {
      const payload = hours.map((h) => ({
        dayOfWeek: h.dayOfWeek,
        openTime: h.isClosed ? "" : h.openTime,
        closeTime: h.isClosed ? "" : h.closeTime,
        isClosed: h.isClosed,
      }));

      const res = await fetch("/api/working-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? (isRtl ? "فشل حفظ ساعات العمل." : "Failed to save working hours."));
      }

      setNotice({
        tone: "success",
        message: isRtl ? "تم تحديث ساعات العمل بنجاح." : "Working hours updated successfully.",
      });
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : (isRtl ? "فشل حفظ ساعات العمل." : "Failed to save working hours.");
      setNotice({ tone: "error", message });
    } finally {
      setSavingHours(false);
    }
  };

  const saveBookingRules = async () => {
    setSavingRules(true);
    setNotice(null);
    try {
      const payload = {
        minNoticeHours: Number(rules.minNoticeHours),
        cancellationWindowHours: Number(rules.cancellationWindowHours),
        maxAdvanceDays: Number(rules.maxAdvanceDays),
        autoConfirm: Boolean(rules.autoConfirm),
        requiresDeposit: Boolean(rules.requiresDeposit),
        depositPercentage: Number(rules.depositPercentage),
        slotIntervalMinutes: Number(rules.slotIntervalMinutes),
        timezone: rules.timezone,
      };

      const res = await fetch("/api/booking-rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? (isRtl ? "فشل حفظ قواعد الحجز." : "Failed to save booking rules."));
      }

      setNotice({
        tone: "success",
        message: isRtl ? "تم تحديث قواعد وسياسات الحجز بنجاح." : "Booking rules updated successfully.",
      });
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : (isRtl ? "فشل حفظ قواعد الحجز." : "Failed to save booking rules.");
      setNotice({ tone: "error", message });
    } finally {
      setSavingRules(false);
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-md p-3 text-sm font-medium ${
            notice.tone === "success"
              ? "border border-green-200 bg-green-50 text-green-800"
              : "border border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {notice.tone === "success" ? (
            <CheckCircle2 size={16} className="text-green-600 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-red-600 shrink-0" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      {/* Working Hours Card */}
      <SectionCard title={t.settings.workingHours.title}>
        <p className="text-xs text-muted mb-4">
          {t.settings.workingHours.subtitle}
        </p>

        <div className="space-y-3">
          {hours.map((h, i) => (
            <div
              key={h.dayOfWeek}
              className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-background/50 p-3"
            >
              <div className="w-28 font-medium text-sm text-ink">
                {daysOfWeek[h.dayOfWeek]}
              </div>

              <div className="flex items-center gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted">
                  <input
                    type="checkbox"
                    disabled={!canManage}
                    checked={h.isClosed}
                    onChange={(e) => handleHourChange(i, "isClosed", e.target.checked)}
                    className="rounded text-navy focus:ring-navy h-4 w-4"
                  />
                  {t.settings.workingHours.closed}
                </label>
              </div>

              {!h.isClosed ? (
                <div className="flex items-center gap-2" dir="ltr">
                  <input
                    type="time"
                    disabled={!canManage}
                    value={h.openTime}
                    onChange={(e) => handleHourChange(i, "openTime", e.target.value)}
                    className="rounded border border-line bg-surface px-2.5 py-1 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  <span className="text-xs text-muted">{isRtl ? "إلى" : "to"}</span>
                  <input
                    type="time"
                    disabled={!canManage}
                    value={h.closeTime}
                    onChange={(e) => handleHourChange(i, "closeTime", e.target.value)}
                    className="rounded border border-line bg-surface px-2.5 py-1 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                </div>
              ) : (
                <div className="text-xs italic text-muted">
                  {isRtl ? "العيادة مغلقة طوال اليوم" : "Clinic closed all day"}
                </div>
              )}
            </div>
          ))}
        </div>

        {canManage && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={savingHours}
              onClick={saveWorkingHours}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-navy px-4 text-xs font-semibold text-white transition-all hover:bg-navy/90 disabled:opacity-50"
            >
              <Clock size={14} />
              {savingHours ? t.settings.workingHours.saving : t.settings.workingHours.save}
            </button>
          </div>
        )}
      </SectionCard>

      {/* Booking Rules Card */}
      <SectionCard title={t.settings.bookingRules.title}>
        <p className="text-xs text-muted mb-4">
          {t.settings.bookingRules.subtitle}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="slotInterval">{t.settings.bookingRules.slotDuration}</Label>
            <Select
              id="slotInterval"
              disabled={!canManage}
              value={rules.slotIntervalMinutes}
              onChange={(e) =>
                setRules({ ...rules, slotIntervalMinutes: Number(e.target.value) })
              }
            >
              <option value={15}>{isRtl ? "15 دقيقة" : "15 minutes"}</option>
              <option value={20}>{isRtl ? "20 دقيقة" : "20 minutes"}</option>
              <option value={30}>{isRtl ? "30 دقيقة" : "30 minutes"}</option>
              <option value={45}>{isRtl ? "45 دقيقة" : "45 minutes"}</option>
              <option value={60}>{isRtl ? "60 دقيقة" : "60 minutes"}</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="minNotice">{t.settings.bookingRules.leadTime}</Label>
            <Input
              id="minNotice"
              type="number"
              disabled={!canManage}
              min={0}
              max={168}
              value={rules.minNoticeHours}
              onChange={(e) =>
                setRules({ ...rules, minNoticeHours: Number(e.target.value) })
              }
            />
          </div>

          <div>
            <Label htmlFor="cancelWindow">{t.settings.bookingRules.cancellationCutoff}</Label>
            <Input
              id="cancelWindow"
              type="number"
              disabled={!canManage}
              min={0}
              max={168}
              value={rules.cancellationWindowHours}
              onChange={(e) =>
                setRules({ ...rules, cancellationWindowHours: Number(e.target.value) })
              }
            />
          </div>

          <div>
            <Label htmlFor="maxAdvance">{t.settings.bookingRules.maxAdvance}</Label>
            <Input
              id="maxAdvance"
              type="number"
              disabled={!canManage}
              min={1}
              max={365}
              value={rules.maxAdvanceDays}
              onChange={(e) =>
                setRules({ ...rules, maxAdvanceDays: Number(e.target.value) })
              }
            />
          </div>

          <div>
            <Label htmlFor="timezone">{isRtl ? "المنطقة الزمنية للعيادة" : "Clinic timezone"}</Label>
            <Input
              id="timezone"
              type="text"
              dir="ltr"
              disabled={!canManage}
              value={rules.timezone}
              onChange={(e) => setRules({ ...rules, timezone: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="depositPercentage">{isRtl ? "نسبة العربون (%)" : "Deposit percentage (%)"}</Label>
            <Input
              id="depositPercentage"
              type="number"
              disabled={!canManage}
              min={0}
              max={100}
              value={rules.depositPercentage}
              onChange={(e) =>
                setRules({ ...rules, depositPercentage: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              disabled={!canManage}
              checked={rules.autoConfirm}
              onChange={(e) => setRules({ ...rules, autoConfirm: e.target.checked })}
              className="rounded text-navy focus:ring-navy h-4 w-4"
            />
            {t.settings.bookingRules.autoConfirm}
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              disabled={!canManage}
              checked={rules.requiresDeposit}
              onChange={(e) =>
                setRules({ ...rules, requiresDeposit: e.target.checked })
              }
              className="rounded text-navy focus:ring-navy h-4 w-4"
            />
            {isRtl ? "طلب عربون مالي للخدمات ذات القيمة العالية قبل التأكيد" : "Require deposit for high-value services before confirmation"}
          </label>
        </div>

        {canManage && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={savingRules}
              onClick={saveBookingRules}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-navy px-4 text-xs font-semibold text-white transition-all hover:bg-navy/90 disabled:opacity-50"
            >
              <Sliders size={14} />
              {savingRules ? t.settings.bookingRules.saving : t.settings.bookingRules.save}
            </button>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
