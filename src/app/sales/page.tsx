"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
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

interface Product {
  id: string;
  name: string;
  unitPrice: number;
  sku: string;
}

interface Sale {
  id: string;
  customerId: string;
  saleDate: string;
  status: string;
  totalAmount: number;
  notes: string | null;
  customer: Customer;
  items: { id: string; quantity: number; unitPrice: number; discount: number; product: Product }[];
}

interface SaleItemForm {
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: "",
    status: "draft",
    notes: "",
    items: [{ productId: "", quantity: 1, unitPrice: 0, discount: 0 }] as SaleItemForm[],
  });

  const fetchData = () => {
    Promise.all([
      fetch("/api/sales").then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([salesData, customersData, productsData]) => {
      setSales(salesData);
      setCustomers(customersData);
      setProducts(productsData);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = sales.filter((s) => {
    const q = search.toLowerCase();
    const name = s.customer.company || `${s.customer.firstName} ${s.customer.lastName}`;
    return name.toLowerCase().includes(q);
  });

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { productId: "", quantity: 1, unitPrice: 0, discount: 0 }],
    });
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      if (product) items[index].unitPrice = product.unitPrice;
    }
    setForm({ ...form, items });
  };

  const removeItem = (index: number) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setModalOpen(false);
    setForm({
      customerId: "",
      status: "draft",
      notes: "",
      items: [{ productId: "", quantity: 1, unitPrice: 0, discount: 0 }],
    });
    fetchData();
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/sales/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const total = form.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice - item.discount,
    0
  );

  return (
    <div>
      <PageHeader
        title="Sales"
        description="Track coaching programmes, training sessions, and service sales"
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Sale
          </Button>
        }
      />

      <Card className="mb-6 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search sales by customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
          />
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
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Customer</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Items</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Amount</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-6 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">
                        {sale.customer.company ||
                          `${sale.customer.firstName} ${sale.customer.lastName}`}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(sale.saleDate)}</td>
                    <td className="px-6 py-4 text-gray-600">{sale.items.length} item(s)</td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={sale.status} type="sale" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {sale.status === "draft" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateStatus(sale.id, "confirmed")}
                        >
                          Confirm
                        </Button>
                      )}
                      {sale.status === "confirmed" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatus(sale.id, "completed")}
                        >
                          Complete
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Sale">
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Line Items</label>
              <Button type="button" variant="ghost" size="sm" onClick={addItem}>
                + Add Item
              </Button>
            </div>
            {form.items.map((item, index) => (
              <div key={index} className="p-3 border rounded-lg space-y-2">
                <Select
                  value={item.productId}
                  onChange={(e) => updateItem(index, "productId", e.target.value)}
                  options={[
                    { value: "", label: "Select product..." },
                    ...products.map((p) => ({
                      value: p.id,
                      label: `${p.name} (${formatCurrency(p.unitPrice)})`,
                    })),
                  ]}
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="Qty"
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value))}
                  />
                  <Input
                    label="Price"
                    type="number"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, "unitPrice", parseFloat(e.target.value))}
                  />
                  <Input
                    label="Discount"
                    type="number"
                    value={item.discount}
                    onChange={(e) => updateItem(index, "discount", parseFloat(e.target.value))}
                  />
                </div>
                {form.items.length > 1 && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeItem(index)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="text-right text-lg font-bold text-gray-900">
            Total: {formatCurrency(total)}
          </div>

          <Textarea
            label="Notes"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Sale</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
