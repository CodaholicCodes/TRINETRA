"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  Info,
  ChevronRight,
} from "lucide-react";

interface SystemAlert {
  id: string;
  category: "Critical" | "Warning" | "Information";
  title: string;
  description: string;
  timestamp: string;
  docket?: string;
  link?: string;
}

const ALERTS_DATA: SystemAlert[] = [
  {
    id: "ALT-001",
    category: "Critical",
    title: "Evidence processing failed",
    description: "Extraction pipeline encountered corrupted encoding on file CDR_Batch_09.csv.",
    timestamp: "12 mins ago",
    docket: "INV-2026-0142",
    link: "/cases/1/evidence",
  },
  {
    id: "ALT-002",
    category: "Warning",
    title: "New relationship discovered between two entities",
    description: "Automatic entity linkage engine detected high-confidence association between Amit Kumar and Account #4409-1289-9921.",
    timestamp: "1 hour ago",
    docket: "INV-2026-0142",
    link: "/intelligence/network",
  },
  {
    id: "ALT-003",
    category: "Warning",
    title: "New phone number associated with existing entity",
    description: "Terminal 9876543210 matched recurring SIM ICCID linked to Rahul Sharma.",
    timestamp: "3 hours ago",
    docket: "INV-2026-0142",
    link: "/intelligence/entities",
  },
  {
    id: "ALT-004",
    category: "Information",
    title: "Potential duplicate entity detected",
    description: "Entity 'A. Kumar' resolved as possible duplicate of verified subject 'Amit Kumar' (96% phonological match).",
    timestamp: "5 hours ago",
    docket: "INV-2026-0091",
    link: "/intelligence/entities",
  },
];

const CATEGORY_STYLES = {
  Critical: {
    badge: "text-red-400 bg-red-950/60 border-red-800/60",
    icon: AlertTriangle,
    iconColor: "text-red-400",
  },
  Warning: {
    badge: "text-amber-400 bg-amber-950/60 border-amber-800/60",
    icon: AlertTriangle,
    iconColor: "text-amber-400",
  },
  Information: {
    badge: "text-blue-400 bg-blue-950/60 border-blue-800/60",
    icon: Info,
    iconColor: "text-blue-400",
  },
};

export default function AlertsCenterPage() {
  const [filterCat, setFilterCat] = useState("ALL");

  const filteredAlerts = ALERTS_DATA.filter((a) => {
    return filterCat === "ALL" || a.category === filterCat;
  });

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0B1120] text-[#F8FAFC]">
      <div className="border-b border-[#263244] bg-[#0d1526] px-6 py-4">
        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono mb-2">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-sky-400 font-mono">System Alerts</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              Investigation Alerts Center
            </h1>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              System-generated notifications from real-time entity extraction, linkage heuristics and forensic processing.
            </p>
          </div>

          <span className="text-xs font-mono text-[#94A3B8] bg-[#111827] border border-[#263244] px-3 py-1.5 rounded">
            {filteredAlerts.length} Active System Notices
          </span>
        </div>

        <div className="flex items-center gap-2 mt-4">
          {["ALL", "Critical", "Warning", "Information"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 rounded text-xs font-mono transition-colors border ${
                filterCat === cat
                  ? "bg-blue-600 text-white border-blue-500 font-semibold"
                  : "bg-[#111827] text-[#94A3B8] border-[#263244] hover:border-[#334155] hover:text-[#F8FAFC]"
              }`}
            >
              {cat === "ALL" ? "All Categories" : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-4">
        {filteredAlerts.map((alert) => {
          const cfg = CATEGORY_STYLES[alert.category] || CATEGORY_STYLES.Information;
          const Icon = cfg.icon;

          return (
            <div
              key={alert.id}
              className="rounded-lg border border-[#263244] bg-[#111827] p-5 hover:border-[#334155] transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg bg-[#0B1120] border border-[#263244] ${cfg.iconColor} shrink-0 mt-0.5`}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${cfg.badge}`}>
                        {alert.category.toUpperCase()}
                      </span>
                      {alert.docket && (
                        <span className="text-[10px] font-mono text-blue-400 bg-[#0B1120] border border-[#263244] px-1.5 py-0.5 rounded">
                          {alert.docket}
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-[#64748b]">
                        {alert.timestamp}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">
                      {alert.title}
                    </h3>
                    <p className="text-xs text-[#CBD5E1] mt-1 leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                {alert.link && (
                  <Link
                    href={alert.link}
                    className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-white shrink-0 mt-1"
                  >
                    <span>Investigate</span>
                    <ChevronRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
