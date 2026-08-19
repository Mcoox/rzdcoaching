import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const lowStock = searchParams.get("lowStock");

  let products = await prisma.product.findMany({
    where: category ? { category } : undefined,
    orderBy: { name: "asc" },
    include: { _count: { select: { saleItems: true } } },
  });

  if (lowStock === "true") {
    products = products.filter((p) => p.quantity <= p.reorderLevel);
  }

  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const product = await prisma.product.create({
    data: {
      name: body.name,
      sku: body.sku,
      description: body.description || null,
      category: body.category || "training",
      unitPrice: parseFloat(body.unitPrice),
      quantity: parseInt(body.quantity) || 0,
      reorderLevel: parseInt(body.reorderLevel) || 5,
      unit: body.unit || "unit",
      status: body.status || "active",
    },
  });

  return NextResponse.json(product, { status: 201 });
}
