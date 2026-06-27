"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetcher, ApiError } from "@/lib/fetcher";
import { toDatetimeInputValue } from "@/lib/format";
import { PREORDER_WHEN_OPTIONS, type Preorder, type PreorderWhen } from "@/types/preorder";

interface PreorderFormProps {
  mode: "create" | "edit";
  preorderId?: string;
  initialData?: Preorder;
}

export function PreorderForm({ mode, preorderId, initialData }: PreorderFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState(initialData?.name ?? "");
  const [products, setProducts] = useState(initialData?.products ?? 1);
  const [preorderWhen, setPreorderWhen] = useState<PreorderWhen>(
    (initialData?.preorderWhen as PreorderWhen) ?? "regardless-of-stock"
  );
  const [startsAt, setStartsAt] = useState(
    toDatetimeInputValue(initialData?.startsAt) ||
      toDatetimeInputValue(new Date())
  );
  const [endsAt, setEndsAt] = useState(toDatetimeInputValue(initialData?.endsAt));
  const [active, setActive] = useState(initialData?.active ?? true);

  function goToList() {
    router.push("/preorders");
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }
    if (!startsAt) {
      toast.error("Starts at is required.");
      return;
    }

    setSubmitting(true);

    const payload = {
      name: name.trim(),
      products,
      preorderWhen,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      active,
    };

    try {
      if (mode === "create") {
        await fetcher.post("/api/v1/preorders", payload);
        toast.success("Preorder created.");
      } else {
        await fetcher.patch(`/api/v1/preorders/${preorderId}`, payload);
        toast.success("Preorder updated.");
      }
      router.push("/preorders");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to save preorder.";
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="outline" onClick={goToList} disabled={submitting}>
          <ChevronLeft className="size-4" />
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={goToList} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            Save changes
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-5">
          <h2 className="text-base font-semibold">Preorder details</h2>
          <p className="text-sm text-muted-foreground">
            These values appear in the preorders list.
          </p>
        </div>

        <FormRow
          label="Name"
          required
          description="A label to recognize this preorder by."
        >
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Multi variant 3"
          />
        </FormRow>

        <FormRow
          label="Products"
          description="Number of products covered by this preorder."
        >
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={1}
              value={products}
              onChange={(e) => setProducts(Number(e.target.value) || 1)}
              className="w-28"
            />
            <span className="text-sm text-muted-foreground">product(s)</span>
          </div>
        </FormRow>

        <FormRow
          label="Preorder when"
          description="When customers are allowed to preorder."
        >
          <Select
            value={preorderWhen}
            onValueChange={(value) => setPreorderWhen(value as PreorderWhen)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PREORDER_WHEN_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormRow>

        <FormRow label="Starts at" description="When the preorder window opens.">
          <Input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </FormRow>

        <FormRow label="Ends at" description="Leave empty for no end date.">
          <Input
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </FormRow>

        <div className="flex items-start gap-4 px-6 py-5">
          <div className="w-48 shrink-0">
            <p className="text-sm font-semibold">Status</p>
            <p className="text-sm text-muted-foreground">
              Active preorders are visible to customers.
            </p>
          </div>
          <div className="flex items-center gap-2 pt-0.5">
            <Switch checked={active} onCheckedChange={setActive} />
            <span className="text-sm text-muted-foreground">Active</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t px-6 py-4">
          <Button variant="outline" onClick={goToList} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}

function FormRow({
  label,
  description,
  required,
  children,
}: {
  label: string;
  description: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 border-b px-6 py-5 last:border-b-0">
      <div className="w-48 shrink-0">
        <p className="text-sm font-semibold">
          {label}
          {required && <span className="text-destructive"> *</span>}
        </p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="max-w-md flex-1">{children}</div>
    </div>
  );
}
