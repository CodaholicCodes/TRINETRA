"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Users,
  Phone,
  FileText,
  FolderOpen,
  Network,
  ChevronRight,
} from "lucide-react";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [isSearched, setIsSearched] = useState(Boolean(initialQuery));
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    if (initialQuery) {
      setQuery(initialQuery);
      setIsSearched(true);
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsSearched(true);
    }
  };

  const results = {
    persons: [
      { name: "Amit Kumar", type: "PERSON", aliases: "Amit / AK", cases: "INV-2026-0142, INV-2026-0091", href: "/intelligence/entities" },
      { name: "Rahul Sharma", type: "PERSON", aliases: "RS / Pandit", cases: "INV-2026-0142", href: "/intelligence/entities" },
    ],
    phones: [
      { number: "9000000001", carrier: "Airtel Cuttack Circle", status: "Active Subscriber", cases: "INV-2026-0142" },
      { number: "9000000002", carrier: "Jio Odisha Circle", status: "Active Subscriber", cases: "INV-2026-0142" },
    ],
    cases: [
      { id: "INV-2026-0142", title: "Financial Fraud Syndicate", threat: "HIGH", status: "IN PROGRESS", href: "/cases/1" },
      { id: "INV-2026-0091", title: "Cross-Border Cyber Infiltration", threat: "CRITICAL", status: "IN PROGRESS", href: "/cases/2" },
    ],
    evidence: [
      { id: "EV-00142", name: "FIR_124.pdf", type: "FIR", case: "INV-2026-0142", href: "/cases/1/evidence/142" },
      { id: "EV-00143", name: "CDR_September.csv", type: "CDR", case: "INV-2026-0142", href: "/cases/1/evidence/143" },
    ],
    relationships: [
      { source: "Amit Kumar", target: "Rahul Sharma", relation: "CALLED", context: "Repeated calls logged in CDR_September.csv" },
      { source: "Amit Kumar", target: "Account #4409", relation: "TRANSFERRED", context: "Off-ledger transfer request" },
    ],
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0B1120] text-[#F8FAFC]">
      <div className="border-b border-[#263244] bg-[#0d1526] px-6 py-4">
        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono mb-2">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-sky-400 font-mono">Intelligence Search</span>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
          Global Intelligence Query Engine
        </h1>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Federated index across suspects, communications, dockets, forensically ingested evidence and relationship graphs.
        </p>

        <form onSubmit={handleSearchSubmit} className="mt-4 max-w-3xl">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
            <input
              type="text"
              placeholder="Search cases, persons, phone numbers, locations, evidence..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-24 text-sm bg-[#111827] border border-[#263244] rounded-lg text-[#F8FAFC] placeholder-[#475569] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold transition-colors"
            >
              Search
            </button>
          </div>

          <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-[#64748b]">
            <span>Try sample queries:</span>
            {["9000000001", "Amit Kumar", "INV-2026-0142", "FIR_124.pdf"].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  setIsSearched(true);
                }}
                className="text-sky-400 hover:underline"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-6">
        {isSearched ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#263244] pb-2 font-mono text-xs text-[#94A3B8]">
              <span>Results for: <strong className="text-white">&quot;{query}&quot;</strong></span>
              <span className="text-sky-400">10 Verified Corroborations</span>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#263244]">
                <Users size={15} className="text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Person ({results.persons.length})
                </h3>
              </div>
              <div className="space-y-2">
                {results.persons.map((p, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
                    <div>
                      <h4 className="text-sm font-bold text-[#F8FAFC]">{p.name}</h4>
                      <p className="text-[11px] text-[#94A3B8] font-mono mt-0.5">Aliases: {p.aliases} · Cases: {p.cases}</p>
                    </div>
                    <Link
                      href={p.href}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-white"
                    >
                      Dossier <ChevronRight size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#263244]">
                <Phone size={15} className="text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Phone ({results.phones.length})
                </h3>
              </div>
              <div className="space-y-2">
                {results.phones.map((ph, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
                    <div>
                      <h4 className="font-mono text-sm font-bold text-amber-400">{ph.number}</h4>
                      <p className="text-[11px] text-[#94A3B8] mt-0.5">{ph.carrier} · Status: {ph.status}</p>
                    </div>
                    <span className="text-[10px] font-mono text-sky-400 bg-[#111827] border border-[#263244] px-2 py-0.5 rounded">
                      Linked to {ph.cases}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#263244]">
                <FolderOpen size={15} className="text-sky-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Cases ({results.cases.length})
                </h3>
              </div>
              <div className="space-y-2">
                {results.cases.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-400">{c.id}</span>
                        <span className="text-xs font-semibold text-white">{c.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#94A3B8]">Threat: {c.threat} · Status: {c.status}</span>
                    </div>
                    <Link
                      href={c.href}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-white"
                    >
                      Workspace <ChevronRight size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#263244]">
                <FileText size={15} className="text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Evidence ({results.evidence.length})
                </h3>
              </div>
              <div className="space-y-2">
                {results.evidence.map((ev, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400">{ev.id}</span>
                        <span className="text-xs font-semibold text-white">{ev.name}</span>
                        <span className="text-[10px] font-mono bg-[#111827] border border-[#263244] px-1.5 py-0.2 rounded text-[#94A3B8]">{ev.type}</span>
                      </div>
                      <p className="text-[10px] font-mono text-[#64748b] mt-0.5">Linked to docket: {ev.case}</p>
                    </div>
                    <Link
                      href={ev.href}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-white"
                    >
                      Inspect <ChevronRight size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#263244]">
                <Network size={15} className="text-purple-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  Relationships ({results.relationships.length})
                </h3>
              </div>
              <div className="space-y-2">
                {results.relationships.map((rel, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white">{rel.source}</span>
                      <span className="text-[10px] font-mono text-sky-400 bg-sky-950/60 border border-sky-800/60 px-2 py-0.5 rounded">
                        {rel.relation}
                      </span>
                      <span className="font-bold text-xs text-white">{rel.target}</span>
                    </div>
                    <span className="text-[11px] text-[#94A3B8]">{rel.context}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#263244] bg-[#111827] p-16 text-center">
            <Search size={36} className="text-[#263244] mx-auto mb-3" />
            <p className="text-sm font-medium text-[#94A3B8]">Enter an intelligence query above</p>
            <p className="text-xs text-[#475569] mt-1">
              Search by case number, person name, phone number, vehicle plate, or evidence file.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IntelligenceSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-16 font-mono text-xs text-[#94A3B8]">
          Initializing Intelligence Search Engine...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
