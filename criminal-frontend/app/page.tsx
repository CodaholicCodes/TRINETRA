'use client';

import React, { useState, useEffect } from 'react';
import { useUser, SignInButton, SignUpButton } from '@clerk/nextjs';
import Link from 'next/link';
import {
  Shield,
  ShieldCheck,
  FileText,
  Network,
  Users,
  Search,
  ArrowRight,
  Lock,
  UserCheck,
  Building2,
  Cpu,
  Layers,
  Activity,
} from 'lucide-react';

export default function HomePage() {
  const { user, isLoaded } = useUser();
  const [officerData, setOfficerData] = useState<{ role?: string; department?: string; badge_no?: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch(`http://localhost:3001/api/get-user/${user.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setOfficerData(d.user);
      })
      .catch(() => null);
  }, [user]);

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* ── Top Institutional Header ────────────────────────────────────────── */}
      <header className="border-b border-[#263244] bg-[#0d1526]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-950/70 border border-blue-700/70 flex items-center justify-center text-blue-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-wider text-[#F8FAFC] uppercase font-mono">
              INTELLI·TRACE
            </div>
            <div className="text-[10px] text-[#94A3B8] font-mono tracking-widest uppercase">
              Criminal Intelligence & Investigation System
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="hidden sm:block text-right text-xs text-[#94A3B8] hover:text-white"
              >
                <span className="font-medium text-[#F8FAFC] block">{user.fullName || 'Officer'}</span>
                <span className="text-[10px] text-blue-400 font-mono">
                  {officerData?.role || 'Investigator'}
                </span>
              </Link>
              <Link
                href="/dashboard"
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors flex items-center gap-1.5 shadow-lg shadow-blue-900/30"
              >
                <span>Command Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <SignInButton mode="modal">
                <button className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors flex items-center gap-1.5 shadow-lg shadow-blue-900/30 cursor-pointer">
                  <Lock className="w-3 h-3" />
                  <span>Officer Sign In</span>
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-[#172033] hover:bg-[#1f2b45] border border-[#263244] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer">
                  Register Credentials
                </button>
              </SignUpButton>
            </div>
          )}
        </div>
      </header>

      {/* ── Hero Section ────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col justify-center space-y-12">
        <div className="space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/70 border border-blue-800/70 text-blue-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>NATIONAL LAW-ENFORCEMENT INTELLIGENCE WORKSTATION</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-[#F8FAFC] leading-[1.1]">
            Next-Generation Criminal Investigation & Syndicate Mapping.
          </h1>

          <p className="text-base md:text-lg text-[#94A3B8] leading-relaxed max-w-2xl">
            Correlate forensic evidence, reconstruct telephony intercepts, extract OCR intelligence, and trace illicit cross-border syndicates in a unified, tamper-evident command center.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-sm text-white transition-all flex items-center gap-2 shadow-xl shadow-blue-900/30"
                >
                  <Activity className="w-4 h-4" />
                  <span>Enter Command Center</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/profile"
                  className="px-4 py-3 rounded-lg bg-[#111827] hover:bg-[#172033] border border-[#263244] text-sm font-medium text-[#F8FAFC] transition-colors flex items-center gap-2"
                >
                  <UserCheck className="w-4 h-4 text-blue-400" />
                  <span>Officer Profile & Credentials</span>
                </Link>
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-sm text-white transition-all flex items-center gap-2 shadow-xl shadow-blue-900/30 cursor-pointer">
                    <Lock className="w-4 h-4" />
                    <span>Authorize Officer Access</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-4 py-3 rounded-lg bg-[#111827] hover:bg-[#172033] border border-[#263244] text-sm font-medium text-[#F8FAFC] transition-colors cursor-pointer">
                    Request Agency Clearance
                  </button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>

        {/* ── Capabilities Highlights ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 border-t border-[#263244]">
          <div className="bg-[#111827] border border-[#263244] p-5 rounded-xl space-y-2">
            <div className="p-2 rounded bg-blue-950/60 border border-blue-800/60 text-blue-400 w-fit">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F8FAFC]">Multi-Source Evidence Ingestion</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Automated OCR & NER pipelines for PDFs, financial ledgers, CDR telephony dumps, and digital forensic extractions.
            </p>
          </div>

          <div className="bg-[#111827] border border-[#263244] p-5 rounded-xl space-y-2">
            <div className="p-2 rounded bg-purple-950/60 border border-purple-800/60 text-purple-400 w-fit">
              <Network className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F8FAFC]">Syndicate Network Topology</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Interactive multi-hop link analysis mapping co-conspirators, shell corporate accounts, and safehouse nodes.
            </p>
          </div>

          <div className="bg-[#111827] border border-[#263244] p-5 rounded-xl space-y-2">
            <div className="p-2 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 w-fit">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F8FAFC]">Cryptographic Chain of Custody</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              SHA-256 bitstream integrity verification, tamper-evident logs, and court-admissible official dossier generation.
            </p>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#263244] bg-[#0d1526] px-6 py-4 text-xs font-mono text-[#94A3B8] flex flex-col sm:flex-row items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>NATIONAL CRIMINAL INTELLIGENCE GRID · AUDITED ACCESS ONLY</span>
        </div>
        <div>
          MHA SECURE INVESTIGATIONS PLATFORM v4.2
        </div>
      </footer>
    </div>
  );
}
