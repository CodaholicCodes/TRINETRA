"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Printer,
  Shield,
  ChevronRight,
} from "lucide-react";

export default function InvestigationReportsPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDate, setGeneratedDate] = useState("25 Sep 2026, 20:30 IST");

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedDate(new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }));
    }, 800);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#0B1120] text-[#F8FAFC]">
      <div className="border-b border-[#263244] bg-[#0d1526] px-6 py-4 print:hidden">
        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono mb-2">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-sky-400 font-mono">Investigation Reports</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              Investigation Dossier &amp; Intelligence Report
            </h1>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Comprehensive official intelligence synthesis formatted for prosecution and inter-agency coordination.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#111827] border border-[#263244] hover:border-[#334155] text-xs font-semibold text-[#94A3B8] hover:text-white transition-colors"
            >
              <Printer size={13} />
              Print / Export PDF
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
            >
              <FileText size={13} />
              {isGenerating ? "Synthesizing Report..." : "Generate Investigation Report"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full">
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-8 sm:p-12 shadow-2xl print:border-none print:shadow-none print:p-0 print:bg-white print:text-black">
          <div className="border-b-2 border-[#263244] pb-6 mb-8 text-center space-y-1.5 print:border-black">
            <div className="flex items-center justify-center gap-2">
              <Shield className="h-6 w-6 text-sky-400 print:text-black" />
              <p className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#94A3B8] print:text-gray-700">
                GOVERNMENT OF INDIA · MINISTRY OF HOME AFFAIRS
              </p>
            </div>
            <h2 className="text-lg font-bold uppercase tracking-wider text-[#F8FAFC] print:text-black">
              CRIMINAL INTELLIGENCE &amp; INVESTIGATION REPORT
            </h2>
            <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-[#64748b] print:text-gray-600">
              <span>DOC REF: CIB/INT/2026/0142-R</span>
              <span>CLASSIFICATION: LAW ENFORCEMENT SENSITIVE</span>
              <span>GENERATED: {generatedDate}</span>
            </div>
          </div>

          <div className="space-y-8 text-xs leading-relaxed">
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                1. Case Information
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3 rounded bg-[#0B1120] border border-[#263244] font-mono print:bg-gray-100 print:border-gray-400">
                <div>
                  <span className="text-[#94A3B8] text-[10px] block">DOCKET NUMBER</span>
                  <span className="font-bold text-sky-400 print:text-black">INV-2026-0142</span>
                </div>
                <div>
                  <span className="text-[#94A3B8] text-[10px] block">FIR REFERENCE</span>
                  <span className="text-white print:text-black">FIR-2026-0042</span>
                </div>
                <div>
                  <span className="text-[#94A3B8] text-[10px] block">LEAD INVESTIGATOR</span>
                  <span className="text-white print:text-black">Inspector Sharma</span>
                </div>
                <div>
                  <span className="text-[#94A3B8] text-[10px] block">THREAT STATUS</span>
                  <span className="text-red-400 font-bold print:text-black">HIGH THREAT</span>
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                2. Investigation Summary
              </h3>
              <p className="text-[#CBD5E1] leading-6 print:text-gray-900">
                Intelligence surveillance confirmed structured off-ledger remittances routed through shell company escrows. Primary subjects operated synchronized communications across burner terminals to evade local statutory checks. Forensic ingestion of telecom call detail records (CDR) and banking registers establishes direct linkages between field operatives and commercial clearing syndicate nodes.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                3. Evidence Summary
              </h3>
              <table className="w-full text-left font-mono text-[11px] border border-[#263244] print:border-gray-400">
                <thead className="bg-[#0B1120] text-[#94A3B8] print:bg-gray-200 print:text-black">
                  <tr>
                    <th className="p-2">Item ID</th>
                    <th className="p-2">Document Name</th>
                    <th className="p-2">Stream</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263244] print:divide-gray-400">
                  <tr>
                    <td className="p-2 text-sky-400 print:text-black">EV-00142</td>
                    <td className="p-2 text-white print:text-black">FIR_124.pdf</td>
                    <td className="p-2">FIR Dossier</td>
                    <td className="p-2 text-emerald-400 print:text-black">✓ PROCESSED</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-sky-400 print:text-black">EV-00143</td>
                    <td className="p-2 text-white print:text-black">CDR_September.csv</td>
                    <td className="p-2">Call Records</td>
                    <td className="p-2 text-emerald-400 print:text-black">✓ PROCESSED</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-sky-400 print:text-black">EV-00144</td>
                    <td className="p-2 text-white print:text-black">BankLedger_Q3.csv</td>
                    <td className="p-2">Financial Records</td>
                    <td className="p-2 text-emerald-400 print:text-black">✓ PROCESSED</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                4. Primary Persons &amp; Corporate Entities
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded bg-[#0B1120] border border-[#263244] print:bg-gray-50 print:border-gray-400">
                  <p className="font-bold text-white print:text-black">Amit Kumar (Alias: AK)</p>
                  <p className="text-[11px] text-[#94A3B8] print:text-gray-700">Role: Primary Syndicate Field Coordinator</p>
                  <p className="text-[10px] font-mono text-sky-400 print:text-black mt-1">Terminal: 9000000001 · 17 Evidence References</p>
                </div>
                <div className="p-3 rounded bg-[#0B1120] border border-[#263244] print:bg-gray-50 print:border-gray-400">
                  <p className="font-bold text-white print:text-black">Rahul Sharma (Alias: Pandit)</p>
                  <p className="text-[11px] text-[#94A3B8] print:text-gray-700">Role: Central Instruction &amp; Transit Controller</p>
                  <p className="text-[10px] font-mono text-sky-400 print:text-black mt-1">Terminal: 9876543210 · 14 Evidence References</p>
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                5. Communication &amp; Financial Analysis
              </h3>
              <p className="text-[#CBD5E1] print:text-gray-900 leading-6">
                Cellular records show 42 encrypted calls between terminals 9000000001 and 9000000002 concentrated immediately prior to cash transfers into Account #4409-1289-9921. Total funds traced exceed statutory thresholds by 320%.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase font-mono tracking-widest text-sky-400 border-b border-[#263244] pb-1 print:text-black print:border-black">
                6. Corroborated Chronology
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 font-mono text-[11px] text-[#CBD5E1] print:text-gray-900">
                <li>10 Sep 2026, 18:30 — Voice interception between 9000000001 and 9000000002 confirmed.</li>
                <li>10 Sep 2026, 20:30 — Visual sighting and ANPR tracking of OD-02-AX-4412 near Airport Road.</li>
                <li>11 Sep 2026, 09:45 — Wire transfer of INR 4,200,000 processed to Apex Syndicate Escrow.</li>
                <li>12 Sep 2026, 14:00 — Formal statement recorded into Central Police Docket FIR-124.</li>
              </ol>
            </section>

            <div className="pt-8 border-t border-[#263244] flex items-center justify-between text-xs font-mono text-[#94A3B8] print:border-black print:text-black">
              <div>
                <p>CERTIFIED VERIFIED INTELLIGENCE</p>
                <p className="text-[10px] text-[#64748b] print:text-gray-600">Criminal Intelligence Bureau (MHA)</p>
              </div>
              <div className="text-right">
                <p>INSPECTOR SHARMA</p>
                <p className="text-[10px] text-[#64748b] print:text-gray-600">Lead Investigating Officer</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
