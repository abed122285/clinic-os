"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/context";

export function BranchClientControls({ canManage }: { canManage: boolean }) {
  const router = useRouter();
  const { t, isRtl } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    city: "Riyadh",
    address: "",
    phone: "",
    timezone: "Asia/Riyadh",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || (isRtl ? "فشل إنشاء الفرع" : "Failed to create branch"));
      }

      setIsOpen(false);
      setFormData({
        name: "",
        code: "",
        city: "Riyadh",
        address: "",
        phone: "",
        timezone: "Asia/Riyadh",
      });
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : (isRtl ? "حدث خطأ غير متوقع" : "An error occurred"));
    } finally {
      setLoading(false);
    }
  };

  if (!canManage) return null;

  return (
    <div>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-navy/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy transition-colors"
      >
        <span className="text-base leading-none">+</span> {t.branches.addBranch}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl border border-line animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-semibold text-ink">{t.branches.modal.newTitle}</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted hover:text-ink text-sm font-medium"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-md bg-red-50 p-3 text-xs text-red-700 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-muted">{t.branches.modal.nameLabel} *</label>
                <input
                  type="text"
                  required
                  placeholder={t.branches.modal.namePlaceholder}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink shadow-xs focus:border-navy focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted">{t.branches.modal.codeLabel} *</label>
                <input
                  type="text"
                  required
                  placeholder={t.branches.modal.codePlaceholder}
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink uppercase tracking-wider shadow-xs focus:border-navy focus:outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted">{t.branches.modal.cityLabel}</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink shadow-xs focus:border-navy focus:outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted">{t.common.phone}</label>
                  <input
                    type="text"
                    placeholder="+966..."
                    dir="ltr"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink shadow-xs focus:border-navy focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted">{isRtl ? "العنوان بالتفصيل" : "Address"}</label>
                <input
                  type="text"
                  placeholder={isRtl ? "الشارع / الحي" : "Street / District"}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink shadow-xs focus:border-navy focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted">{isRtl ? "المنطقة الزمنية" : "Timezone"}</label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="mt-1 block w-full rounded-md border border-line px-3 py-2 text-ink shadow-xs focus:border-navy focus:outline-none text-xs"
                >
                  <option value="Asia/Riyadh">Asia/Riyadh (KSA - GMT+3)</option>
                  <option value="Asia/Dubai">Asia/Dubai (UAE - GMT+4)</option>
                  <option value="Asia/Kuwait">Asia/Kuwait (GMT+3)</option>
                </select>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md border border-line px-3.5 py-2 text-xs font-medium text-muted hover:bg-slate-50"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
                >
                  {loading ? t.common.loading : t.branches.modal.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
