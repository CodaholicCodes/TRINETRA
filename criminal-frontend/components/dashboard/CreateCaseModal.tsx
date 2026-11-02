"use client";

import React, { useState } from "react";
import {
  X,
  ShieldAlert,
  FolderPlus,
  Scale,
  UserCheck,
  AlertCircle,
  Hash,
  FileText,
  Tag,
  CheckCircle2,
} from "lucide-react";

export interface CaseRecord {
  id: string;
  caseNumber: string;
  firReference: string;
  title: string;
  category: "Cyber Crime" | "Financial Fraud" | "Organized Crime" | "Narcotics" | "Counter-Terrorism" | "Homicide";
  threatLevel: "Critical" | "High" | "Elevated" | "Routine";
  status: "Under Investigation" | "AI Processing" | "Evidence Ingestion" | "Ready for Charge Sheet" | "Closed";
  legalSections: string;
  leadOfficer: string;
  department: string;
  incidentBrief: string;
  targetSuspects: string;
  createdAt: string;
}

interface CreateCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaseCreated: (newCase: CaseRecord) => void;
}

const CATEGORIES = [
  "Cyber Crime",
  "Financial Fraud",
  "Organized Crime",
  "Narcotics",
  "Counter-Terrorism",
  "Homicide",
] as const;

const THREAT_LEVELS = [
  { level: "Critical", desc: "Highest national priority / high risk syndicate", color: "text-rose-400 border-rose-500/50 bg-rose-500/10" },
  { level: "High", desc: "Cross-jurisdiction priority lead", color: "text-amber-400 border-amber-500/50 bg-amber-500/10" },
  { level: "Elevated", desc: "Active investigation requiring intelligence linkage", color: "text-blue-400 border-blue-500/50 bg-blue-500/10" },
  { level: "Routine", desc: "Standard precinct investigation", color: "text-slate-400 border-slate-700 bg-slate-800/60" },
] as const;

const PRESET_LEGAL_SECTIONS = [
  "BNS Sec 318(4) [Cheating]",
  "BNS Sec 111 [Organized Crime]",
  "BNS Sec 316(2) [Breach of Trust]",
  "IT Act Sec 66D [Cheating by Impersonation]",
  "IT Act Sec 43 [Unauthorized Access]",
  "PMLA Sec 3 [Money Laundering]",
  "NDPS Act Sec 21",
  "UAPA Sec 16",
];

export default function CreateCaseModal({ isOpen, onClose, onCaseCreated }: CreateCaseModalProps) {
  const currentYear = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);

  const [caseNumber] = useState(`CIB-${currentYear}-CR-${randomSuffix}`);
  const [firNumber, setFirNumber] = useState(`FIR-${Math.floor(100 + Math.random() * 900)}/${currentYear} Special Cell`);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CaseRecord["category"]>("Financial Fraud");
  const [threatLevel, setThreatLevel] = useState<CaseRecord["threatLevel"]>("High");
  const [leadOfficer, setLeadOfficer] = useState("Insp. Vikram Rathore");
  const [department, setDepartment] = useState("Cyber Crime & Financial Intelligence Cell");
  const [targetSuspects, setTargetSuspects] = useState("");
  const [selectedSections, setSelectedSections] = useState<string[]>([
    "BNS Sec 318(4) [Cheating]",
    "IT Act Sec 66D [Cheating by Impersonation]",
  ]);
  const [customSection, setCustomSection] = useState("");
  const [incidentBrief, setIncidentBrief] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const toggleSection = (section: string) => {
    if (selectedSections.includes(section)) {
      setSelectedSections(selectedSections.filter((s) => s !== section));
    } else {
      setSelectedSections([...selectedSections, section]);
    }
  };

  const addCustomSection = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    if (customSection.trim() && !selectedSections.includes(customSection.trim())) {
      setSelectedSections([...selectedSections, customSection.trim()]);
      setCustomSection("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Please provide an Operation Title or Case Name.");
      return;
    }
    if (!firNumber.trim()) {
      setErrorMsg("Please specify the official FIR or Police Reference.");
      return;
    }

    const newCase: CaseRecord = {
      id: `case_${Date.now()}`,
      caseNumber,
      firReference: firNumber.trim(),
      title: title.trim(),
      category,
      threatLevel,
      status: "Evidence Ingestion",
      legalSections: selectedSections.length > 0 ? selectedSections.join(",") : "BNS Sec 318(4) [Cheating], IT Act Sec 66D [Cheating by Impersonation]",
      leadOfficer: leadOfficer.trim() || "Investigating Officer",
      department: department.trim() || "Special Intelligence Wing",
      incidentBrief: incidentBrief.trim() || "Case initiated under official intelligence mandate.",
      targetSuspects: targetSuspects.trim() || "Unidentified Syndicate Operators",
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };

    onCaseCreated(newCase);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/75 backdrop-blur-sm">
      <div
        className="relative w-full max-w-3xl my-auto overflow-hidden rounded-xl border border-slate-700 bg-[#0f172a] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#162234] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d3b37d]/40 bg-[#efe5d1] text-[#1d2732] font-bold text-xs">
              CIB
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Create New Investigation Docket</h2>
              <p className="text-xs text-slate-400">Record FIR details, offense classification, and assign investigating team.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Identifiers */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Operation / Case Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="e.g. Operation HawalaNet - Cross-Border Syndicate"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Official FIR / Police Reference <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={firNumber}
                onChange={(e) => setFirNumber(e.target.value)}
                placeholder="e.g. FIR-402/2026 Special Cell, New Delhi"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2 font-mono text-sm text-[#d3b37d] placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Classification & Threat */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Crime Classification
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CaseRecord["category"])}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#d3b37d] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Threat Level
              </label>
              <div className="grid grid-cols-2 gap-2">
                {THREAT_LEVELS.map(({ level, color }) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setThreatLevel(level as CaseRecord["threatLevel"])}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium text-left transition flex items-center justify-between ${threatLevel === level
                      ? `${color} font-semibold`
                      : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700"
                      }`}
                  >
                    <span>{level}</span>
                    {threatLevel === level && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Legal Sections */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Statutory Provisions & Acts (IPC / BNS / Special Acts)
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {selectedSections.length} Selected
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {PRESET_LEGAL_SECTIONS.map((sec) => {
                const isSelected = selectedSections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSection(sec)}
                    className={`rounded-md border px-2.5 py-1 text-xs transition ${isSelected
                      ? "border-[#d3b37d] bg-[#d3b37d]/15 text-[#f1e7d8] font-medium"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-300"
                      }`}
                  >
                    {isSelected ? "✓ " : "+ "}
                    {sec}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customSection}
                onChange={(e) => setCustomSection(e.target.value)}
                onKeyDown={addCustomSection}
                placeholder="Add other section (e.g. Arms Act Sec 25)..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomSection}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                Add
              </button>
            </div>
          </div>

          {/* Section 4: Officers & Prime Suspects */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Lead Investigating Officer
              </label>
              <input
                type="text"
                value={leadOfficer}
                onChange={(e) => setLeadOfficer(e.target.value)}
                placeholder="e.g. ACP Vikramaditya Rathore"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Department / Unit"
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Prime Suspects / Aliases
              </label>
              <input
                type="text"
                value={targetSuspects}
                onChange={(e) => setTargetSuspects(e.target.value)}
                placeholder="e.g. Rajesh 'Golden' Sharma, Vikram Malhotra"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Comma-separated suspects to seed link analysis
              </span>
            </div>
          </div>

          {/* Section 5: Incident Brief */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Incident Brief & Case Narrative
            </label>
            <textarea
              rows={3}
              value={incidentBrief}
              onChange={(e) => setIncidentBrief(e.target.value)}
              placeholder="Initial complaint summary, seizure logs, or intelligence memo..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs text-white placeholder-slate-500 focus:border-[#d3b37d] focus:outline-none"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-[#c49a62] hover:bg-[#b38952] px-5 py-2 text-xs font-semibold text-[#0f172a] transition"
            >
              <FolderPlus className="h-4 w-4" />
              Register Case Docket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
