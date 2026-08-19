import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const customers = await prisma.customer.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { sales: true, invoices: true } },
      lead: true,
    },
  });

  return NextResponse.json(customers);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const customer = await prisma.customer.create({
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone || null,
      company: body.company || null,
      type: body.type || "individual",
      industry: body.industry || null,
      address: body.address || null,
      city: body.city || null,
      province: body.province || null,
      status: body.status || "active",
      notes: body.notes || null,
    },
  });

  return NextResponse.json(customer, { status: 201 });
}
