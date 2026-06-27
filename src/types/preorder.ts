export const PREORDER_WHEN_OPTIONS = [
  { value: "regardless-of-stock", label: "regardless-of-stock" },
  { value: "in-stock", label: "in-stock" },
  { value: "out-of-stock", label: "out-of-stock" },
] as const;

export type PreorderWhen = (typeof PREORDER_WHEN_OPTIONS)[number]["value"];

export type StatusFilter = "all" | "active" | "inactive";

export const SORT_FIELDS = [
  { value: "name", label: "Name" },
  { value: "createdAt", label: "Created At" },
  { value: "startsAt", label: "Starts At" },
  { value: "endsAt", label: "Ends At" },
] as const;

export type SortField = (typeof SORT_FIELDS)[number]["value"];

export type SortOrder = "asc" | "desc";

export interface Preorder {
  id: string;
  name: string;
  products: number;
  preorderWhen: string;
  startsAt: string; // ISO string over the wire
  endsAt: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PreorderListResponse {
  data: Preorder[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface PreorderListParams {
  filter?: StatusFilter;
  sortBy?: SortField;
  order?: SortOrder;
  page?: number;
  pageSize?: number;
}
