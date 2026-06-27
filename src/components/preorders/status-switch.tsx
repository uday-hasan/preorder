"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { fetcher, ApiError } from "@/lib/fetcher";
import type { Preorder } from "@/types/preorder";

export function StatusSwitch({ preorder }: { preorder: Preorder }) {
  const router = useRouter();
  const [active, setActive] = useState(preorder.active);
  const [pending, setPending] = useState(false);

  async function handleChange(nextActive: boolean) {
    setActive(nextActive);
    setPending(true);

    try {
      await fetcher.patch(`/api/v1/preorders/${preorder.id}`, {
        active: nextActive,
      });
      toast.success(
        `"${preorder.name}" is now ${nextActive ? "active" : "inactive"}.`,
      );
      router.refresh();
    } catch (error) {
      setActive(!nextActive);
      const message =
        error instanceof ApiError ? error.message : "Failed to update status.";
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <Switch
      checked={active}
      disabled={pending}
      onCheckedChange={handleChange}
      aria-label={`Toggle status for ${preorder.name}`}
    />
  );
}
