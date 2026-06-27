import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PreordersTable } from "@/components/preorders/preorders-table";
import { getPreorders } from "@/lib/preorders";
import type { SortField, SortOrder, StatusFilter } from "@/types/preorder";

type SearchParams = {
  filter?: string;
  sortBy?: string;
  order?: string;
  page?: string;
};

export default async function PreordersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const result = await getPreorders({
    filter: params.filter as StatusFilter | undefined,
    sortBy: params.sortBy as SortField | undefined,
    order: params.order as SortOrder | undefined,
    page: params.page ? Number(params.page) : undefined,
  });
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 ">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Preorders</h1>
        <Button asChild>
          <Link href="/preorders/new">Create Preorder</Link>
        </Button>
      </div>

      <PreordersTable
        data={result.data}
        pagination={result.pagination}
        filter={result.filter}
        sortBy={result.sortBy}
        order={result.order}
      />
    </div>
  );
}
