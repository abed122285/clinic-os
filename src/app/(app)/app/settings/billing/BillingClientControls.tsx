"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PlanItem } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

export function PlanSelectButton({
  plan,
  isCurrent,
  canManage,
}: {
  plan: PlanItem;
  isCurrent: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const { isRtl } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectPlan() {
    if (isCurrent || !canManage || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/billing/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || (isRtl ? "فشل تغيير الباقة." : "Failed to change plan."));
      } else {
        router.refresh();
      }
    } catch {
      setError(isRtl ? "خطأ في الشبكة. يرجى المحاولة لاحقًا." : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (isCurrent) {
    return (
      <button
        type="button"
        disabled
        className="w-full rounded-lg bg-surface py-2 text-xs font-semibold text-muted border border-line cursor-default"
      >
        {isRtl ? "الباقة الحالية" : "Current Plan"}
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSelectPlan}
        disabled={!canManage || loading}
        className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
          canManage
            ? "bg-navy text-white hover:bg-navy/90 shadow-sm"
            : "bg-surface text-muted border border-line cursor-not-allowed opacity-60"
        }`}
      >
        {loading
          ? (isRtl ? "جارٍ التبديل..." : "Switching...")
          : (isRtl ? `اختيار باقة ${plan.name}` : `Select ${plan.name}`)}
      </button>
      {error && <p className="mt-1 text-[11px] text-rose-600 font-medium">{error}</p>}
    </div>
  );
}
