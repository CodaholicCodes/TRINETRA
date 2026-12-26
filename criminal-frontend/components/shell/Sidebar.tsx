"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  FolderOpen,
  Files,
  Search,
  BarChart3,
  Bell,
  Settings,
  ChevronDown,
  ChevronRight,
  Shield,
  Clock,
  Brain,
} from "lucide-react";

type NavSubItem = { label: string; href: string };
type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  sub?: NavSubItem[];
};
type NavGroup = { label?: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "INVESTIGATIONS",
    items: [
      {
        label: "Investigations",
        href: "/dashboard",
        icon: FolderOpen,
        sub: [
          { label: "All Cases", href: "/dashboard" },
          { label: "Active Cases", href: "/dashboard?status=active" },
          { label: "Closed Cases", href: "/dashboard?status=closed" },
        ],
      },
    ],
  },
  {
    label: "EVIDENCE",
    items: [
      {
        label: "Evidence",
        href: "/evidence",
        icon: Files,
        sub: [
          { label: "All Evidence", href: "/evidence" },
          { label: "Documents", href: "/evidence?type=documents" },
          { label: "Images", href: "/evidence?type=images" },
          { label: "CDR", href: "/evidence?type=cdr" },
          { label: "Financial Records", href: "/evidence?type=financial" },
        ],
      },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      {
        label: "Intelligence",
        href: "/intelligence/entities",
        icon: Brain,
        sub: [
          { label: "Entities", href: "/intelligence/entities" },
          { label: "Relationships", href: "/intelligence/relationships" },
          { label: "Network Analysis", href: "/graph-analysis" },
        ],
      },
      {
        label: "Timeline",
        href: "/timeline",
        icon: Clock,
      },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { label: "Search", href: "/search", icon: Search },
      { label: "Reports", href: "/reports", icon: BarChart3 },
      { label: "Alerts", href: "/alerts", icon: Bell, badge: 4 },
      { label: "Officer Profile", href: "/profile", icon: Shield },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

function NavGroupItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(() => {
    if (!item.sub) return false;
    return item.sub.some((s) => pathname.startsWith(s.href.split("?")[0]));
  });

  const isActive =
    pathname === item.href ||
    (item.href !== "/dashboard" && pathname.startsWith(item.href));

  if (!item.sub) {
    return (
      <Link
        href={item.href}
        className={`group flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors relative ${
          isActive
            ? "bg-[#1e2d42] text-white"
            : "text-[#94A3B8] hover:bg-[#172033] hover:text-[#F8FAFC]"
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#C39A52] rounded-r" />
        )}
        <item.icon
          className={`h-4 w-4 shrink-0 ${
            isActive ? "text-[#C39A52]" : "text-[#64748b] group-hover:text-[#94A3B8]"
          }`}
        />
        <span className="flex-1">{item.label}</span>
        {item.badge ? (
          <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold text-white leading-none font-mono">
            {item.badge}
          </span>
        ) : null}
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`group w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
          isActive ? "text-white" : "text-[#94A3B8] hover:bg-[#172033] hover:text-[#F8FAFC]"
        }`}
      >
        <item.icon
          className={`h-4 w-4 shrink-0 ${
            isActive ? "text-[#C39A52]" : "text-[#64748b] group-hover:text-[#94A3B8]"
          }`}
        />
        <span className="flex-1 text-left">{item.label}</span>
        {open ? (
          <ChevronDown className="h-3 w-3 text-[#475569]" />
        ) : (
          <ChevronRight className="h-3 w-3 text-[#475569]" />
        )}
      </button>
      {open && (
        <div className="ml-6 mt-0.5 border-l border-[#263244] pl-3 space-y-0.5">
          {item.sub?.map((s) => {
            const base = s.href.split("?")[0];
            const subActive = pathname === base || (base !== "/" && base !== "/dashboard" && pathname.startsWith(base));
            return (
              <Link
                key={s.href}
                href={s.href}
                className={`block rounded-md px-2 py-1.5 text-[12px] font-mono transition-colors ${
                  subActive
                    ? "text-sky-400 bg-[#1e2d42] font-semibold"
                    : "text-[#64748b] hover:text-[#94A3B8] hover:bg-[#172033]"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-[230px] shrink-0 flex-col border-r border-[#26352c] bg-[#101713] overflow-hidden select-none">
      <Link href="/" className="flex items-center gap-2.5 border-b border-[#26352c] px-4 py-3.5">
        <Image src="/trinetra-eye.svg" alt="" width={36} height={36} className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <p className="text-[13px] font-bold tracking-[0.13em] text-[#F4F1E8] leading-none">
            TRINETRA
          </p>
          <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-[#8F988D] mt-1 leading-none truncate">
            Criminal Intelligence
          </p>
        </div>
      </Link>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {NAV.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#475569]">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavGroupItem key={item.href + item.label} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#26352c] px-4 py-3 bg-[#0c120f]">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          <span className="text-[10px] font-mono text-[#22C55E] font-semibold">
            SYSTEM ONLINE
          </span>
        </div>
        <p className="text-[10px] font-mono text-[#475569] mt-0.5">
          Station: CIB-DELHI-01
        </p>
      </div>
    </aside>
  );
}
