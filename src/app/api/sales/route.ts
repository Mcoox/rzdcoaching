import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const sales = await prisma.sale.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  });

  return NextResponse.json(sales);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const items = body.items || [];
  const totalAmount = items.reduce(
    (sum: number, item: { quantity: number; unitPrice: number; discount?: number }) =>
      sum + item.quantity * item.unitPrice - (item.discount || 0),
    0
  );

  const sale = await prisma.sale.create({
    data: {
      customerId: body.customerId,
      saleDate: body.saleDate ? new Date(body.saleDate) : new Date(),
      status: body.status || "draft",
      totalAmount,
      notes: body.notes || null,
      items: {
        create: items.map((item: { productId: string; quantity: number; unitPrice: number; discount?: number }) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount || 0,
        })),
      },
    },
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  });

  return NextResponse.json(sale, { status: 201 });
}
