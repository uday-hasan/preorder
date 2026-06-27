import { prisma } from "@/lib/prisma";
import { listQuerySchema } from "@/lib/validations";
import type { PreorderListParams } from "@/types/preorder";
import type { z } from "zod";

type ValidatedListQuery = z.infer<typeof listQuerySchema>;
export async function queryPreorders({
  filter,
  sortBy,
  order,
  page,
  pageSize,
}: ValidatedListQuery) {
  const where =
    filter === "active"
      ? { active: true }
      : filter === "inactive"
        ? { active: false }
        : {};

  const [data, total] = await Promise.all([
    prisma.preorder.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.preorder.count({ where }),
  ]);

  return {
    data: data.map((p) => ({
      ...p,
      startsAt: p.startsAt.toISOString(),
      endsAt: p.endsAt ? p.endsAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
    filter,
    sortBy,
    order,
  };
}

export async function getPreorders(rawParams: PreorderListParams) {
  const validated = listQuerySchema.parse(rawParams);
  return queryPreorders(validated);
}

export async function getPreorderById(id: string) {
  return prisma.preorder.findUnique({ where: { id } });
}
