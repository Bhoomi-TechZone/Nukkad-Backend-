"use client";
import { useEffect, useState } from "react";
import {
  Package,
  MessageSquare,
  BellRing,
  CheckCircle2,
  Store,
  TrendingUp,
  ArrowUpRight,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import api from "@/src/lib/api";
import StatCard from "@/src/components/StatCard";

interface Stats {
  liveProducts?: number;
  totalInquiries?: number;
  newInquiries?: number;
  convertedInquiries?: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      const res = await api.get("/stats");
      setStats(res.data?.data?.stats ?? res.data?.data ?? res.data);
    } catch {
      setError("Could not load stats. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const show = (v: unknown) =>
    v === undefined || v === null ? "-" : (v as number).toLocaleString();

  const conversionRate =
    stats?.totalInquiries && stats?.convertedInquiries
      ? Math.round((stats.convertedInquiries / stats.totalInquiries) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
        {/* subtle decorative shapes */}
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-indigo-500/20 blur-2xl" />
        <div className="absolute -right-4 bottom-0 w-40 h-40 rounded-full bg-indigo-400/10 blur-xl" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, Admin
            </h1>
           <p className="text-sm text-slate-300 mt-1.5 max-w-lg">
  Monitor your marketplace at a glance and use the quick links below to manage shopkeepers, products, categories, reels, and customer inquiries.
</p>
          </div>
       
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 text-sm text-red-700 bg-red-50 border border-red-100 p-4 rounded-xl">
          <AlertCircle size={18} className="shrink-0" />
          {error}
          <button
            onClick={() => load()}
            className="ml-auto text-xs font-medium text-red-700 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stat cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
            Overview
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Live Products"
            value={loading ? "…" : show(stats?.liveProducts)}
            icon={<Package size={22} />}
          />
          <StatCard
            title="Total Inquiries"
            value={loading ? "…" : show(stats?.totalInquiries)}
            icon={<MessageSquare size={22} />}
            tone="blue"
          />
          <StatCard
            title="New Inquiries"
            value={loading ? "…" : show(stats?.newInquiries)}
            icon={<BellRing size={22} />}
            tone="yellow"
          />
          <StatCard
            title="Converted Inquiries"
            value={loading ? "…" : show(stats?.convertedInquiries)}
            icon={<CheckCircle2 size={22} />}
            tone="green"
          />
        </div>
      </div>

      {/* Insights row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Conversion */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Conversion Rate
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                Inquiries → Converted
              </p>
            </div>
            <div className="p-2 rounded-lg bg-gray-50 text-gray-600">
              <TrendingUp size={18} />
            </div>
          </div>

          <div className="flex items-end gap-3">
            <p className="text-4xl font-bold text-gray-900">
              {loading ? "…" : `${conversionRate}%`}
            </p>
            {!loading && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium mb-1.5 ${
                  conversionRate >= 50 ? "text-emerald-600" : "text-amber-600"
                }`}
              >
                <ArrowUpRight size={13} />
                {conversionRate >= 50 ? "Healthy" : "Needs attention"}
              </span>
            )}
          </div>

          <div className="mt-4 h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${loading ? 0 : conversionRate}%` }}
            />
          </div>

          <p className="text-xs text-gray-400 mt-3">
            {loading
              ? "Calculating…"
              : `${stats?.convertedInquiries ?? 0} of ${
                  stats?.totalInquiries ?? 0
                } inquiries converted`}
          </p>
        </div>

        {/* Quick Access */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Quick Access
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                Jump to a section to manage it
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              {
                href: "/shopkeeper",
                icon: Store,
                title: "Shopkeepers",
                desc: "Review, approve, and manage registered shops",
              },
              {
                href: "/products",
                icon: Package,
                title: "Products",
                desc: `${loading ? "…" : show(stats?.liveProducts)} live products across all shops`,
              },
              {
                href: "/inquiries",
                icon: MessageSquare,
                title: "Inquiries",
                desc: `${loading ? "…" : show(stats?.newInquiries)} new inquiries awaiting response`,
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition"
              >
                <div className="p-2 rounded-lg bg-gray-50 text-gray-600 group-hover:bg-white group-hover:shadow-sm transition shrink-0">
                  <item.icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-800">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{item.desc}</p>
                </div>
                <ArrowRight
                  size={15}
                  className="text-gray-300 group-hover:text-gray-600 group-hover:translate-x-0.5 transition shrink-0"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}