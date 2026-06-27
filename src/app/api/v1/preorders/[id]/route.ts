import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { preorderUpdateSchema } from "@/lib/validations";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const preorder = await prisma.preorder.findUnique({ where: { id } });

  if (!preorder) {
    return NextResponse.json({ error: "Preorder not found" }, { status: 404 });
  }

  return NextResponse.json(preorder);
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const body = await request.json().catch(() => null);

  const parsed = preorderUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid preorder data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const preorder = await prisma.preorder.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json(preorder);
  } catch {
    return NextResponse.json({ error: "Preorder not found" }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  try {
    await prisma.preorder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Preorder not found" }, { status: 404 });
  }
}
