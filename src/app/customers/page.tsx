"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import {
  PageHeader,
  Card,
  Button,
  Modal,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  type: string;
  industry: string | null;
  city: string | null;
  province: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  _count: { sales: number; invoices: number };
}

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  type: "individual",
  industry: "",
  address: "",
  city: "",
  province: "",
  status: "active",
  notes: "",
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchCustomers = () => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then(setCustomers)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.firstName.toLowerCase().includes(q) ||
      c.lastName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.company?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone || "",
      company: customer.company || "",
      type: customer.type,
      industry: customer.industry || "",
      address: "",
      city: customer.city || "",
      province: customer.province || "",
      status: customer.status,
      notes: customer.notes || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/customers/${editing.id}` : "/api/customers";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setModalOpen(false);
    fetchCustomers();
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Manage your client relationships and contact information"
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        }
      />

      <Card className="mb-6 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((customer) => (
            <Card key={customer.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-full bg-[#1a2744] text-white flex items-center justify-center font-bold text-lg">
                  {customer.firstName[0]}
                  {customer.lastName[0]}
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    customer.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {customer.status}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900">
                {customer.firstName} {customer.lastName}
              </h3>
              {customer.company && (
                <p className="text-sm text-[#c9a227] font-medium">{customer.company}</p>
              )}
              <p className="text-sm text-gray-500 mt-1">{customer.email}</p>
              {customer.phone && (
                <p className="text-sm text-gray-500">{customer.phone}</p>
              )}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t text-xs text-gray-500">
                <span>{customer._count.sales} sales</span>
                <span>{customer._count.invoices} invoices</span>
                <span className="capitalize">{customer.type}</span>
              </div>
              {(customer.city || customer.province) && (
                <p className="text-xs text-gray-400 mt-2">
                  {[customer.city, customer.province].filter(Boolean).join(", ")}
                </p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full"
                onClick={() => openEdit(customer)}
              >
                Edit Customer
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Customer" : "Add New Customer"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={[
                { value: "individual", label: "Individual" },
                { value: "corporate", label: "Corporate" },
              ]}
            />
            <Input
              label="Industry"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Select
              label="Province"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              options={[
                { value: "", label: "Select..." },
                { value: "Gauteng", label: "Gauteng" },
                { value: "Western Cape", label: "Western Cape" },
                { value: "KwaZulu-Natal", label: "KwaZulu-Natal" },
                { value: "Eastern Cape", label: "Eastern Cape" },
                { value: "Free State", label: "Free State" },
                { value: "Limpopo", label: "Limpopo" },
                { value: "Mpumalanga", label: "Mpumalanga" },
                { value: "North West", label: "North West" },
                { value: "Northern Cape", label: "Northern Cape" },
              ]}
            />
          </div>
          <Textarea
            label="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Update" : "Create"} Customer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
