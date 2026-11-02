"use client";

import React from "react";
import Link from "next/link";
import { Lock, Database, ChevronRight } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0B1120] text-[#F8FAFC]">
      <div className="border-b border-[#263244] bg-[#0d1526] px-6 py-4">
        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono mb-2">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-sky-400 font-mono">System Configuration</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
          Investigation Platform Settings
        </h1>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Role-scoped security parameters, encryption standards and intelligence indexing rules.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl space-y-6">
        <div className="rounded-lg border border-[#263244] bg-[#111827] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#263244] pb-3">
            <Lock size={16} className="text-sky-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
              Security &amp; Chain-of-Custody Parameters
            </h3>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
              <div>
                <p className="font-semibold text-[#F8FAFC]">Cryptographic File Verification</p>
                <p className="text-[11px] text-[#94A3B8]">Enforce SHA-256 fingerprint verification on all uploaded evidence</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
                ENFORCED
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-[#0B1120] border border-[#263244]">
              <div>
                <p className="font-semibold text-[#F8FAFC]">Audit Activity Logging</p>
                <p className="text-[11px] text-[#94A3B8]">Immutable forensic log for every docket view, search query, and report export</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
                ACTIVE
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#263244] bg-[#111827] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#263244] pb-3">
            <Database size={16} className="text-purple-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
              Intelligence Knowledge Graph Node
            </h3>
          </div>
          <div className="p-3 rounded bg-[#0B1120] border border-[#263244] text-xs font-mono text-[#94A3B8] space-y-1">
            <p>Database Engine: PostgreSQL 17.6 + Prisma 8 ORM</p>
            <p>Graph Model: Neo4j Cypher Linkage Engine (Active Sync)</p>
            <p>OCR Ingestion: Multi-stream Document Parser</p>
          </div>
        </div>
      </div>
    </div>
  );
}
