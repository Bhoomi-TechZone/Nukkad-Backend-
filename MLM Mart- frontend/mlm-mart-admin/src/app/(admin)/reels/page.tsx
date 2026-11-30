"use client";
import { useEffect, useState, FormEvent } from "react";
import { Pencil, Trash2, Play, Film, Loader2 } from "lucide-react";
import api from "@/src/lib/api";
import DataTable, { Column } from "@/src/components/DataTable";
import Modal from "@/src/components/Modal";
import Pagination from "@/src/components/Pagination";
import { Reel } from "@/src/types";
import { unwrap, pagesOf, fileUrl, nameOf, errMsg } from "@/src/lib/unwrap";
import { confirmAction, toast, showError } from "@/src/lib/swal";

export default function ReelsPage() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [editing, setEditing] = useState<Reel | null>(null);
  const [caption, setCaption] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchReels = async () => {
    setLoading(true);
    try {
      const res = await api.get("/reels", { params: { page, limit: 20 } });
      setReels(unwrap<Reel>(res, "reels"));
      setPages(pagesOf(res));
    } catch (err) {
      console.error(err);
      setReels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openEdit = (r: Reel) => {
    setEditing(r);
    setCaption(r.caption ?? "");
  };

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await api.put(`/reels/${editing._id}`, { caption });
      toast("success", "Caption updated");
      setEditing(null);
      fetchReels();
    } catch (err) {
      showError(errMsg(err, "Update failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmAction({
      title: "Delete this reel?",
      text: "This action cannot be undone.",
      confirmText: "Yes, delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/reels/${id}`);
      toast("success", "Reel deleted");
      fetchReels();
    } catch (err) {
      showError(errMsg(err, "Delete failed"));
    }
  };

      const columns: Column<Reel>[] = [
    {
      header: "Preview",
      width: "w-24",
      render: (r) => {
        const src = fileUrl(r.video) ?? r.videoUrl;
        return src ? (
          <div className="relative group">
            <video
              src={src}
              muted
              controls
              preload="metadata"
              className="w-20 h-28 rounded-lg object-cover bg-black ring-1 ring-gray-100"
            />
            <span className="pointer-events-none absolute top-1 left-1 p-1 rounded-md bg-black/50 text-white">
              <Play size={12} fill="currentColor" />
            </span>
          </div>
        ) : (
          <div className="w-20 h-28 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300">
            <Film size={22} />
          </div>
        );
      },
    },
    {
      header: "Caption",
      render: (r) => (
        <span className="line-clamp-2 max-w-xs text-gray-700">
          {r.caption || <span className="text-gray-400">No caption</span>}
        </span>
      ),
    },
    { header: "Shop", render: (r) => nameOf(r.shop) },
    {
      header: "Views",
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-800">
          {(r.views ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => openEdit(r)}
            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
            title="Edit caption"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => handleDelete(r._id)}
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
    <div className=" flex flex-col h-full min-h-[calc(100vh-140px)] space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reels</h1>
       
      </div>

      <DataTable
        columns={columns}
        data={reels}
        loading={loading}
        emptyText="No reels yet"
        emptyIcon={<Film size={26} />}
      />

      <Pagination page={page} pages={pages} onChange={setPage} />

      <Modal open={!!editing} title="Edit Caption" onClose={() => setEditing(null)}>
        <form onSubmit={handleSubmit} className="space-y-4">
                   {editing && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="w-12 h-16 rounded-lg bg-black overflow-hidden shrink-0 ring-1 ring-gray-200">
                <video
                  src={fileUrl(editing.video) ?? editing.videoUrl}
                  muted
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {nameOf(editing.shop)}
                </p>
              </div>
            </div>
          )}

          <label className="block">
            <span className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1.5">
              Caption
            </span>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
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