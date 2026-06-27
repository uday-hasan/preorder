"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { StatusFilter } from "@/types/preorder";

const TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function FilterTabs({ active }: { active: StatusFilter }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setFilter(filter: StatusFilter) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("filter", filter);
    params.set("page", "1");
    router.push(`/preorders?${params.toString()}`);
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-md bg-neutral-100 p-1">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => setFilter(tab.value)}
          className={cn(
            "rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
            active === tab.value
              ? "bg-white text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
