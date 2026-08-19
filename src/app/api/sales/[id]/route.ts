import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      customer: true,
      items: { include: { product: true } },
      invoices: true,
    },
  });

  if (!sale) return NextResponse.json({ error: "Sale not found" }, { status: 404 });
  return NextResponse.json(sale);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (body.items) {
    await prisma.saleItem.deleteMany({ where: { saleId: id } });
    const totalAmount = body.items.reduce(
      (sum: number, item: { quantity: number; unitPrice: number; discount?: number }) =>
        sum + item.quantity * item.unitPrice - (item.discount || 0),
      0
    );

    const sale = await prisma.sale.update({
      where: { id },
      data: {
        customerId: body.customerId,
        saleDate: body.saleDate ? new Date(body.saleDate) : undefined,
        status: body.status,
        totalAmount,
        notes: body.notes,
        items: {
          create: body.items.map(
            (item: { productId: string; quantity: number; unitPrice: number; discount?: number }) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: item.discount || 0,
            })
          ),
        },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });

    return NextResponse.json(sale);
  }

  const sale = await prisma.sale.update({
    where: { id },
    data: {
      status: body.status,
      notes: body.notes,
    },
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  });

  return NextResponse.json(sale);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.sale.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
