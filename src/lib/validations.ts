import { z } from "zod";

export const preorderWhenSchema = z.enum([
  "regardless-of-stock",
  "in-stock",
  "out-of-stock",
]);

export const preorderInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  products: z.coerce.number().int().min(1, "Must cover at least 1 product"),
  preorderWhen: preorderWhenSchema,
  startsAt: z.coerce.date({ error: "Starts at is required" }),
  endsAt: z.coerce.date().nullable().optional(),
  active: z.boolean().default(true),
});

export type PreorderInput = z.infer<typeof preorderInputSchema>;

// Partial schema for PATCH (e.g. just toggling `active`)
export const preorderUpdateSchema = preorderInputSchema.partial();

export const listQuerySchema = z.object({
  filter: z.enum(["all", "active", "inactive"]).default("all"),
  sortBy: z
    .enum(["name", "createdAt", "startsAt", "endsAt"])
    .default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(8),
});
