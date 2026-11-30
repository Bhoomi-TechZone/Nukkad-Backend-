"use client";
import { useEffect, useState, FormEvent } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Layers,
  ImagePlus,
  X,
  ChevronRight,
  Loader2,
} from "lucide-react";
import api from "@/src/lib/api";
import DataTable, { Column } from "@/src/components/DataTable";
import Modal from "@/src/components/Modal";
import { Category } from "@/src/types";
import { unwrap, fileUrl, errMsg } from "@/src/lib/unwrap";
import { confirmAction, toast, showError } from "@/src/lib/swal";

type Kind = "category" | "subcategory";

const input =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500";

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [subs, setSubs] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [subLoading, setSubLoading] = useState(false);
  const [selected, setSelected] = useState<Category | null>(null);

  const [modal, setModal] = useState<{ kind: Kind; editing: Category | null } | null>(null);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchCats = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories");
      setCats(unwrap<Category>(res, "categories"));
    } catch (err) {
      console.error(err);
      setCats([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubs = async (cat: Category) => {
    setSubLoading(true);
    try {
      const res = await api.get(`/categories/${cat._id}/subcategories`);
      setSubs(unwrap<Category>(res, "subcategories"));
    } catch (err) {
      console.error(err);
      setSubs([]);
    } finally {
      setSubLoading(false);
    }
  };

  useEffect(() => {
    fetchCats();
  }, []);

  const openModal = (kind: Kind, editing: Category | null) => {
    setModal({ kind, editing });
    setName(editing?.name ?? "");
    setFile(null);
  };

   const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      if (file) fd.append("image", file);
      if (modal.kind === "subcategory" && selected) fd.append("category", selected._id);

      const base = modal.kind === "category" ? "/categories" : "/subcategories";
      if (modal.editing) await api.put(`${base}/${modal.editing._id}`, fd);
      else await api.post(base, fd);

      toast("success", `${modal.editing ? "Updated" : "Created"} successfully`);
      setModal(null);
      await fetchCats();
      if (selected) fetchSubs(selected);
    } catch (err) {
      showError(errMsg(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (kind: Kind, c: Category) => {
    const ok = await confirmAction({
      title: `Delete "${c.name}"?`,
      text: "This action cannot be undone.",
      confirmText: "Yes, delete",
      danger: true,
    });
    if (!ok) return;

    try {
      const base = kind === "category" ? "/categories" : "/subcategories";
      await api.delete(`${base}/${c._id}`);
      if (kind === "category" && selected?._id === c._id) {
        setSelected(null);
        setSubs([]);
      }
      await fetchCats();
      if (kind === "subcategory" && selected) fetchSubs(selected);
      toast("success", `${kind === "category" ? "Category" : "Subcategory"} deleted`);
    } catch (err) {
      showError(errMsg(err, "Delete failed"));
    }
  };

  const imageCol = (c: Category) => {
    const src = fileUrl(c.image);
    return src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={c.name} className="w-10 h-10 rounded object-cover" />
    ) : (
      <span className="text-gray-400">-</span>
    );
  };

   const catColumns: Column<Category>[] = [
    {
      header: "Image",
      render: (c) => {
        const src = fileUrl(c.image);
        return src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={c.name}
            className="w-10 h-10 rounded-lg object-cover ring-1 ring-gray-100"
          />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300">
            <Layers size={16} />
          </div>
        );
      },
    },
    {
      header: "Name",
      render: (c) => <span className="font-medium text-gray-800">{c.name}</span>,
    },
    {
      header: "Actions",
      render: (c) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setSelected(c);
              fetchSubs(c);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition"
            title="View subcategories"
          >
            <Layers size={14} />
            Subcategories
            <ChevronRight size={13} />
          </button>
          <button
            onClick={() => openModal("category", c)}
            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => handleDelete("category", c)}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  const subColumns: Column<Category>[] = [
    { header: "Image", render: imageCol },
    { header: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
    {
      header: "Actions",
      render: (c) => (
        <div className="flex gap-3">
          <button onClick={() => openModal("subcategory", c)} className="text-indigo-600 hover:underline">
            Edit
          </button>
          <button onClick={() => handleDelete("subcategory", c)} className="text-red-600 hover:underline">
            Delete
          </button>
        </div>
      ),
    },
  ];

    return (
    <div className="space-y-6">
      {/* ===== Categories ===== */}
      <section className="space-y-4">
  <div className="flex justify-between items-center">
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
      <p className="text-sm text-gray-500 mt-0.5">
        {cats.length} {cats.length === 1 ? "category" : "categories"} total
      </p>
    </div>
    <button
      onClick={() => openModal("category", null)}
      className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition"
    >
      <Plus size={16} /> Add Category
    </button>
  </div>

  <DataTable
    columns={catColumns}
    data={cats}
    loading={loading}
    emptyText="No categories yet"
    emptyIcon={<Layers size={26} />}
  />
</section>

      {/* ===== Subcategories slide-over ===== */}
      {selected && (
        <>
          {/* backdrop */}
          <div
            onClick={() => {
              setSelected(null);
              setSubs([]);
            }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 animate-[fadeIn_.15s_ease-out]"
          />
          {/* panel */}
          <aside className="fixed top-0 right-0 h-full w-full sm:w-[460px] bg-white z-50 shadow-2xl flex flex-col animate-[slideIn_.2s_ease-out]">
            <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Subcategories of
                </p>
                <h2 className="text-lg font-semibold text-gray-900 truncate flex items-center gap-2">
                  <Layers size={18} className="text-indigo-600 shrink-0" />
                  {selected.name}
                </h2>
              </div>
              <button
                onClick={() => {
                  setSelected(null);
                  setSubs([]);
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-gray-100">
              <button
                onClick={() => openModal("subcategory", null)}
                className="w-full inline-flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-100 transition"
              >
                <Plus size={16} /> Add Subcategory
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {subLoading ? (
                <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                  <Loader2 size={18} className="animate-spin" /> Loading...
                </div>
              ) : subs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 mb-3">
                    <Layers size={26} />
                  </div>
                  <p className="text-sm font-medium text-gray-700">No subcategories yet</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Add your first subcategory to get started
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {subs.map((c) => {
                    const src = fileUrl(c.image);
                    return (
                      <li
                        key={c._id}
                        className="group flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition"
                      >
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={src}
                            alt={c.name}
                            className="w-11 h-11 rounded-lg object-cover ring-1 ring-gray-100"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-400">
                            <Layers size={18} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {c.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                          <button
                            onClick={() => openModal("subcategory", c)}
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-100"
                            title="Edit"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete("subcategory", c)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </>
      )}

      {/* ===== Modal (create / edit) ===== */}
      <Modal
        open={!!modal}
        title={`${modal?.editing ? "Edit" : "Add"} ${
          modal?.kind === "subcategory" ? "Subcategory" : "Category"
        }`}
        onClose={() => setModal(null)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1.5">
              Name
            </label>
            <input
              className={input}
              placeholder="e.g. Groceries"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1.5">
              Image {modal?.editing && <span className="text-gray-400 normal-case">(leave empty to keep current)</span>}
            </label>
            <label className="relative flex items-center justify-center gap-2 w-full border-2 border-dashed border-gray-200 rounded-xl py-6 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition">
              <ImagePlus size={20} className="text-indigo-500" />
              <span className="text-sm text-gray-600">
                {file ? file.name : "Click to upload image"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="hidden"
                required={!modal?.editing}
              />
            </label>
          </div>

          <button
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "Saving..." : modal?.editing ? "Update" : "Create"}
          </button>
        </form>
      </Modal>
    </div>
  );
}