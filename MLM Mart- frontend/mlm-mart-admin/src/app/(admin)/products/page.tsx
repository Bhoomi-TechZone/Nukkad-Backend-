"use client";
import { useEffect, useState, FormEvent } from "react";
import {
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Package,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import DataTable, { Column } from "@/src/components/DataTable";
import Modal from "@/src/components/Modal";
import { Product } from "@/src/types";
import api from "@/src/lib/api";
import { confirmAction, toast, showError } from "@/src/lib/swal";
import { errMsg } from "@/src/lib/unwrap";

const input =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500";

const nameOf = (v?: { name: string } | string) =>
  !v ? "-" : typeof v === "string" ? v : v.name;

// Define tabs for filtering
const tabs = ["all", "active", "hidden"] as const;
type TabType = (typeof tabs)[number];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [tab, setTab] = useState<TabType>("all");

  // Search state
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal / Edit state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ mrp: 0, sellingPrice: 0, isActive: true });
  const [saving, setSaving] = useState(false);

  // Debounce search input (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1); // Reset page on new search
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch products whenever page, searchQuery, or tab changes
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/products", {
          params: {
            page,
            limit: 20,
            sort: "newest",
            search: searchQuery || undefined,
            isActive: tab === "all" ? undefined : tab === "active",
          },
        });
        if (isMounted) {
          setProducts(data.data?.products ?? []);
          setPages(data.data?.pagination?.pages ?? 1);
        }
      } catch (err) {
        console.error("Failed to load products", err);
        if (isMounted) setProducts([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [page, searchQuery, tab]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setSearchQuery(searchInput);
      setPage(1);
    }
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      mrp: p.mrp ?? 0,
      sellingPrice: p.sellingPrice,
      isActive: p.isActive,
    });
    setOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("mrp", String(form.mrp));
      fd.append("sellingPrice", String(form.sellingPrice));
      fd.append("isActive", String(form.isActive));
      await api.put(`/products/${editing._id}`, fd);
      toast("success", "Product updated");
      setOpen(false);
      // Trigger a re-fetch by toggling a state or calling the fetch logic
      // Since we're using useEffect, we can just bump the page state temporarily or rely on a manual fetch
      // For simplicity, we'll rely on the user closing the modal and the next action.
      // However, to refresh immediately:
      setSearchQuery((prev) => prev); // This won't trigger useEffect unless value changes
      // Better: We can force a refresh by updating a dummy state or just call fetchProducts directly.
      // Since fetchProducts is inside the useEffect, let's extract it or just do this:
      setPage(1); 
    } catch (err) {
      showError(errMsg(err, "Update failed"));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: Product) => {
    try {
      const fd = new FormData();
      fd.append("isActive", String(!p.isActive));
      await api.put(`/products/${p._id}`, fd);
      toast("success", p.isActive ? "Product hidden" : "Product visible");
      // Re-fetch
      setPage(1); 
    } catch (err) {
      showError(errMsg(err, "Update failed"));
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmAction({
      title: "Delete this product?",
      text: "This action cannot be undone.",
      confirmText: "Yes, delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/products/${id}`);
      toast("success", "Product deleted");
      setPage(1);
    } catch (err) {
      showError(errMsg(err, "Delete failed"));
    }
  };

  const columns: Column<Product>[] = [
    {
      header: "Image",
      width: "w-16",
      render: (p) => {
        const src = p.images?.[0] ?? p.image;
        return src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={p.name}
            className="w-10 h-10 rounded-lg object-cover ring-1 ring-gray-100"
          />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300">
            <Package size={16} />
          </div>
        );
      },
    },
    { header: "Name", render: (p) => <span className="font-medium text-gray-800">{p.name}</span> },
    { header: "Shop", render: (p) => nameOf(p.shop) },
    { header: "Category", render: (p) => nameOf(p.category) },
    { header: "MRP", render: (p) => (p.mrp ? `₹${p.mrp}` : "-") },
    { header: "Price", render: (p) => <span className="font-medium text-gray-900">₹{p.sellingPrice}</span> },
    {
      header: "Status",
      render: (p) => (
        <span
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
            p.isActive
              ? "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200"
              : "bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              p.isActive ? "bg-green-500" : "bg-gray-400"
            }`}
          />
          {p.isActive ? "Active" : "Hidden"}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "center",
      render: (p) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => openEdit(p)}
            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => toggleActive(p)}
            className={`p-2 rounded-lg transition ${
              p.isActive
                ? "text-yellow-600 hover:bg-yellow-50"
                : "text-green-600 hover:bg-green-50"
            }`}
            title={p.isActive ? "Hide" : "Show"}
          >
            {p.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
          <button
            onClick={() => handleDelete(p._id)}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage pricing and visibility of all products
          </p>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products..."
            className="w-full sm:w-72 border border-gray-300 rounded-lg pl-9 pr-9 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchInput !== searchQuery && (
            <Loader2
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin"
            />
          )}
        </div>
      </div>

      {/* Tabs (Filter) */}
      <div className="flex flex-wrap gap-2 mb-4 shrink-0">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setPage(1);
            }}
            className={`px-4 py-1.5 rounded-full text-sm capitalize transition ${
              tab === t
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Scrollable Table Area */}
      <div className="flex-1 overflow-auto min-h-0 mb-4">
        <DataTable
          columns={columns}
          data={products}
          loading={loading}
          emptyText="No products found"
          emptyIcon={<Package size={26} />}
        />
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-end gap-3 text-sm pt-3 border-t border-gray-100 shrink-0">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={15} /> Prev
        </button>
        <span className="text-gray-500">
          Page <span className="font-medium text-gray-800">{page}</span> of{" "}
          <span className="font-medium text-gray-800">{pages}</span>
        </span>
        <button
          disabled={page >= pages}
          onClick={() => setPage((p) => p + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Next <ChevronRight size={15} />
        </button>
      </div>

      {/* Modal */}
      <Modal open={open} title="Edit Product" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {editing && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
              {(editing.images?.[0] ?? editing.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={editing.images?.[0] ?? editing.image}
                  alt={editing.name}
                  className="w-12 h-12 rounded-lg object-cover ring-1 ring-gray-100"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-gray-300">
                  <Package size={20} />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {editing.name}
                </p>
                <p className="text-xs text-gray-400">{nameOf(editing.shop)}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              <span className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1.5">
                MRP
              </span>
              <input
                className={input}
                type="number"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
              />
            </label>
            <label className="text-sm">
              <span className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1.5">
                Selling price
              </span>
              <input
                className={input}
                type="number"
                value={form.sellingPrice}
                onChange={(e) =>
                  setForm({ ...form, sellingPrice: Number(e.target.value) })
                }
                required
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            Visible to customers (active)
          </label>

          <button
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "Saving..." : "Update"}
          </button>
        </form>
      </Modal>
    </div>
  );
}