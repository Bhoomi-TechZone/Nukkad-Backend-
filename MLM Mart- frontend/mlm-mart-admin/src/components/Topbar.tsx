"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Store,
  FolderTree,
  Package,
  Film,
  MessageSquare,
} from "lucide-react";
import { logout } from "../lib/auth";
import Image from "next/image";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shopkeeper", label: "Shopkeepers", icon: Store },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/products", label: "Products", icon: Package },
  { href: "/reels", label: "Reels", icon: Film },
  { href: "/inquiries", label: "Inquiries", icon: MessageSquare },
];

export default function Topbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(true)}
            className="md:hidden text-gray-700 hover:text-indigo-600"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>

          <h2 className="font-semibold text-gray-700">Admin Panel</h2>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </header>

      {/* Mobile Sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
          />

          {/* Drawer */}
          <aside className="relative w-72 max-w-[85%] h-full bg-slate-900 text-slate-200 flex flex-col shadow-xl">
            {/* Drawer Header */}
<div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
  <Image
    src="/logo.jpeg"
    alt="Nukkad"
    width={120}
    height={40}
    className="h-9 w-auto object-contain"
    priority
  />
  <span className="text-lg font-bold text-white whitespace-nowrap">
    Nukkad Market
  </span>

  <button
    onClick={() => setMenuOpen(false)}
    className="text-slate-300 hover:text-white"
    aria-label="Close menu"
  >
    <X size={24} />
  </button>
</div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1">
              {links.map(({ href, label, icon: Icon }) => {
                const active =
                  pathname === href || pathname.startsWith(`${href}/`);

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                      active
                        ? "bg-indigo-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Logout */}
            <div className="p-4 border-t border-slate-800">
              <button
                onClick={logout}
                className="flex items-center gap-3 text-sm text-slate-300 hover:text-red-400"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}