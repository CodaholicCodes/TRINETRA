"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Network,
  FolderOpen,
  ArrowRight,
  Shield,
  Layers,
  Search,
  AlertTriangle,
  User,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

interface CaseItem {
  id: number;
  caseNumber: string;
  firReference: string | null;
  title: string;
  category: string;
  threatLevel: string;
  leadOfficer?: string | null;
  status?: string;
}

const threatBadges: Record<string, { text: string; bg: string; border: string }> = {
  CRITICAL: { text: "text-red-400", bg: "bg-red-950/60", border: "border-red-800/60" },
  HIGH: { text: "text-amber-400", bg: "bg-amber-950/60", border: "border-amber-800/60" },
  MEDIUM: { text: "text-blue-400", bg: "bg-blue-950/60", border: "border-blue-800/60" },
  LOW: { text: "text-slate-400", bg: "bg-slate-900", border: "border-slate-700" },
};

function GraphAnalysisContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forceSelect = searchParams.get("select") === "true";

  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("http://localhost:3001/api/get-cases")
      .then((res) => res.json())
      .then((data) => {
        const list: CaseItem[] = data.cases || [];
        setCases(list);

        // If not explicitly asked to select a case, check for last active case
        if (!forceSelect && typeof window !== "undefined") {
          const activeId = localStorage.getItem("active_investigation_case_id");
          if (activeId && list.some((c) => String(c.id) === String(activeId))) {
            router.replace(`/graph-analysis/${activeId}`);
            return;
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router, forceSelect]);

  const filteredCases = cases.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.title?.toLowerCase().includes(q) ||
      c.caseNumber?.toLowerCase().includes(q) ||
      c.firReference?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-6 lg:p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#263244] pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
              <Link href="/dashboard" className="hover:text-blue-400 transition-colors">
                Command Center
              </Link>
              <span>/</span>
              <span className="text-blue-400 font-semibold">Network Analysis</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded bg-blue-950/70 border border-blue-800/80 text-blue-400">
                <Network className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
                  Select Investigation for Network Topology
                </h1>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Choose a criminal case docket to visualize its syndicate entities, financial flows, and relationship graph.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative min-w-[280px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search case title, FIR, category..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#111827] border border-[#263244] focus:border-blue-500 focus:outline-none text-xs text-[#F8FAFC] font-mono placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Case List Grid */}
        {loading ? (
          <div className="flex items-center justify-center p-16 font-mono text-xs text-blue-400 animate-pulse">
            Loading investigation dockets...
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="bg-[#111827] border border-[#263244] rounded-xl p-10 text-center space-y-3">
            <FolderOpen className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-200">No Cases Found</h3>
            <p className="text-xs text-[#94A3B8]">
              {searchQuery ? "No cases match your search query." : "No investigation cases are currently registered in the database."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCases.map((c) => {
              const threat = threatBadges[String(c.threatLevel || "HIGH").toUpperCase()] || threatBadges.HIGH;
              return (
                <div
                  key={c.id}
                  className="bg-[#111827] border border-[#263244] hover:border-blue-600/60 rounded-xl p-5 flex flex-col justify-between transition-all group shadow-lg hover:shadow-blue-950/20"
                >
                  <div className="space-y-3">
                    {/* Top Row: FIR and Threat */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-blue-400 font-semibold truncate">
                        {c.firReference || c.caseNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold font-mono ${threat.text} ${threat.bg} ${threat.border}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {c.threatLevel}
                      </span>
                    </div>

                    {/* Case Title */}
                    <div>
                      <h2 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                        {c.title}
                      </h2>
                      <div className="text-xs text-[#94A3B8] font-mono mt-1">
                        Category: <span className="text-slate-300">{c.category}</span>
                      </div>
                    </div>

                    {/* Officer info */}
                    {c.leadOfficer && (
                      <div className="text-[11px] text-[#94A3B8] flex items-center gap-1.5 pt-2 border-t border-[#263244]/60">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Lead: <strong className="text-slate-300">{c.leadOfficer}</strong></span>
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="pt-4 mt-4 border-t border-[#263244]">
                    <button
                      onClick={() => {
                        if (typeof window !== "undefined") {
                          localStorage.setItem("active_investigation_case_id", String(c.id));
                        }
                        router.push(`/graph-analysis/${c.id}`);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#0B1120] hover:bg-blue-600 text-xs font-semibold text-slate-200 hover:text-white border border-[#263244] hover:border-blue-500 transition-all font-mono"
                    >
                      <span>Analyze Syndicate Topology</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function GraphAnalysisIndexPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120] flex items-center justify-center font-mono text-xs text-blue-400">Loading cases...</div>}>
      <GraphAnalysisContent />
    </Suspense>
  );
}
