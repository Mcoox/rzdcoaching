import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id } });

  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  if (lead.status === "won") {
    const existing = await prisma.customer.findUnique({ where: { leadId: id } });
    if (existing) return NextResponse.json(existing);
  }

  const customer = await prisma.customer.create({
    data: {
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      type: lead.company ? "corporate" : "individual",
      notes: lead.notes,
      leadId: lead.id,
    },
  });

  await prisma.lead.update({
    where: { id },
    data: { status: "won" },
  });

  return NextResponse.json(customer, { status: 201 });
}
