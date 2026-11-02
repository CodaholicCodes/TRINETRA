"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUser, UserButton, SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import {
  Search,
  Bell,
  FolderOpen,
  Cpu,
  Shield,
  User as UserIcon,
} from "lucide-react";

export default function TopBar() {
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [officerRole, setOfficerRole] = useState("Investigator");
  const [officerDept, setOfficerDept] = useState("Crime Branch");

  useEffect(() => {
    if (!user) return;
    fetch(`http://localhost:3001/api/get-user/${user.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          if (d.user.role) setOfficerRole(d.user.role);
          if (d.user.department) setOfficerDept(d.user.department);
        }
      })
      .catch(() => null);
  }, [user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const caseMatch = pathname.match(/\/cases\/([^\/]+)/);
  const currentCaseId = caseMatch ? caseMatch[1] : null;

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-[#263244] bg-[#0d1526] px-5 select-none">
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-lg">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#475569]" />
        <input
          type="text"
          placeholder="Search evidence, persons, phone numbers, cases..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-8 rounded-md border border-[#263244] bg-[#111827] pl-9 pr-14 text-xs text-[#F8FAFC] placeholder-[#475569] focus:border-blue-500 focus:outline-none transition-colors font-mono"
        />
        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center rounded border border-[#263244] bg-[#0B1120] px-1 text-[9px] font-mono text-[#64748b]">
          Enter ↵
        </kbd>
      </form>

      <div className="flex items-center gap-4">
        {currentCaseId && (
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111827] border border-[#263244] text-xs font-mono">
            <FolderOpen size={12} className="text-sky-400" />
            <span className="text-[#94A3B8]">Active Docket:</span>
            <span className="text-sky-400 font-bold">CASE #{currentCaseId}</span>
          </div>
        )}

        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded bg-[#111827] border border-[#263244] text-[11px] font-mono">
          <Cpu size={12} className="text-emerald-400" />
          <span className="text-[#94A3B8]">Pipeline:</span>
          <span className="text-emerald-400 font-medium">Idle / Ready</span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#22C55E]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          <span className="hidden sm:inline">System Online</span>
        </div>

        <Link
          href="/alerts"
          className="relative flex h-7 w-7 items-center justify-center rounded-md border border-[#263244] bg-[#111827] text-[#94A3B8] hover:border-sky-500 hover:text-white transition-colors"
          title="Investigation Alerts"
        >
          <Bell className="h-3.5 w-3.5" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#DC2626] text-[8px] font-bold text-white leading-none font-mono">
            4
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-2.5 border-l border-[#263244] pl-3">
            <Link
              href="/profile"
              className="hidden sm:block text-right hover:opacity-85 transition-opacity"
              title="Manage Officer Profile"
            >
              <p className="text-xs font-medium text-[#F8FAFC] leading-none">
                {user.fullName || user.firstName || "Investigator"}
              </p>
              <p className="text-[10px] font-mono text-blue-400 leading-none mt-1">
                {officerRole} · {officerDept}
              </p>
            </Link>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-7 w-7 ring-1 ring-[#263244]",
                },
              }}
            />
          </div>
        ) : (
          <SignInButton mode="modal">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors cursor-pointer">
              <Shield className="w-3.5 h-3.5" />
              <span>Officer Sign In</span>
            </button>
          </SignInButton>
        )}
      </div>
    </header>
  );
}
