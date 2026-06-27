import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { queryPreorders } from "@/lib/preorders";
import { listQuerySchema, preorderInputSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const searchParams = Object.fromEntries(request.nextUrl.searchParams);

  const parsed = listQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { data, pagination } = await queryPreorders(parsed.data);

  return NextResponse.json({ data, pagination });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  const parsed = preorderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid preorder data", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const preorder = await prisma.preorder.create({
    data: parsed.data,
  });

  return NextResponse.json(preorder, { status: 201 });
}
