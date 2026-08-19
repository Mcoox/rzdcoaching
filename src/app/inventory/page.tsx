"use client";

import { useEffect, useState } from "react";
import { Plus, Search, AlertTriangle, Package } from "lucide-react";
import {
  PageHeader,
  Card,
  Button,
  Modal,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { formatCurrency, PRODUCT_CATEGORIES } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  category: string;
  unitPrice: number;
  quantity: number;
  reorderLevel: number;
  unit: string;
  status: string;
  _count: { saleItems: number };
}

const emptyForm = {
  name: "",
  sku: "",
  description: "",
  category: "training",
  unitPrice: "",
  quantity: "0",
  reorderLevel: "5",
  unit: "unit",
  status: "active",
};

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchProducts = () => {
    let url = "/api/products";
    const params = new URLSearchParams();
    if (categoryFilter) params.set("category", categoryFilter);
    if (showLowStock) params.set("lowStock", "true");
    if (params.toString()) url += `?${params}`;
    fetch(url)
      .then((r) => r.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    fetchProducts();
  }, [categoryFilter, showLowStock]);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.description?.toLowerCase().includes(q) ?? false)
    );
  });

  const lowStockCount = products.filter((p) => p.quantity <= p.reorderLevel).length;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description || "",
      category: product.category,
      unitPrice: String(product.unitPrice),
      quantity: String(product.quantity),
      reorderLevel: String(product.reorderLevel),
      unit: product.unit,
      status: product.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/products/${editing.id}` : "/api/products";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setModalOpen(false);
    fetchProducts();
  };

  const getCategoryLabel = (cat: string) =>
    PRODUCT_CATEGORIES.find((c) => c.value === cat)?.label || cat;

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Manage training materials, course kits, and service products"
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        }
      />

      {lowStockCount > 0 && (
        <Card className="mb-6 p-4 bg-amber-50 border-amber-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <p className="text-sm text-amber-800">
              <strong>{lowStockCount} product(s)</strong> are below reorder level and need
              restocking.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => setShowLowStock(!showLowStock)}
            >
              {showLowStock ? "Show All" : "View Low Stock"}
            </Button>
          </div>
        </Card>
      )}

      <Card className="mb-6 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1a2744]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const isLowStock = product.quantity <= product.reorderLevel;
            return (
              <Card
                key={product.id}
                className={`p-6 hover:shadow-md transition-shadow ${
                  isLowStock ? "border-amber-300" : ""
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 rounded-lg bg-[#1a2744]/5">
                    <Package className="h-5 w-5 text-[#1a2744]" />
                  </div>
                  <span className="text-xs font-mono text-gray-400">{product.sku}</span>
                </div>
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="text-xs text-[#c9a227] font-medium mt-1">
                  {getCategoryLabel(product.category)}
                </p>
                {product.description && (
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                    {product.description}
                  </p>
                )}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(product.unitPrice)}
                    </p>
                    <p className="text-xs text-gray-400">per {product.unit}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${
                        isLowStock ? "text-amber-600" : "text-gray-900"
                      }`}
                    >
                      {product.quantity}
                    </p>
                    <p className="text-xs text-gray-400">in stock</p>
                  </div>
                </div>
                {isLowStock && (
                  <div className="mt-3 flex items-center gap-1 text-xs text-amber-600">
                    <AlertTriangle className="h-3 w-3" />
                    Below reorder level ({product.reorderLevel})
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => openEdit(product)}
                >
                  Edit Product
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "Add New Product"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Product Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="SKU"
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={PRODUCT_CATEGORIES}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Unit Price (ZAR)"
              type="number"
              required
              value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
            />
            <Input
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="e.g. session, unit, programme"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantity in Stock"
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
            <Input
              label="Reorder Level"
              type="number"
              value={form.reorderLevel}
              onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Update" : "Create"} Product</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
