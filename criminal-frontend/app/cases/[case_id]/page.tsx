'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Upload,
  FileText,
  Network,
  Brain,
  CheckCircle2,
  Circle,
  Clock,
  User,
  Building2,
  Hash,
  Tag,
  Scale,
  CalendarDays,
  RefreshCw,
  AlertTriangle,
  ChevronRight,
  Loader2,
  Eye,
  FileSpreadsheet,
  Image as ImageIcon,
  FileCode,
  Sparkles,
  Download,
  FolderOpen,
  Printer,
  Shield,
  HelpCircle,
} from 'lucide-react';
import CaseIntelligenceQA from '@/components/cases/CaseIntelligenceQA';

interface CaseDetail {
  id: number;
  caseNumber: string;
  firReference: string | null;
  title: string;
  category: string;
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'REOPENED';
  legalSections: string | null;
  leadOfficer: string | null;
  department: string | null;
  targetSuspects: string | null;
  incidentBrief: string | null;
  createdAt: string;
  updatedAt: string;
  createdById: number;
}

interface EvidenceRecord {
  id: number;
  case_id: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  evidenceType: string | null;
  description: string | null;
  processingStatus: 'PENDING' | 'PROCESSING' | 'PROCESSED' | 'ERROR';
  createdAt: string;
}

// ── Threat level config ──────────────────────────────────────────────────────
const threatConfig: Record<
  string,
  { label: string; text: string; bg: string; border: string; bar: string; pct: number }
> = {
  CRITICAL: {
    label: 'CRITICAL',
    text: 'text-red-400',
    bg: 'bg-red-950/60',
    border: 'border-red-800/60',
    bar: 'bg-red-500',
    pct: 100,
  },
  HIGH: {
    label: 'HIGH',
    text: 'text-amber-400',
    bg: 'bg-amber-950/60',
    border: 'border-amber-800/60',
    bar: 'bg-amber-500',
    pct: 75,
  },
  MEDIUM: {
    label: 'MEDIUM',
    text: 'text-blue-400',
    bg: 'bg-blue-950/60',
    border: 'border-blue-800/60',
    bar: 'bg-blue-500',
    pct: 50,
  },
  LOW: {
    label: 'LOW',
    text: 'text-slate-400',
    bg: 'bg-slate-900',
    border: 'border-slate-700',
    bar: 'bg-slate-500',
    pct: 25,
  },
};

const defaultThreat = threatConfig.LOW;

// ── Status config ────────────────────────────────────────────────────────────
const statusConfig: Record<
  string,
  { label: string; text: string; bg: string; border: string }
> = {
  OPEN: {
    label: 'OPEN',
    text: 'text-emerald-400',
    bg: 'bg-emerald-950/60',
    border: 'border-emerald-800/60',
  },
  IN_PROGRESS: {
    label: 'IN PROGRESS',
    text: 'text-sky-400',
    bg: 'bg-sky-950/60',
    border: 'border-sky-800/60',
  },
  CLOSED: {
    label: 'CLOSED',
    text: 'text-slate-400',
    bg: 'bg-slate-900',
    border: 'border-slate-700',
  },
  REOPENED: {
    label: 'REOPENED',
    text: 'text-violet-400',
    bg: 'bg-violet-950/60',
    border: 'border-violet-800/60',
  },
};

const defaultStatus = statusConfig.OPEN;

// ── Helpers ──────────────────────────────────────────────────────────────────
function fmt(dateStr: string | null | undefined) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function parseCSV(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function Badge({
  label,
  text,
  bg,
  border,
}: {
  label: string;
  text: string;
  bg: string;
  border: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-widest border ${text} ${bg} ${border}`}
    >
      {label}
    </span>
  );
}

function Panel({
  title,
  icon: Icon,
  badge,
  children,
  className = '',
}: {
  title: string;
  icon: React.ElementType;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-[#111827] border border-[#263244] rounded-xl p-5 ${className}`}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#263244]">
        <div className="flex items-center gap-2">
          <Icon size={15} className="text-[#94A3B8]" />
          <h2 className="text-xs font-semibold tracking-widest uppercase text-[#94A3B8]">
            {title}
          </h2>
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}

export default function CaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params['case_id'] as string;

  const [caseData, setCaseData] = useState<CaseDetail | null>(null);
  const [evidences, setEvidences] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!caseId) return;
    let isCancelled = false;

    const loadCaseWorkspace = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/get-case/${caseId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}: Case not found`);
        const data = await res.json();
        const rec = data.case || data;
        if (!rec || !rec.id) {
          throw new Error('Case record not found in system.');
        }
        if (!isCancelled) {
          setCaseData(rec);
          setError(null);
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('active_investigation_case_id', String(caseId));
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load case');
        }
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    const loadEvidence = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/get-evidence/${caseId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!isCancelled && Array.isArray(data.evidence)) {
          setEvidences(data.evidence);
        }
      } catch {
        // ignore evidence fetch error
      }
    };

    loadCaseWorkspace();
    loadEvidence();

    return () => {
      isCancelled = true;
    };
  }, [caseId]);

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-sky-400 animate-spin" />
          <p className="text-[#94A3B8] text-sm tracking-wide font-mono">
            Loading investigation workspace #{caseId}…
          </p>
        </div>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────
  if (error || !caseData) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-4">
        <div className="bg-[#111827] border border-red-900/60 rounded-xl p-8 max-w-md w-full text-center">
          <AlertTriangle size={40} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-[#F8FAFC] text-lg font-semibold mb-2">
            Investigation Not Found
          </h2>
          <p className="text-[#94A3B8] text-sm mb-6">
            {error ?? `The requested docket #${caseId} could not be located in the database.`}
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E293B] text-[#F8FAFC] hover:bg-blue-900/40 text-sm transition-colors border border-[#263244]"
          >
            <ArrowLeft size={14} />
            Back to Command Center
          </button>
        </div>
      </div>
    );
  }

  const normalizedThreat = String(caseData.threatLevel ?? 'LOW').toUpperCase();
  const normalizedStatus = String(caseData.status ?? 'OPEN').toUpperCase();
  const threat = threatConfig[normalizedThreat] ?? defaultThreat;
  const status = statusConfig[normalizedStatus] ?? defaultStatus;
  const suspects = parseCSV(caseData.targetSuspects);
  const sections = parseCSV(caseData.legalSections);

  const hasProcessedEvidence = evidences.some((e) => e.processingStatus === 'PROCESSED');
  const hasEvidence = evidences.length > 0;

  // ── Pipeline cards ───────────────────────────────────────────────────────────
  const pipelineCards = [
    {
      icon: Upload,
      label: 'Upload Evidence',
      desc: `${evidences.length} item${evidences.length === 1 ? '' : 's'} ingested`,
      href: `/cases/${caseData.id}/evidence`,
      active: true,
      step: 'Step 1',
    },
    {
      icon: Brain,
      label: 'AI OCR & Extraction',
      desc: hasProcessedEvidence ? 'Entities identified' : 'NLP parsing pipeline',
      href: hasEvidence ? `/cases/${caseData.id}/evidence/${evidences[0].id}` : `/cases/${caseData.id}/evidence`,
      active: true,
      step: 'Step 2',
    },
    {
      icon: Network,
      label: 'Network Topology',
      desc: 'Visualise syndicate connections',
      href: `/graph-analysis/${caseData.id}`,
      active: true,
      step: 'Step 3',
    },
    {
      icon: FileText,
      label: 'Investigation Dossier',
      desc: 'Generate printable dossier',
      href: `/reports?case=${caseData.id}`,
      active: true,
      step: 'Step 4',
    },
  ];

  // ── AI pipeline steps ────────────────────────────────────────────────────────
  const aiSteps: { label: string; done: boolean; inProgress?: boolean }[] = [
    { label: 'Evidence Uploaded', done: hasEvidence, inProgress: !hasEvidence },
    { label: 'Content Extracted (OCR)', done: hasProcessedEvidence, inProgress: hasEvidence && !hasProcessedEvidence },
    { label: 'Entities Identified (NER)', done: hasProcessedEvidence, inProgress: hasProcessedEvidence },
    { label: 'Relationship Analysis', done: hasProcessedEvidence, inProgress: false },
    { label: 'Graph Topology Sync', done: hasProcessedEvidence, inProgress: false },
  ];

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* ── BREADCRUMB ────────────────────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Command Center
          </Link>
          <ChevronRight size={12} />
          <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
            Investigations
          </Link>
          <ChevronRight size={12} />
          <span className="text-[#F8FAFC] font-mono text-sky-400">
            {caseData.caseNumber}
          </span>
        </nav>

        {/* ── CASE HEADER ───────────────────────────────────────────────────── */}
        <div className="bg-[#111827] border border-[#263244] rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            {/* Left: ID + title + badges */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold tracking-widest text-sky-400 font-mono">
                  {caseData.caseNumber}
                </span>
                <span className="text-xs text-[#94A3B8] font-mono bg-[#0B1120] border border-[#263244] px-2 py-0.5 rounded">
                  DOCKET #{caseData.id}
                </span>
              </div>
              <h1 className="text-xl font-bold text-[#F8FAFC] leading-snug max-w-2xl">
                {caseData.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Badge
                  label={threat.label}
                  text={threat.text}
                  bg={threat.bg}
                  border={threat.border}
                />
                <Badge
                  label={status.label}
                  text={status.text}
                  bg={status.bg}
                  border={status.border}
                />
                <span className="text-xs text-[#94A3B8] bg-[#1E293B] border border-[#263244] px-2.5 py-0.5 rounded">
                  {caseData.category}
                </span>
              </div>
            </div>

            {/* Right: action buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href={`/cases/${caseData.id}/evidence`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
              >
                <Upload size={14} />
                Add Evidence
              </Link>
              <Link
                href={`/reports?case=${caseData.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E293B] hover:bg-[#283852] text-[#F8FAFC] text-sm font-medium border border-[#263244] transition-colors"
              >
                <Printer size={14} />
                Generate Dossier
              </Link>
            </div>
          </div>
        </div>

        {/* ── PIPELINE CARDS ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="flex flex-col gap-2 bg-[#111827] border border-[#263244] hover:border-sky-500/70 hover:bg-[#0f1f33] rounded-xl p-4 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-sky-900/40 text-sky-400 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                    <Icon size={16} />
                  </div>
                  <span className="text-[10px] font-mono text-[#94A3B8] uppercase">
                    {card.step}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#F8FAFC] tracking-wide block">
                    {card.label}
                  </span>
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed mt-0.5">
                    {card.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-[11px] mt-auto text-sky-400 font-medium">
                  <span>Open Module</span>
                  <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* ── TWO-COLUMN LAYOUT ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">

          {/* ── LEFT COLUMN ────────────────────────────────────────────────── */}
          <div className="space-y-6">

            {/* ── Case Intelligence Q&A Section ── */}
            <CaseIntelligenceQA
              caseData={caseData}
              evidenceCount={evidences.length}
            />

            {/* Attached Evidence Items */}
            <Panel
              title="Custody Evidence Items"
              icon={FolderOpen}
              badge={
                <span className="text-xs font-mono text-sky-400">
                  {evidences.length} Item{evidences.length === 1 ? '' : 's'}
                </span>
              }
            >
              {evidences.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-[#263244] rounded-lg bg-[#0B1120]">
                  <FolderOpen className="w-8 h-8 text-[#94A3B8]/40 mx-auto mb-2" />
                  <p className="text-xs text-[#94A3B8] mb-3">
                    No digital or physical evidence records have been ingested for this docket.
                  </p>
                  <Link
                    href={`/cases/${caseData.id}/evidence`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition-colors"
                  >
                    <Upload size={13} />
                    Ingest First Evidence
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {evidences.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[#0B1120] border border-[#263244] hover:border-[#3b82f6]/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-[#111827] border border-[#263244] text-sky-400">
                          {ev.fileType.includes('pdf') ? (
                            <FileText size={16} />
                          ) : ev.fileType.includes('csv') || ev.fileType.includes('sheet') ? (
                            <FileSpreadsheet size={16} />
                          ) : ev.fileType.includes('image') ? (
                            <ImageIcon size={16} />
                          ) : (
                            <FileCode size={16} />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#F8FAFC]">
                            {ev.fileName}
                          </div>
                          <div className="text-[10px] font-mono text-[#94A3B8]">
                            EVD-{ev.id} • {ev.evidenceType || 'GENERIC'} • {fmt(ev.createdAt)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            ev.processingStatus === 'PROCESSED'
                              ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60'
                              : ev.processingStatus === 'PROCESSING'
                              ? 'text-amber-400 bg-amber-950/60 border-amber-800/60 animate-pulse'
                              : ev.processingStatus === 'ERROR'
                              ? 'text-rose-400 bg-rose-950/60 border-rose-800/60'
                              : 'text-slate-400 bg-slate-900 border-slate-700'
                          }`}
                        >
                          {ev.processingStatus}
                        </span>
                        <Link
                          href={`/cases/${caseData.id}/evidence/${ev.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#172033] hover:bg-sky-950/60 border border-[#263244] hover:border-sky-700 text-[11px] font-medium text-sky-300 transition-colors"
                        >
                          <Eye size={12} />
                          <span>Inspect</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            {/* Case Metadata */}
            <Panel title="Case Metadata" icon={Hash}>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                {[
                  {
                    label: 'FIR Reference',
                    value: caseData.firReference ?? '—',
                    mono: true,
                  },
                  { label: 'Category', value: caseData.category },
                  {
                    label: 'Lead Officer',
                    value: caseData.leadOfficer ?? '—',
                  },
                  {
                    label: 'Department',
                    value: caseData.department ?? '—',
                  },
                  {
                    label: 'Registered',
                    value: fmt(caseData.createdAt),
                  },
                  {
                    label: 'Last Updated',
                    value: fmt(caseData.updatedAt),
                  },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <dt className="text-[11px] uppercase tracking-widest text-[#94A3B8]">
                      {label}
                    </dt>
                    <dd
                      className={`text-[#F8FAFC] ${mono ? 'font-mono text-sky-300' : ''}`}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Panel>

            {/* Incident Brief */}
            <Panel title="Incident Brief" icon={FileText}>
              {caseData.incidentBrief ? (
                <p className="text-sm text-[#CBD5E1] leading-7 whitespace-pre-wrap">
                  {caseData.incidentBrief}
                </p>
              ) : (
                <p className="text-sm text-[#94A3B8] italic">
                  No incident brief recorded.
                </p>
              )}
            </Panel>

            {/* Prime Suspects */}
            <Panel title="Prime Suspects & Persons of Interest" icon={User}>
              {suspects.length > 0 ? (
                <ul className="space-y-2">
                  {suspects.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg bg-[#0B1120] border border-[#263244]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-amber-950/60 border border-amber-800/60 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-amber-400">
                            {i + 1}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-[#F8FAFC]">{s}</span>
                      </div>
                      <Link
                        href={`/intelligence/entities?search=${encodeURIComponent(s)}`}
                        className="text-xs font-mono text-sky-400 hover:underline flex items-center gap-1"
                      >
                        <span>Dossier</span>
                        <ChevronRight size={12} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#94A3B8] italic">
                  No targets or suspects specified in registration docket.
                </p>
              )}
            </Panel>

            {/* Statutory Provisions */}
            <Panel title="Statutory Provisions & Penal Sections" icon={Scale}>
              {sections.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {sections.map((sec, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg bg-violet-950/50 border border-violet-800/50 text-violet-300 text-xs font-mono tracking-wide"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#94A3B8] italic">
                  No penal sections recorded.
                </p>
              )}
            </Panel>
          </div>

          {/* ── RIGHT COLUMN (sticky) ──────────────────────────────────────── */}
          <div className="space-y-4 lg:sticky lg:top-6">

            {/* Classification panel */}
            <Panel title="Classification" icon={Tag}>
              <div className="space-y-4">
                {/* Threat level */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-[#94A3B8] uppercase tracking-widest">
                      Threat Level
                    </span>
                    <Badge
                      label={threat.label}
                      text={threat.text}
                      bg={threat.bg}
                      border={threat.border}
                    />
                  </div>
                  <div className="h-1.5 bg-[#1E293B] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${threat.bar} transition-all`}
                      style={{ width: `${threat.pct}%` }}
                    />
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#94A3B8] uppercase tracking-widest">
                    Docket Status
                  </span>
                  <Badge
                    label={status.label}
                    text={status.text}
                    bg={status.bg}
                    border={status.border}
                  />
                </div>
              </div>
            </Panel>

            {/* Investigation Team */}
            <Panel title="Investigation Unit" icon={Building2}>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-900/50 border border-sky-800/60 flex items-center justify-center shrink-0">
                    <User size={14} className="text-sky-400" />
                  </div>
                  <div>
                    <p className="text-xs text-[#94A3B8] uppercase tracking-widest mb-0.5">
                      Lead Officer
                    </p>
                    <p className="text-sm text-[#F8FAFC]">
                      {caseData.leadOfficer ?? 'Not Assigned'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-900/50 border border-sky-800/60 flex items-center justify-center shrink-0">
                    <Building2 size={14} className="text-sky-400" />
                  </div>
                  <div>
                    <p className="text-xs text-[#94A3B8] uppercase tracking-widest mb-0.5">
                      Department
                    </p>
                    <p className="text-sm text-[#F8FAFC]">
                      {caseData.department ?? 'Not Assigned'}
                    </p>
                  </div>
                </div>
              </div>
            </Panel>

            {/* AI Processing Status */}
            <Panel title="AI Processing Status" icon={Brain}>
              <ol className="space-y-2.5">
                {aiSteps.map((step, i) => (
                  <li key={i} className="flex items-center gap-3">
                    {step.done ? (
                      <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    ) : step.inProgress ? (
                      <Clock size={16} className="text-amber-400 animate-pulse shrink-0" />
                    ) : (
                      <Circle size={16} className="text-[#263244] shrink-0" />
                    )}
                    <span
                      className={`text-xs ${
                        step.done
                          ? 'text-[#F8FAFC] font-medium'
                          : step.inProgress
                          ? 'text-amber-300'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>

            {/* Case Timeline */}
            <Panel title="Docket Timeline" icon={CalendarDays}>
              <ol className="relative border-l border-[#263244] ml-2 space-y-4 pl-5">
                <li>
                  <div className="absolute -left-1.5 mt-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#111827]" />
                  <p className="text-xs text-[#94A3B8] uppercase tracking-widest mb-0.5">
                    Case Registered
                  </p>
                  <p className="text-sm text-[#F8FAFC] font-mono">{fmt(caseData.createdAt)}</p>
                </li>
                <li>
                  <div className="absolute -left-1.5 mt-1 w-3 h-3 rounded-full bg-sky-500 border-2 border-[#111827]" />
                  <p className="text-xs text-[#94A3B8] uppercase tracking-widest mb-0.5">
                    Evidence Ingested
                  </p>
                  <p className="text-sm text-[#F8FAFC] font-mono">{fmt(caseData.updatedAt)}</p>
                </li>
              </ol>
            </Panel>

          </div>
        </div>
      </div>
    </div>
  );
}
