import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const upcoming = searchParams.get("upcoming");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (upcoming === "true") {
    where.scheduledAt = { gte: new Date() };
    where.status = { in: ["scheduled", "confirmed"] };
  }

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { scheduledAt: "asc" },
    include: {
      customer: true,
      lead: true,
    },
  });

  return NextResponse.json(bookings);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const booking = await prisma.booking.create({
    data: {
      customerId: body.customerId || null,
      leadId: body.leadId || null,
      title: body.title,
      type: body.type || "coaching",
      scheduledAt: new Date(body.scheduledAt),
      duration: parseInt(body.duration) || 60,
      location: body.location || "online",
      status: body.status || "scheduled",
      notes: body.notes || null,
      assignedTo: body.assignedTo || "Zoh Mashabane",
    },
    include: {
      customer: true,
      lead: true,
    },
  });

  return NextResponse.json(booking, { status: 201 });
}
