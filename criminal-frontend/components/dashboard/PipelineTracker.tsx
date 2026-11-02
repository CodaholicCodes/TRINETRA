"use client";

import React from "react";
import {
  LayoutDashboard,
  FolderPlus,
  FileUp,
  Cpu,
  Fingerprint,
  Share2,
  Network,
  Eye,
  ChevronRight,
} from "lucide-react";

interface PipelineTrackerProps {
  currentStage: string;
  onOpenCreateCase: () => void;
  onSelectStage?: (stage: string) => void;
}

export const PIPELINE_STEPS = [
  { id: "dashboard", label: "Dashboard", code: "01", icon: LayoutDashboard },
  { id: "create_case", label: "Create Case", code: "02", icon: FolderPlus, isAction: true },
  { id: "upload_evidence", label: "Upload Evidence", code: "03", icon: FileUp },
  { id: "ai_processing", label: "AI Processing", code: "04", icon: Cpu },
  { id: "entity_extraction", label: "Entity Extraction", code: "05", icon: Fingerprint },
  { id: "relationship_extraction", label: "Relationship Linkage", code: "06", icon: Share2 },
  { id: "neo4j_graph", label: "Neo4j Graph", code: "07", icon: Network },
  { id: "investigation_view", label: "Investigation Dossier", code: "08", icon: Eye },
];

export default function PipelineTracker({
  currentStage,
  onOpenCreateCase,
  onSelectStage,
}: PipelineTrackerProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4 text-slate-200 shadow-sm">
      {/* Evidence Streams Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-3 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#d3b37d]">
            Operational Workflow
          </span>
          <span className="text-slate-600">/</span>
          <span className="text-slate-400 text-[11px]">
            National Crime Intelligence Linkage System
          </span>
        </div>

        {/* 6 Ingest Streams Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <span className="text-slate-500 mr-1 uppercase text-[10px]">Sources:</span>
          {["FIR PDF", "Police Report", "CDR CSV", "Financial", "CCTV / Images", "Intel Memos"].map((src) => (
            <span
              key={src}
              className="rounded bg-slate-800/80 px-2 py-0.5 text-slate-300 border border-slate-700/60"
            >
              {src}
            </span>
          ))}
        </div>
      </div>

      {/* Stepper Flow */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {PIPELINE_STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStage === step.id;
          const isCreateAction = step.id === "create_case";

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                if (isCreateAction) {
                  onOpenCreateCase();
                } else if (onSelectStage) {
                  onSelectStage(step.id);
                }
              }}
              className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all ${isActive
                ? "border-[#d3b37d] bg-[#1a2638] text-white"
                : isCreateAction
                  ? "border-[#c49a62]/40 bg-[#162234] text-[#d3b37d] hover:border-[#c49a62] hover:bg-[#1a283e]"
                  : "border-slate-800 bg-[#0b121e] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="font-mono text-[10px] text-slate-500">{step.code}</span>
                <Icon
                  className={`h-3.5 w-3.5 ${isActive
                    ? "text-[#d3b37d]"
                    : isCreateAction
                      ? "text-[#d3b37d]"
                      : "text-slate-500"
                    }`}
                />
              </div>

              <span
                className={`text-xs font-medium truncate w-full ${isActive ? "text-white font-semibold" : isCreateAction ? "text-[#d3b37d] font-semibold" : "text-slate-300"
                  }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
