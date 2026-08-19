"use client";

import { useEffect, useState } from "react";
import { Plus, Search, CreditCard } from "lucide-react";
import {
  PageHeader,
  Card,
  Button,
  StatusBadge,
  Modal,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  company: string | null;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  status: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes: string | null;
  customer: Customer;
  payments: { id: string; amount: number; paymentDate: string; method: string }[];
  items: { id: string; description: string; quantity: number; unitPrice: number; amount: number }[];
}

interface InvoiceItemForm {
  description: string;
  quantity: number;
  unitPrice: number;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [createModal, setCreateModal] = useState(false);
  const [paymentModal, setPaymentModal] = useState<Invoice | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    method: "eft",
    reference: "",
  });
  const [form, setForm] = useState({
    customerId: "",
    dueDate: "",
    notes: "",
    items: [{ description: "", quantity: 1, unitPrice: 0 }] as InvoiceItemForm[],
  });

  const fetchData = () => {
    const url = statusFilter ? `/api/invoices?status=${statusFilter}` : "/api/invoices";
    Promise.all([
      fetch(url).then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
    ]).then(([invoicesData, customersData]) => {
      setInvoices(invoicesData);
      setCustomers(customersData);
      setLoading(false);
    });
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [statusFilter]);

  const filtered = invoices.filter((inv) => {
    const q = search.toLowerCase();
    const name =
      inv.customer.company || `${inv.customer.firstName} ${inv.customer.lastName}`;
    return inv.invoiceNumber.toLowerCase().includes(q) || name.toLowerCase().includes(q);
  });

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { description: "", quantity: 1, unitPrice: 0 }],
    });
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    setForm({ ...form, items });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setCreateModal(false);
    setForm({
      customerId: "",
      dueDate: "",
      notes: "",
      items: [{ description: "", quantity: 1, unitPrice: 0 }],
    });
    fetchData();
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal) return;
    await fetch(`/api/invoices/${paymentModal.id}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paymentForm),
    });
    setPaymentModal(null);
    fetchData();
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const subtotal = form.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  const totalPaid = (inv: Invoice) => inv.payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <PageHeader
        title="Billing"
        description="Manage invoices, payments, and revenue (VAT 15%)"
        action={
          <Button onClick={() => setCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Invoice
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-sm text-gray-500">Total Invoiced</p>
          <p className="text-xl font-bold text-gray-900">
            {formatCurrency(invoices.reduce((s, i) => s + i.total, 0))}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">Collected</p>
          <p className="text-xl font-bold text-green-600">
            {formatCurrency(
              invoices.reduce((s, i) => s + totalPaid(i), 0)
            )}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">Outstanding</p>
          <p className="text-xl font-bold text-amber-600">
            {formatCurrency(
              invoices
                .filter((i) => i.status !== "paid" && i.status !== "cancelled")
                .reduce((s, i) => s + i.total - totalPaid(i), 0)
            )}
          </p>
        </Card>
      </div>

      <Card className="mb-6 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1a2744]" />
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Invoice #</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Customer</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Issue Date</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Due Date</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Total</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-6 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="px-6 py-4">
                      {invoice.customer.company ||
                        `${invoice.customer.firstName} ${invoice.customer.lastName}`}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {formatDate(invoice.dueDate)}
                    </td>
                    <td className="px-6 py-4 font-medium">
                      {formatCurrency(invoice.total)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={invoice.status} type="invoice" />
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {invoice.status === "draft" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateStatus(invoice.id, "sent")}
                        >
                          Send
                        </Button>
                      )}
                      {(invoice.status === "sent" || invoice.status === "overdue") && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setPaymentModal(invoice);
                            setPaymentForm({
                              amount: invoice.total - totalPaid(invoice),
                              method: "eft",
                              reference: "",
                            });
                          }}
                        >
                          <CreditCard className="h-3 w-3 mr-1" />
                          Pay
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Invoice">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            label="Customer"
            required
            value={form.customerId}
            onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            options={[
              { value: "", label: "Select customer..." },
              ...customers.map((c) => ({
                value: c.id,
                label: c.company || `${c.firstName} ${c.lastName}`,
              })),
            ]}
          />
          <Input
            label="Due Date"
            type="date"
            required
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Line Items</label>
              <Button type="button" variant="ghost" size="sm" onClick={addItem}>
                + Add Item
              </Button>
            </div>
            {form.items.map((item, index) => (
              <div key={index} className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                  className="col-span-3"
                />
                <Input
                  label="Qty"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value))}
                />
                <Input
                  label="Unit Price"
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, "unitPrice", parseFloat(e.target.value))}
                />
                <div className="flex items-end">
                  <p className="text-sm font-medium pb-2">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-right space-y-1 text-sm">
            <p>Subtotal: {formatCurrency(subtotal)}</p>
            <p>VAT (15%): {formatCurrency(tax)}</p>
            <p className="text-lg font-bold">Total: {formatCurrency(total)}</p>
          </div>
          <Textarea
            label="Notes"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Invoice</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!paymentModal}
        onClose={() => setPaymentModal(null)}
        title={`Record Payment — ${paymentModal?.invoiceNumber}`}
      >
        <form onSubmit={handlePayment} className="space-y-4">
          <Input
            label="Amount (ZAR)"
            type="number"
            required
            value={paymentForm.amount}
            onChange={(e) =>
              setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) })
            }
          />
          <Select
            label="Payment Method"
            value={paymentForm.method}
            onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
            options={[
              { value: "eft", label: "EFT / Bank Transfer" },
              { value: "card", label: "Credit Card" },
              { value: "cash", label: "Cash" },
              { value: "cheque", label: "Cheque" },
            ]}
          />
          <Input
            label="Reference"
            placeholder="EFT reference number"
            value={paymentForm.reference}
            onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setPaymentModal(null)}>
              Cancel
            </Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
