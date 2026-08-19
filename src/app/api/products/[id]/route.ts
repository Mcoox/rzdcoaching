import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { saleItems: { include: { sale: { include: { customer: true } } } } },
  });

  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const product = await prisma.product.update({
    where: { id },
    data: {
      name: body.name,
      sku: body.sku,
      description: body.description,
      category: body.category,
      unitPrice: body.unitPrice !== undefined ? parseFloat(body.unitPrice) : undefined,
      quantity: body.quantity !== undefined ? parseInt(body.quantity) : undefined,
      reorderLevel: body.reorderLevel !== undefined ? parseInt(body.reorderLevel) : undefined,
      unit: body.unit,
      status: body.status,
    },
  });

  return NextResponse.json(product);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
