"use client";
import { useEffect, useMemo, useState, ReactNode } from "react";
import { Store, User, Phone, Mail, MessageCircle, MapPin, Clock } from "lucide-react";
import api from "@/src/lib/api";
import DataTable, { Column } from "@/src/components/DataTable";
import Modal from "@/src/components/Modal";
import { ShopItem } from "@/src/types";
import { confirmAction, toast, showError } from "@/src/lib/swal";
import { errMsg } from "@/src/lib/unwrap";

type Status = ShopItem["status"];

const STATUSES: Status[] = ["pending", "active", "rejected", "blocked"];
const tabs = ["all", ...STATUSES] as const;
const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const statusBadge: Record<Status, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  active: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  blocked: "bg-gray-200 text-gray-700",
};

const rowActions: Record<Status, { label: string; to: Status; cls: string }[]> = {
  pending: [
    { label: "Approve", to: "active", cls: "text-green-600" },
    { label: "Reject", to: "rejected", cls: "text-red-600" },
  ],
  active: [{ label: "Block", to: "blocked", cls: "text-red-600" }],
  rejected: [{ label: "Approve", to: "active", cls: "text-green-600" }],
  blocked: [{ label: "Unblock", to: "active", cls: "text-green-600" }],
};

const dialog: Record<Status, { title: string; confirm: string; danger: boolean }> = {
  active: { title: "Approve shop?", confirm: "Yes, approve", danger: false },
  rejected: { title: "Reject shop?", confirm: "Yes, reject", danger: true },
  blocked: { title: "Block shop?", confirm: "Yes, block", danger: true },
  pending: { title: "Mark as pending?", confirm: "Yes", danger: false },
};

const InfoRow = ({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 p-2 rounded-lg bg-gray-100 text-gray-500">{icon}</div>
    <div className="min-w-0">
      <p className="text-xs text-gray-400">{label}</p>
      <div className="text-sm text-gray-800 break-words">{children}</div>
    </div>
  </div>
);

export default function ShopkeeperPage() {
  const [shops, setShops] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const [search, setSearch] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ShopItem | null>(null);

  const fetchShops = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled(
        STATUSES.map((s) => api.get("/shops", { params: { status: s, limit: 100 } }))
      );

      if (results.every((r) => r.status === "rejected")) {
        const first = results[0] as PromiseRejectedResult;
        showError(errMsg(first.reason, "Could not load shops"));
        setShops([]);
        return;
      }

      const merged = new Map<string, ShopItem>();
      results.forEach((r) => {
        if (r.status === "fulfilled") {
          ((r.value.data.data?.shops ?? []) as ShopItem[]).forEach((s) =>
            merged.set(s._id, s)
          );
        }
      });
      setShops(
        [...merged.values()].sort(
          (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: shops.length };
    STATUSES.forEach((s) => (c[s] = shops.filter((x) => x.status === s).length));
    return c;
  }, [shops]);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shops.filter((s) => {
      if (tab !== "all" && s.status !== tab) return false;
      if (!q) return true;
      return (
        s.name?.toLowerCase().includes(q) ||
        s.owner?.name?.toLowerCase().includes(q) ||
        s.owner?.phone?.includes(q)
      );
    });
  }, [shops, tab, search]);

  const updateStatus = async (shop: ShopItem, status: Status) => {
    const d = dialog[status];
    const ok = await confirmAction({
      title: d.title,
      text: `"${shop.name}" will be marked as ${status}.`,
      confirmText: d.confirm,
      danger: d.danger,
    });
    if (!ok) return;

    setActingId(shop._id);
    try {
      await api.put(`/shops/${shop._id}/status`, { status });
      toast("success", `Shop ${status}`);
      setSelected(null);
      await fetchShops();
    } catch (err) {
      showError(errMsg(err, "Could not update status"));
    } finally {
      setActingId(null);
    }
  };

  const columns: Column<ShopItem>[] = [
    { header: "Shop", render: (s) => <span className="font-medium">{s.name}</span> },
    { header: "Owner", render: (s) => s.owner?.name ?? "-" },
    { header: "Phone", render: (s) => s.owner?.phone ?? "-" },
    { header: "Category", render: (s) => s.category?.name ?? "-" },
    {
      header: "Location",
      render: (s) =>
        s.address ? [s.address.area, s.address.city].filter(Boolean).join(", ") : "-",
    },
    {
      header: "Status",
      render: (s) => (
        <span
          className={`px-2 py-1 rounded text-xs capitalize ${
            statusBadge[s.status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {s.status}
        </span>
      ),
    },
    {
      header: "Action",
      render: (s) => (
        <div className="flex gap-3">
          {(rowActions[s.status] ?? []).map((a) => (
            <button
              key={a.label}
              disabled={actingId === s._id}
              onClick={(e) => {
                e.stopPropagation();
                updateStatus(s, a.to);
              }}
              className={`${a.cls} hover:underline disabled:opacity-40`}
            >
              {a.label}
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Shopkeepers</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search shop, owner or phone"
          className="w-64 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize ${
              tab === t
                ? "bg-indigo-600 text-white"
                : "bg-white border text-gray-600 hover:bg-gray-50"
            }`}
          >
            {t}
            {counts[t] > 0 && ` (${counts[t]})`}
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={list} loading={loading} onRowClick={setSelected} />

      <Modal open={!!selected} title="Shop details" onClose={() => setSelected(null)}>
        {selected && (
          <div className="max-h-[70vh] overflow-y-auto pr-1 space-y-5">
            {/* Header */}
            <div className="flex items-center gap-4">
              {selected.category?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.category.image}
                  alt={selected.category.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Store size={28} />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-xl font-semibold text-gray-900 truncate">
                  {selected.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  {selected.category?.name && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs">
                      {selected.category.name}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs capitalize ${
                      statusBadge[selected.status] ?? "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>
              </div>
            </div>

            {selected.description && (
              <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">
                {selected.description}
              </p>
            )}

            <hr className="border-gray-100" />

            {/* Contact */}
            <div className="grid sm:grid-cols-2 gap-4">
              {selected.owner?.name && (
                <InfoRow icon={<User size={16} />} label="Owner">
                  {selected.owner.name}
                </InfoRow>
              )}
              {selected.owner?.phone && (
                <InfoRow icon={<Phone size={16} />} label="Phone">
                  <a
                    href={`tel:${selected.owner.phone}`}
                    className="text-indigo-600 hover:underline"
                  >
                    {selected.owner.phone}
                  </a>
                </InfoRow>
              )}
              {(selected.email || selected.owner?.email) && (
                <InfoRow icon={<Mail size={16} />} label="Email">
                  {selected.email || selected.owner?.email}
                </InfoRow>
              )}
              {selected.whatsAppNumber && (
                <InfoRow icon={<MessageCircle size={16} />} label="WhatsApp">
                  {selected.whatsAppNumber}
                </InfoRow>
              )}
            </div>

            {/* Address */}
            {selected.address && (
              <InfoRow icon={<MapPin size={16} />} label="Address">
                {[
                  selected.address.area,
                  selected.address.city,
                  selected.address.state,
                  selected.address.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </InfoRow>
            )}

            {/* Opening hours */}
            {selected.openingHours && (
              <InfoRow icon={<Clock size={16} />} label="Opening hours">
                <p className="mb-2">
                  {selected.openingHours.open} - {selected.openingHours.close}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_DAYS.map((d) => {
                    const open = selected.openingHours?.days?.includes(d);
                    return (
                      <span
                        key={d}
                        className={`px-2 py-0.5 rounded text-xs ${
                          open ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
              </InfoRow>
            )}

            {/* Subcategories */}
            {selected.subcategories && selected.subcategories.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-2">Subcategories</p>
                <div className="flex flex-wrap gap-2">
                  {selected.subcategories.map((sc) => (
                    <div
                      key={sc._id}
                      className="flex items-center gap-2 bg-gray-50 rounded-full pl-1 pr-3 py-1"
                    >
                      {sc.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sc.image}
                          alt={sc.name}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-gray-200" />
                      )}
                      <span className="text-sm text-gray-700">{sc.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions inside popup */}
            {(rowActions[selected.status] ?? []).length > 0 && (
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                {rowActions[selected.status].map((a) => (
                  <button
                    key={a.label}
                    disabled={actingId === selected._id}
                    onClick={() => updateStatus(selected, a.to)}
                    className={`flex-1 py-2 rounded-lg text-sm text-white disabled:opacity-60 ${
                      a.to === "active"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}