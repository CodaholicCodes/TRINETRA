"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Image,
  Film,
  File,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Trash2,
  X,
  ShieldCheck,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface EvidenceItem {
  id: number;
  case_id: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  evidenceType: string | null;
  description: string | null;
  processingStatus: "PENDING" | "PROCESSING" | "PROCESSED" | "ERROR";
  createdAt: string;
}

interface CaseMeta {
  id: number;
  caseNumber: string;
  title: string;
  threatLevel: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const EVIDENCE_TYPES = [
  "FIR",
  "Police Report",
  "CDR (Call Detail Records)",
  "Financial Transactions",
  "CCTV / Images",
  "Intelligence Report",
  "Court Document",
  "Forensic Report",
  "Witness Statement",
  "Other",
] as const;

const ACCEPTED_EXTENSIONS = ["pdf", "docx", "txt", "jpg", "jpeg", "png", "csv", "xlsx", "mp4", "mov"];

const STATUS_STYLES = {
  PENDING: { label: "Pending Review", icon: Clock, cls: "text-amber-400  bg-amber-400/10  border-amber-400/30" },
  PROCESSING: { label: "Processing", icon: Loader2, cls: "text-blue-400   bg-blue-400/10   border-blue-400/30" },
  PROCESSED: { label: "Processed", icon: CheckCircle2, cls: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30" },
  ERROR: { label: "Error", icon: AlertTriangle, cls: "text-rose-400   bg-rose-400/10   border-rose-400/30" },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getFileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return Image;
  if (["mp4", "mov", "avi", "mkv"].includes(ext)) return Film;
  if (["csv", "xlsx", "xls"].includes(ext)) return FileSpreadsheet;
  if (["pdf", "docx", "txt"].includes(ext)) return FileText;
  return File;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EvidenceUploadPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.case_id as string;
  const inputRef = useRef<HTMLInputElement>(null);

  // ── case meta ──
  const [caseMeta, setCaseMeta] = useState<CaseMeta | null>(null);

  // ── evidence list ──
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [listLoading, setListLoading] = useState(true);

  // ── upload form ──
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [evidenceType, setEvidenceType] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // ── fetch case meta ──
  useEffect(() => {
    if (!caseId) return;
    fetch(`http://localhost:3001/api/get-case/${caseId}`)
      .then(r => r.json())
      .then(d => d.case && setCaseMeta({
        id: d.case.id,
        caseNumber: d.case.caseNumber,
        title: d.case.title,
        threatLevel: d.case.threatLevel,
      }))
      .catch(() => null);
  }, [caseId]);

  // ── fetch evidence list ──
  const fetchEvidence = useCallback(async () => {
    if (!caseId) return;
    setListLoading(true);
    try {
      const r = await fetch(`http://localhost:3001/api/get-evidence/${caseId}`);
      const d = await r.json();
      if (Array.isArray(d.evidence)) setEvidence(d.evidence);
    } catch {
      // ignore fetch errors
    } finally {
      setListLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    if (!caseId) return;
    let isCancelled = false;
    fetch(`http://localhost:3001/api/get-evidence/${caseId}`)
      .then(r => r.json())
      .then(d => {
        if (!isCancelled && Array.isArray(d.evidence)) setEvidence(d.evidence);
      })
      .catch(() => null)
      .finally(() => {
        if (!isCancelled) setListLoading(false);
      });
    return () => { isCancelled = true; };
  }, [caseId]);

  // ── drag handlers ──
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSet(file);
  };

  function validateAndSet(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      setUploadError(`File type ".${ext}" is not supported.`);
      return;
    }
    setUploadError(null);
    setSelectedFile(file);
    setUploadSuccess(false);
  }

  // ── submit ──
  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile || !evidenceType) {
      setUploadError("Please select a file and choose an evidence type.");
      return;
    }
    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("evidence_file", selectedFile);
      formData.append("evidenceType", evidenceType);
      if (description.trim()) formData.append("description", description.trim());

      const res = await fetch(`http://localhost:3001/api/upload-evidence/${caseId}`, {
        method: "POST",
        body: formData,
        // No Content-Type header — browser sets multipart/form-data with boundary automatically
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Upload failed");

      setUploadSuccess(true);
      setSelectedFile(null);
      setEvidenceType("");
      setDescription("");
      if (inputRef.current) inputRef.current.value = "";
      fetchEvidence();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }


  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <main className="min-h-[calc(100vh-6rem)] bg-[#070d18]" style={{ fontFamily: "var(--font-poppins), 'Inter', system-ui, sans-serif" }}>

      {/* ── Hero strip ── */}
      <div className="relative bg-[#0b1525] border-b border-slate-800 overflow-hidden">
        {/* Hatch texture */}
        <div className="absolute inset-0 opacity-[0.025]" style={{
          backgroundImage: "repeating-linear-gradient(45deg,#d3b37d 0,#d3b37d 1px,transparent 0,transparent 50%)",
          backgroundSize: "16px 16px",
        }} />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d3b37d]/30 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 mb-4">
            <Link href="/dashboard" className="hover:text-[#d3b37d] transition-colors">Dashboard</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/cases/${caseId}`} className="hover:text-[#d3b37d] transition-colors">
              {caseMeta?.caseNumber ?? `Case #${caseId}`}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[#d3b37d] font-semibold">Evidence Management</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <ShieldCheck className="h-4 w-4 text-[#d3b37d]" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  Evidence Management Portal
                </span>
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Upload & Manage Evidence
              </h1>
              {caseMeta && (
                <p className="text-sm text-slate-400 mt-1">
                  {caseMeta.title}
                  <span className="mx-2 text-slate-600">·</span>
                  <span className="font-mono text-[#d3b37d] text-xs">{caseMeta.caseNumber}</span>
                </p>
              )}
            </div>

            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 self-start shrink-0 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Case
            </button>
          </div>

          {/* Evidence count badge */}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
              Total evidence on record:
            </span>
            <span className="text-xs font-mono font-bold text-[#d3b37d] bg-[#d3b37d]/10 border border-[#d3b37d]/25 px-2 py-0.5 rounded">
              {evidence.length} file{evidence.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid gap-8 lg:grid-cols-[1fr_420px]">

        {/* ── Left — Evidence List ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white tracking-tight">Uploaded Evidence</h2>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              {evidence.length} Record{evidence.length !== 1 ? "s" : ""}
            </span>
          </div>

          {listLoading ? (
            <div className="rounded-xl border border-slate-800 bg-[#0c1524] p-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#d3b37d] mx-auto mb-3" />
              <p className="text-xs text-slate-500 font-mono">Fetching evidence records…</p>
            </div>
          ) : evidence.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-[#0c1524]/60 p-14 text-center">
              <File className="h-8 w-8 text-slate-700 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">No evidence uploaded yet</p>
              <p className="text-xs text-slate-600 mt-1">Use the upload panel to attach the first file to this case.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {evidence.map((ev) => {
                const FileIcon = getFileIcon(ev.fileName);
                const status = STATUS_STYLES[ev.processingStatus] ?? STATUS_STYLES.PENDING;
                const StatusIcon = status.icon;
                return (
                  <div
                    key={ev.id}
                    className="group flex items-start gap-4 rounded-xl border border-slate-800 bg-[#0c1524] px-4 py-3.5 hover:border-slate-700 transition-colors"
                  >
                    {/* File type icon */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800">
                      <FileIcon className="h-4.5 w-4.5 text-[#d3b37d]" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-white truncate leading-snug">
                          {ev.fileName}
                        </p>
                        <span className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border ${status.cls}`}>
                          <StatusIcon className="h-2.5 w-2.5" />
                          {status.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                        {ev.evidenceType && (
                          <span className="text-[11px] font-mono text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                            {ev.evidenceType}
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-600">
                          {formatDate(ev.createdAt)}
                        </span>
                      </div>

                      {ev.description && (
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Right — Upload Form ── */}
        <aside>
          <div className="sticky top-6">
            <h2 className="text-sm font-semibold text-white tracking-tight mb-4">
              Attach New Evidence
            </h2>

            <form onSubmit={handleUpload} className="rounded-xl border border-slate-800 bg-[#0c1524] overflow-hidden" encType="multipart/form-data">

              {/* Drag-and-drop zone */}
              
              <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`relative mx-4 mt-4 rounded-lg border-2 border-dashed transition-all cursor-pointer select-none ${dragging
                    ? "border-[#d3b37d] bg-[#d3b37d]/5"
                    : selectedFile
                      ? "border-emerald-600/50 bg-emerald-900/10"
                      : "border-slate-700 bg-slate-900/40 hover:border-slate-600 hover:bg-slate-900/60"
                  }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  accept={ACCEPTED_EXTENSIONS.map(e => `.${e}`).join(",")}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) validateAndSet(file);
                  }}
                />

                <div className="flex flex-col items-center justify-center gap-3 px-5 py-8 text-center">
                  {selectedFile ? (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-900/30 border border-emerald-700/40">
                        {React.createElement(getFileIcon(selectedFile.name), { className: "h-5 w-5 text-emerald-400" })}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{formatBytes(selectedFile.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setSelectedFile(null); if (inputRef.current) inputRef.current.value = ""; }}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <X className="h-3 w-3" /> Remove file
                      </button>
                    </>
                  ) : (
                    <>
                      <div className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${dragging ? "border-[#d3b37d]/60 bg-[#d3b37d]/10" : "border-slate-700 bg-slate-800"}`}>
                        <UploadCloud className={`h-5 w-5 transition-colors ${dragging ? "text-[#d3b37d]" : "text-slate-400"}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">
                          {dragging ? "Release to attach file" : "Drag & drop file here"}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">or click to browse</p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-1 mt-1">
                        {["PDF", "DOCX", "CSV", "JPG", "PNG", "MP4", "TXT"].map(ext => (
                          <span key={ext} className="text-[9px] font-mono font-bold text-slate-600 bg-slate-800 border border-slate-700/60 px-1.5 py-0.5 rounded">
                            {ext}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Form fields */}
              <div className="px-4 pt-4 pb-5 space-y-4">

                {/* Evidence Type */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Evidence Type <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={evidenceType}
                      onChange={e => setEvidenceType(e.target.value)}
                      required
                      className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-[#d3b37d] focus:outline-none focus:ring-1 focus:ring-[#d3b37d]/30 transition-colors"
                    >
                      <option value="" disabled>Select type…</option>
                      {EVIDENCE_TYPES.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronRight className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90 h-3.5 w-3.5 text-slate-500" />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Description
                    <span className="ml-1.5 normal-case tracking-normal font-normal text-slate-600">(optional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Brief note about this evidence file…"
                    className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-[#d3b37d] focus:outline-none focus:ring-1 focus:ring-[#d3b37d]/30 transition-colors leading-relaxed"
                  />
                </div>

                {/* Error / Success */}
                {uploadError && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-rose-300 leading-relaxed">{uploadError}</p>
                  </div>
                )}

                {uploadSuccess && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <p className="text-xs text-emerald-300 font-medium">Evidence uploaded and logged successfully.</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={uploading || !selectedFile || !evidenceType}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#c49a62] hover:bg-[#d3b37d] disabled:bg-slate-700 disabled:cursor-not-allowed text-[#0b1525] disabled:text-slate-500 text-sm font-semibold px-4 py-2.5 transition-colors"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-4 w-4" />
                      Upload Evidence
                    </>
                  )}
                </button>
              </div>

              {/* Footer note */}
              <div className="border-t border-slate-800 px-4 py-3 bg-[#080f1c]">
                <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
                  All evidence is encrypted at rest. Uploaded files are logged with a timestamp
                  and linked to the case docket for chain-of-custody records.
                </p>
              </div>
            </form>

            {/* Supported evidence streams */}
            <div className="mt-4 rounded-xl border border-slate-800 bg-[#0c1524] px-4 py-3.5">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-500 mb-2.5">
                Accepted Evidence Streams
              </p>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-2">
                {[
                  ["FIR PDF", "📄"],
                  ["Police Report", "📋"],
                  ["CDR CSV", "📊"],
                  ["Financial Transactions", "💳"],
                  ["CCTV / Images", "📷"],
                  ["Intelligence Reports", "🗂️"],
                ].map(([label, emoji]) => (
                  <div key={label} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span>{emoji}</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

