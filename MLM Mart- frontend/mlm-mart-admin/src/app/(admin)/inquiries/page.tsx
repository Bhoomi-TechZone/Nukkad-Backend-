"use client";
import { useEffect, useMemo, useState } from "react";
import { Inbox} from "lucide-react";
import api from "@/src/lib/api";
import DataTable, { Column } from "@/src/components/DataTable";
import { Inquiry } from "@/src/types";
import { unwrap, nameOf, errMsg } from "@/src/lib/unwrap";
import { toast, showError } from "@/src/lib/swal";

const tabs = ["all", "new", "contacted", "converted"] as const;
const statuses: Inquiry["status"][] = ["new", "contacted", "converted"];

const badge: Record<Inquiry["status"], string> = {
  new: "bg-yellow-50 text-yellow-700 ring-1 ring-inset ring-yellow-200",
  contacted: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
  converted: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200",
};

const dot: Record<Inquiry["status"], string> = {
  new: "bg-yellow-500",
  contacted: "bg-blue-500",
  converted: "bg-green-500",
};
export default function InquiriesPage() {
  const [list, setList] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/inquiries", {
        params: { status: tab === "all" ? undefined : tab },
      });
      setList(unwrap<Inquiry>(res, "inquiries"));
    } catch (err) {
      console.error(err);
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/inquiries/${id}/status`, { status });
      toast("success", `Marked as ${status}`);
      fetchData();
    } catch (err) {
      showError(errMsg(err, "Update failed"));
    }
  };

    const columns: Column<Inquiry>[] = [
    {
      header: "Customer",
      render: (i) => (
        <span className="font-medium text-gray-800">
          {i.name ?? i.user?.name ?? "-"}
        </span>
      ),
    },
    {
      header: "Phone",
      render: (i) => {
        const phone = i.phone ?? i.user?.phone;
        return phone ? (
          <span className="text-gray-700">{phone}</span>
        ) : (
          <span className="text-gray-400">-</span>
        );
      },
    },
    { header: "Product", render: (i) => nameOf(i.product) },
    { header: "Shop", render: (i) => nameOf(i.shop) },
    {
      header: "Message",
      render: (i) => (
        <span className="line-clamp-2 max-w-xs text-gray-600">
          {i.message || <span className="text-gray-400">No message</span>}
        </span>
      ),
    },
    {
      header: "Date",
      render: (i) => (
        <span className="text-gray-500 whitespace-nowrap">
          {new Date(i.createdAt).toLocaleDateString(undefined, {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      header: "Status",
      align: "center",
      render: (i) => (
        <select
          value={i.status}
          onChange={(e) => updateStatus(i._id, e.target.value)}
          className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${badge[i.status]}`}
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
  ];

   const counts = useMemo(() => {
    const c: Record<string, number> = { all: list.length };
    statuses.forEach((s) => {
      // when on "all" we can count locally; otherwise list is already filtered
      if (tab === "all") c[s] = list.filter((x) => x.status === s).length;
    });
    return c;
  }, [list, tab]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inquiries</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Track and manage customer inquiries
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
              tab === t
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {t}
            {tab === "all" && counts[t] > 0 && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab === t ? "bg-white/20" : "bg-gray-100 text-gray-500"
                }`}
              >
                {counts[t]}
              </span>
            )}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={list}
        loading={loading}
        emptyText={tab === "all" ? "No inquiries yet" : `No ${tab} inquiries`}
        emptyIcon={<Inbox size={26} />}
      />
    </div>
  );
}