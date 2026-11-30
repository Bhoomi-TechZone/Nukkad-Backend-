
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  FolderTree,
  Package,
  Film,
  MessageSquare,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shopkeeper", label: "Shopkeepers", icon: Store },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/products", label: "Products", icon: Package },
  { href: "/reels", label: "Reels", icon: Film },
  { href: "/inquiries", label: "Inquiries", icon: MessageSquare },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-slate-200">

      {/* Logo */}
<div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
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
    </aside>
  );
}
