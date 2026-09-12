"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import type { BranchItem } from "@/lib/types";

import { useLanguage } from "@/lib/i18n/context";

export function BranchSelector() {
  const { t } = useLanguage();
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [isOrgWide, setIsOrgWide] = useState(true);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentBranchId = searchParams.get("branchId") || "all";

  useEffect(() => {
    let mounted = true;
    fetch("/api/branches")
      .then((r) => r.json())
      .then((data) => {
        if (mounted && data.ok && Array.isArray(data.branches)) {
          setBranches(data.branches);
          setIsOrgWide(Boolean(data.isOrgWide));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleBranchChange = (newBranchId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newBranchId === "all") {
      params.delete("branchId");
    } else {
      params.set("branchId", newBranchId);
    }
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`);
  };

  // Only render if branches exist
  if (loading || branches.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 ms-2">
      <span className="text-muted text-xs hidden md:inline">📍</span>
      <select
        value={currentBranchId}
        onChange={(e) => handleBranchChange(e.target.value)}
        aria-label={t.branches.filterByBranch}
        className="rounded-md border border-line bg-surface/80 px-2 py-1 text-xs font-medium text-ink shadow-2xs hover:border-navy/40 focus:border-navy focus:outline-none cursor-pointer transition-colors"
      >
        {isOrgWide && <option value="all">{t.branches.allBranches}</option>}
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {branch.code} — {branch.name}
          </option>
        ))}
      </select>
    </div>
  );
}
