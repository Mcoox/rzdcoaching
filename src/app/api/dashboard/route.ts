import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [
    leadCount,
    customerCount,
    saleCount,
    invoiceCount,
    productCount,
    lowStockProducts,
    recentLeads,
    recentSales,
    unpaidInvoices,
    totalRevenue,
    leadByStatus,
    upcomingBookings,
    upcomingBookingCount,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.customer.count(),
    prisma.sale.count(),
    prisma.invoice.count(),
    prisma.product.count(),
    prisma.product.findMany({ where: { status: "active" }, orderBy: { quantity: "asc" } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.sale.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { customer: true },
    }),
    prisma.invoice.findMany({
      where: { status: { in: ["sent", "overdue"] } },
      include: { customer: true },
    }),
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
    prisma.booking.findMany({
      where: {
        scheduledAt: { gte: new Date() },
        status: { in: ["scheduled", "confirmed"] },
      },
      orderBy: { scheduledAt: "asc" },
      take: 8,
      include: { customer: true, lead: true },
    }),
    prisma.booking.count({
      where: {
        scheduledAt: { gte: new Date() },
        status: { in: ["scheduled", "confirmed"] },
      },
    }),
  ]);

  const lowStockFiltered = lowStockProducts
    .filter((p) => p.quantity <= p.reorderLevel)
    .slice(0, 5);

  const paidInvoices = await prisma.invoice.count({ where: { status: "paid" } });
  const pendingRevenue = unpaidInvoices.reduce((sum, inv) => sum + inv.total, 0);

  return NextResponse.json({
    stats: {
      leads: leadCount,
      customers: customerCount,
      sales: saleCount,
      invoices: invoiceCount,
      products: productCount,
      totalRevenue: totalRevenue._sum.amount ?? 0,
      pendingRevenue,
      paidInvoices,
    },
    leadByStatus,
    lowStockProducts: lowStockFiltered,
    recentLeads,
    recentSales,
    unpaidInvoices,
    upcomingBookings,
    upcomingBookingCount: upcomingBookingCount,
  });
}
