import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const payment = await prisma.payment.create({
    data: {
      invoiceId: id,
      amount: body.amount,
      paymentDate: body.paymentDate ? new Date(body.paymentDate) : new Date(),
      method: body.method || "eft",
      reference: body.reference || null,
      notes: body.notes || null,
    },
  });

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { payments: true },
  });

  if (invoice) {
    const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    if (totalPaid >= invoice.total) {
      await prisma.invoice.update({
        where: { id },
        data: { status: "paid" },
      });
    }
  }

  return NextResponse.json(payment, { status: 201 });
}
