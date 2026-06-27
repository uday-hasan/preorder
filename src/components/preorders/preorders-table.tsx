"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FilterTabs } from "@/components/preorders/filter-tabs";
import { SortMenu } from "@/components/preorders/sort-menu";
import { PaginationControls } from "@/components/preorders/pagination-controls";
import { StatusSwitch } from "@/components/preorders/status-switch";
import { DeletePreorderButton } from "@/components/preorders/delete-preorder-button";
import { formatDateTime } from "@/lib/format";
import type {
  Preorder,
  SortField,
  SortOrder,
  StatusFilter,
} from "@/types/preorder";

interface PreordersTableProps {
  data: Preorder[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  filter: StatusFilter;
  sortBy: SortField;
  order: SortOrder;
}

export function PreordersTable({
  data,
  pagination,
  filter,
  sortBy,
  order,
}: PreordersTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = data.length > 0 && selected.size === data.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(data.map((p) => p.id)));
  }

  function toggleRow(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="rounded-lg border bg-white">
      <div className="flex items-center justify-between px-4 py-3">
        <FilterTabs active={filter} />
        <SortMenu sortBy={sortBy} order={order} />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAll}
                aria-label="Select all preorders"
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Products</TableHead>
            <TableHead>Preorder when</TableHead>
            <TableHead>Starts at</TableHead>
            <TableHead>Ends at</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                No preorders found.
              </TableCell>
            </TableRow>
          ) : (
            data.map((preorder) => (
              <TableRow key={preorder.id}>
                <TableCell>
                  <Checkbox
                    checked={selected.has(preorder.id)}
                    onCheckedChange={() => toggleRow(preorder.id)}
                    aria-label={`Select ${preorder.name}`}
                  />
                </TableCell>
                <TableCell className="font-semibold">{preorder.name}</TableCell>
                <TableCell>{preorder.products}</TableCell>
                <TableCell className="text-muted-foreground">
                  {preorder.preorderWhen}
                </TableCell>
                <TableCell>{formatDateTime(preorder.startsAt)}</TableCell>
                <TableCell>{formatDateTime(preorder.endsAt)}</TableCell>
                <TableCell>
                  <StatusSwitch preorder={preorder} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="icon" asChild>
                      <Link
                        href={`/preorders/${preorder.id}/edit`}
                        aria-label={`Edit ${preorder.name}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                    <DeletePreorderButton preorder={preorder} />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <PaginationControls
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
      />
    </div>
  );
}
