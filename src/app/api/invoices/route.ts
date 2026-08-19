import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateInvoiceNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const invoices = await prisma.invoice.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      items: true,
      payments: true,
      sale: true,
    },
  });

  return NextResponse.json(invoices);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const count = await prisma.invoice.count();
  const invoiceNumber = body.invoiceNumber || generateInvoiceNumber(count + 1);

  const items = body.items || [];
  const subtotal = items.reduce(
    (sum: number, item: { amount?: number; quantity: number; unitPrice: number }) =>
      sum + (item.amount ?? item.quantity * item.unitPrice),
    0
  );
  const taxRate = body.taxRate ?? 15;
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      customerId: body.customerId,
      saleId: body.saleId || null,
      issueDate: body.issueDate ? new Date(body.issueDate) : new Date(),
      dueDate: new Date(body.dueDate),
      status: body.status || "draft",
      subtotal,
      taxRate,
      taxAmount,
      total,
      notes: body.notes || null,
      items: {
        create: items.map(
          (item: { description: string; quantity: number; unitPrice: number; amount?: number }) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            amount: item.amount ?? item.quantity * item.unitPrice,
          })
        ),
      },
    },
    include: {
      customer: true,
      items: true,
    },
  });

  return NextResponse.json(invoice, { status: 201 });
}
