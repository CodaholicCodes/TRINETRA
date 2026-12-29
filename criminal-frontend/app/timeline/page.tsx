"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Clock,
  Phone,
  DollarSign,
  FileText,
  MapPin,
  Users,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

interface TimelineEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  category: "Communication" | "Financial Activity" | "Evidence" | "Person" | "Location";
  caseNumber: string;
  sourceDoc: string;
  entities: string[];
  description: string;
}

const SAMPLE_TIMELINE: TimelineEvent[] = [
  {
    id: "evt-1",
    date: "10 Sep 2026",
    time: "18:30",
    title: "Call between 9000000001 and 9000000002",
    category: "Communication",
    caseNumber: "INV-2026-0142",
    sourceDoc: "CDR_September.csv",
    entities: ["9000000001", "9000000002", "Amit Kumar"],
    description: "Inbound voice call duration 412s originating from Cuttack Railway Station cell sector.",
  },
  {
    id: "evt-2",
    date: "10 Sep 2026",
    time: "19:10",
    title: "Second call detected to suspect terminal",
    category: "Communication",
    caseNumber: "INV-2026-0142",
    sourceDoc: "CDR_September.csv",
    entities: ["9000000001", "Rahul Sharma"],
    description: "Follow-up voice handshake confirmed between primary suspects.",
  },
  {
    id: "evt-3",
    date: "10 Sep 2026",
    time: "20:30",
    title: "Rendezvous at Airport Road Drop Point",
    category: "Location",
    caseNumber: "INV-2026-0142",
    sourceDoc: "CCTV_Terminal_Gate4.mp4",
    entities: ["Raj Verma", "OD-02-AX-4412", "Bhubaneswar Airport Road"],
    description: "Surveillance footage corroborates presence of vehicle OD-02-AX-4412.",
  },
  {
    id: "evt-4",
    date: "11 Sep 2026",
    time: "09:45",
    title: "Financial transaction detected to corporate escrow",
    category: "Financial Activity",
    caseNumber: "INV-2026-0142",
    sourceDoc: "BankLedger_Q3.csv",
    entities: ["Account #4409-1289-9921", "Apex Logistics Syndicate"],
    description: "Wire remittance of INR 4,200,000 flagged for rapid multi-branch withdrawal.",
  },
  {
    id: "evt-5",
    date: "12 Sep 2026",
    time: "14:00",
    title: "Person mentioned in First Information Report",
    category: "Evidence",
    caseNumber: "INV-2026-0142",
    sourceDoc: "FIR_124.pdf",
    entities: ["Rahul Sharma", "Amit Kumar"],
    description: "Witness testimony affirms cash exchange at commercial transit hub.",
  },
];

const CATEGORY_COLORS: Record<string, { badge: string; icon: React.ComponentType<{ className?: string; size?: number }> }> = {
  Communication: { badge: "text-amber-400 bg-amber-950/60 border-amber-800/60", icon: Phone },
  "Financial Activity": { badge: "text-cyan-400 bg-cyan-950/60 border-cyan-800/60", icon: DollarSign },
  Evidence: { badge: "text-blue-400 bg-blue-950/60 border-blue-800/60", icon: FileText },
  Person: { badge: "text-purple-400 bg-purple-950/60 border-purple-800/60", icon: Users },
  Location: { badge: "text-emerald-400 bg-emerald-950/60 border-emerald-800/60", icon: MapPin },
};

export default function TimelinePage() {
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEvents = useMemo(() => {
    return SAMPLE_TIMELINE.filter((ev) => {
      const matchesFilter = selectedFilter === "ALL" || ev.category === selectedFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.entities.some((e) => e.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [selectedFilter, searchQuery]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0B1120] text-[#F8FAFC]">
      <div className="border-b border-[#263244] bg-[#0d1526] px-6 py-4">
        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono mb-2">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-sky-400 font-mono">Investigation Timeline</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              Chronological Intelligence Timeline
            </h1>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Unified cross-evidence timeline correlating communications, financial transfers and physical sightings.
            </p>
          </div>
          <span className="text-xs font-mono text-[#94A3B8] bg-[#111827] border border-[#263244] px-3 py-1.5 rounded">
            {filteredEvents.length} Events Correlated
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          {["ALL", "Evidence", "Person", "Location", "Communication", "Financial Activity"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-3 py-1 rounded text-xs font-mono transition-colors border ${
                selectedFilter === cat
                  ? "bg-blue-600 text-white border-blue-500 font-semibold"
                  : "bg-[#111827] text-[#94A3B8] border-[#263244] hover:border-[#334155] hover:text-[#F8FAFC]"
              }`}
            >
              {cat === "ALL" ? "All Streams" : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full">
        <ol className="relative border-l border-[#263244] ml-6 space-y-6">
          {filteredEvents.map((ev) => {
            const catCfg = CATEGORY_COLORS[ev.category] || CATEGORY_COLORS.Evidence;
            const Icon = catCfg.icon;

            return (
              <li key={ev.id} className="relative pl-8">
                <div className="absolute -left-4 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#111827] border border-[#263244] text-sky-400">
                  <Icon size={14} />
                </div>

                <div className="rounded-lg border border-[#263244] bg-[#111827] p-5 hover:border-sky-700/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#263244] pb-2.5 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-sky-400">{ev.date}</span>
                      <span className="font-mono text-xs text-[#94A3B8]">{ev.time} IST</span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${catCfg.badge}`}>
                        {ev.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#64748b]">
                      <span>Source:</span>
                      <span className="text-sky-300 font-medium">{ev.sourceDoc}</span>
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-[#F8FAFC]">{ev.title}</h3>
                  <p className="text-xs text-[#CBD5E1] mt-1.5 leading-relaxed">{ev.description}</p>

                  <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-[#263244]">
                    <span className="text-[10px] uppercase font-mono text-[#64748b] mr-1">Trace Entities:</span>
                    {ev.entities.map((ent, idx) => (
                      <Link
                        key={idx}
                        href={`/intelligence/entities?q=${encodeURIComponent(ent)}`}
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-300 bg-[#0B1120] border border-[#263244] hover:border-sky-600 px-2 py-0.5 rounded transition-colors"
                      >
                        <span>{ent}</span>
                        <ArrowUpRight size={10} />
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
