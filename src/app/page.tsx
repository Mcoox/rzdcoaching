"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  ShoppingCart,
  FileText,
  Package,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { PageHeader, StatCard, Card, StatusBadge } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

interface DashboardData {
  stats: {
    leads: number;
    customers: number;
    sales: number;
    invoices: number;
    products: number;
    totalRevenue: number;
    pendingRevenue: number;
    paidInvoices: number;
  };
  leadByStatus: { status: string; _count: number }[];
  lowStockProducts: { id: string; name: string; sku: string; quantity: number; reorderLevel: number }[];
  recentLeads: { id: string; firstName: string; lastName: string; company: string | null; status: string; interest: string | null; createdAt: string }[];
  recentSales: { id: string; totalAmount: number; status: string; saleDate: string; customer: { firstName: string; lastName: string; company: string | null } }[];
  unpaidInvoices: { id: string; invoiceNumber: string; total: number; dueDate: string; status: string; customer: { firstName: string; lastName: string; company: string | null } }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1a2744]" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome to RZD Coaching ERP — Empower Your Business"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(data.stats.totalRevenue)}
          subtitle={`${data.stats.paidInvoices} invoices paid`}
          icon={TrendingUp}
        />
        <StatCard
          title="Active Leads"
          value={String(data.stats.leads)}
          subtitle="Potential clients"
          icon={UserPlus}
        />
        <StatCard
          title="Customers"
          value={String(data.stats.customers)}
          subtitle={`${data.stats.sales} total sales`}
          icon={Users}
        />
        <StatCard
          title="Pending Revenue"
          value={formatCurrency(data.stats.pendingRevenue)}
          subtitle={`${data.unpaidInvoices.length} unpaid invoices`}
          icon={FileText}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Lead Pipeline</h2>
            <Link href="/leads" className="text-sm text-[#1a2744] hover:underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {data.leadByStatus.map((item) => (
              <div
                key={item.status}
                className="p-4 rounded-lg bg-gray-50 border border-gray-100"
              >
                <StatusBadge status={item.status} type="lead" />
                <p className="text-2xl font-bold text-gray-900 mt-2">{item._count}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-gray-900">Low Stock Alert</h2>
          </div>
          {data.lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-500">All inventory levels are healthy</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.sku}</p>
                  </div>
                  <span className="text-sm font-bold text-amber-700">
                    {product.quantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/inventory"
            className="block text-sm text-[#1a2744] hover:underline mt-4"
          >
            Manage inventory →
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
            <Link href="/leads" className="text-sm text-[#1a2744] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {lead.firstName} {lead.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {lead.company || lead.interest || "No company"}
                  </p>
                </div>
                <StatusBadge status={lead.status} type="lead" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
            <Link href="/sales" className="text-sm text-[#1a2744] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentSales.map((sale) => (
              <div
                key={sale.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {sale.customer.company ||
                      `${sale.customer.firstName} ${sale.customer.lastName}`}
                  </p>
                  <p className="text-xs text-gray-500">{formatDate(sale.saleDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">
                    {formatCurrency(sale.totalAmount)}
                  </p>
                  <StatusBadge status={sale.status} type="sale" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
