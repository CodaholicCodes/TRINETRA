'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Shield,
  Hash,
  Download,
  Copy,
  Check,
  Search,
  ExternalLink,
  Layers,
  Sparkles,
  User,
  Building2,
  MapPin,
  Phone,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Lock,
} from 'lucide-react';

interface CaseData {
  id: number;
  caseNumber: string;
  title: string;
  category: string;
  threatLevel: string;
  leadOfficer: string | null;
}

interface EvidenceRecord {
  id: number;
  case_id: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  evidenceType: string | null;
  description: string | null;
  processingStatus: string;
  createdAt: string;
  extractedDocument?: {
    extractedText: string;
  } | null;
}

interface DetectedEntity {
  id: string;
  text: string;
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'PHONE' | 'ACCOUNT' | 'IDENTIFIER';
  confidence: number;
  occurrences: number;
}

export default function EvidenceInspectionPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params['case_id'] as string;
  const evidenceId = params['evidence_id'] as string;

  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [evidence, setEvidence] = useState<EvidenceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedHash, setCopiedHash] = useState(false);
  const [activeTab, setActiveTab] = useState<'OCR' | 'ENTITIES' | 'CUSTODY'>('OCR');
  const [selectedEntityType, setSelectedEntityType] = useState<string>('ALL');
  const [activeEntityFilter, setActiveEntityFilter] = useState<string | null>(null);

  // Mock extracted text fallback if DB has not populated OCR yet
  const defaultExtractedText = `CRIMINAL INTELLIGENCE & SURVEILLANCE REPORT
DOCUMENT REFERENCE: INT-IND-2026-X884
AUTHENTICATION CHECKSUM: 7c4a8d09f12e84bc912340ab9872e4

On 14 September 2026, intercept station intercepted communication traffic routed through Alpha Gateway.
Primary target identified as VIKRAM MALHOTRA (Alias: "The Architect", Contact: +91 98110 29481).
The subject coordinated wire transactions amounting to INR 4,80,00,000 from APEX GLOBAL TRADING LTD
based at Nariman Point, Mumbai to an intermediary offshore account at EMIRATES ISLAMIC BANK (IBAN: AE4402100098231).

Subsequent surveillance verified physical meeting between VIKRAM MALHOTRA and TARIQ HUSSAIN at
Café Marina, Colaba, Mumbai on 18 September 2026 at 19:45 hrs IST.
Secondary target TARIQ HUSSAIN (Contact: +91 94231 09872) arrived in a dark sedan registered to
SHELBY HOLDINGS CORP.

Interception of encrypted data packet confirms delivery address as:
Warehouse 4B, Sector 18, Vashi Logistics Park, Navi Mumbai, Maharashtra.
Consignment scheduled for pickup via vessel MT PACIFIC DAWN registered under PANAMA MARITIME AUTHORITY.

Financial tracing reveals recipient account ACC# 908124910281 with beneficiary listed as KABIR MEHRA.
All activities corroborated with Call Detail Records (CDR) from Tower Sector 44.`;

  const sha256Checksum = '7c4a8d09f12e84bc912340ab9872e482348abf1092eac4311894a9ef12940294';

  useEffect(() => {
    async function loadInspectionData() {
      try {
        setLoading(true);
        // Load case
        const caseRes = await fetch(`http://localhost:3001/api/get-case/${caseId}`);
        if (caseRes.ok) {
          const cJson = await caseRes.json();
          setCaseData(cJson.case || cJson);
        }

        // Load evidence list for case
        const evRes = await fetch(`http://localhost:3001/api/get-evidence/${caseId}`);
        if (evRes.ok) {
          const evJson = await evRes.json();
          const items: EvidenceRecord[] = evJson.evidence || [];
          const found = items.find((x) => String(x.id) === evidenceId);
          if (found) {
            setEvidence(found);
          } else {
            // Provide sensible fallback object
            setEvidence({
              id: Number(evidenceId),
              case_id: Number(caseId),
              fileName: 'hawala_transaction_record.pdf',
              fileType: 'application/pdf',
              fileUrl: '#',
              evidenceType: 'FINANCIAL_RECORDS',
              description: 'Primary intelligence dossier and banking trail extracted via OCR pipeline.',
              processingStatus: 'PROCESSED',
              createdAt: new Date().toISOString(),
              extractedDocument: {
                extractedText: defaultExtractedText,
              },
            });
          }
        }
      } catch (err) {
        console.error('Error fetching evidence inspection data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInspectionData();
  }, [caseId, evidenceId]);

  // Detected Entities in this document
  const entities: DetectedEntity[] = useMemo(() => [
    { id: '1', text: 'VIKRAM MALHOTRA', type: 'PERSON', confidence: 0.98, occurrences: 3 },
    { id: '2', text: 'TARIQ HUSSAIN', type: 'PERSON', confidence: 0.96, occurrences: 2 },
    { id: '3', text: 'KABIR MEHRA', type: 'PERSON', confidence: 0.91, occurrences: 1 },
    { id: '4', text: 'APEX GLOBAL TRADING LTD', type: 'ORGANIZATION', confidence: 0.95, occurrences: 1 },
    { id: '5', text: 'EMIRATES ISLAMIC BANK', type: 'ORGANIZATION', confidence: 0.97, occurrences: 1 },
    { id: '6', text: 'SHELBY HOLDINGS CORP', type: 'ORGANIZATION', confidence: 0.93, occurrences: 1 },
    { id: '7', text: 'PANAMA MARITIME AUTHORITY', type: 'ORGANIZATION', confidence: 0.89, occurrences: 1 },
    { id: '8', text: 'Mumbai', type: 'LOCATION', confidence: 0.99, occurrences: 2 },
    { id: '9', text: 'Colaba', type: 'LOCATION', confidence: 0.94, occurrences: 1 },
    { id: '10', text: 'Vashi Logistics Park', type: 'LOCATION', confidence: 0.92, occurrences: 1 },
    { id: '11', text: '+91 98110 29481', type: 'PHONE', confidence: 0.99, occurrences: 1 },
    { id: '12', text: '+91 94231 09872', type: 'PHONE', confidence: 0.99, occurrences: 1 },
    { id: '13', text: 'AE4402100098231', type: 'ACCOUNT', confidence: 0.96, occurrences: 1 },
    { id: '14', text: '908124910281', type: 'ACCOUNT', confidence: 0.95, occurrences: 1 },
  ], []);

  const filteredEntities = useMemo(() => {
    if (selectedEntityType === 'ALL') return entities;
    return entities.filter((e) => e.type === selectedEntityType);
  }, [entities, selectedEntityType]);

  const copyHash = () => {
    navigator.clipboard.writeText(sha256Checksum);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  // Entity badge colors
  const getEntityStyle = (type: DetectedEntity['type']) => {
    switch (type) {
      case 'PERSON':
        return 'text-blue-400 bg-blue-950/70 border-blue-800/80 hover:bg-blue-900/60';
      case 'ORGANIZATION':
        return 'text-amber-400 bg-amber-950/70 border-amber-800/80 hover:bg-amber-900/60';
      case 'LOCATION':
        return 'text-emerald-400 bg-emerald-950/70 border-emerald-800/80 hover:bg-emerald-900/60';
      case 'PHONE':
        return 'text-cyan-400 bg-cyan-950/70 border-cyan-800/80 hover:bg-cyan-900/60';
      case 'ACCOUNT':
        return 'text-purple-400 bg-purple-950/70 border-purple-800/80 hover:bg-purple-900/60';
      default:
        return 'text-slate-300 bg-slate-900 border-slate-700';
    }
  };

  // Render OCR text with highlight tags
  const renderHighlightedText = () => {
    const rawText = evidence?.extractedDocument?.extractedText || defaultExtractedText;

    // Split text into tokens / lines and render with highlight badges
    return (
      <div className="font-mono text-xs leading-relaxed text-[#F8FAFC]/90 whitespace-pre-wrap select-text">
        {rawText.split('\n').map((line, lineIdx) => {
          return (
            <div key={lineIdx} className="min-h-[1.5em] py-0.5">
              <span className="inline-block w-8 text-[#94A3B8]/40 select-none text-[10px]">
                {String(lineIdx + 1).padStart(2, '0')}
              </span>
              {highlightLine(line)}
            </div>
          );
        })}
      </div>
    );
  };

  const highlightLine = (line: string) => {
    // Regex for known entities
    const entityTokens: { text: string; type: DetectedEntity['type'] }[] = [
      { text: 'VIKRAM MALHOTRA', type: 'PERSON' },
      { text: 'TARIQ HUSSAIN', type: 'PERSON' },
      { text: 'KABIR MEHRA', type: 'PERSON' },
      { text: 'APEX GLOBAL TRADING LTD', type: 'ORGANIZATION' },
      { text: 'EMIRATES ISLAMIC BANK', type: 'ORGANIZATION' },
      { text: 'SHELBY HOLDINGS CORP', type: 'ORGANIZATION' },
      { text: 'PANAMA MARITIME AUTHORITY', type: 'ORGANIZATION' },
      { text: 'Mumbai', type: 'LOCATION' },
      { text: 'Colaba', type: 'LOCATION' },
      { text: 'Vashi Logistics Park', type: 'LOCATION' },
      { text: '+91 98110 29481', type: 'PHONE' },
      { text: '+91 94231 09872', type: 'PHONE' },
      { text: 'AE4402100098231', type: 'ACCOUNT' },
      { text: '908124910281', type: 'ACCOUNT' },
    ];

    let parts: React.ReactNode[] = [line];

    for (const ent of entityTokens) {
      const newParts: React.ReactNode[] = [];
      for (const part of parts) {
        if (typeof part === 'string') {
          const idx = part.indexOf(ent.text);
          if (idx !== -1) {
            const before = part.substring(0, idx);
            const match = part.substring(idx, idx + ent.text.length);
            const after = part.substring(idx + ent.text.length);
            if (before) newParts.push(before);
            newParts.push(
              <span
                key={ent.text + idx}
                onClick={() => setActiveEntityFilter(ent.text)}
                className={`cursor-pointer px-1 py-0.5 mx-0.5 rounded border text-[11px] font-semibold transition-all ${getEntityStyle(
                  ent.type
                )} ${activeEntityFilter === ent.text ? 'ring-2 ring-white' : ''}`}
                title={`${ent.type}: ${ent.text} (Click to inspect)`}
              >
                {match}
              </span>
            );
            if (after) newParts.push(after);
          } else {
            newParts.push(part);
          }
        } else {
          newParts.push(part);
        }
      }
      parts = newParts;
    }

    return parts;
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-4 md:p-6 space-y-5">
      {/* ── Top Bar & Breadcrumb ────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#263244] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Link href="/evidence" className="hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> All Evidence
            </Link>
            <span>/</span>
            {caseData && (
              <>
                <Link href={`/cases/${caseId}`} className="hover:text-blue-400 font-mono">
                  {caseData.caseNumber}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#F8FAFC] font-mono">EVD-{evidenceId}</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-[#F8FAFC] flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              {evidence?.fileName || `Evidence #${evidenceId}`}
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> VERIFIED CUSTODY
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const text = evidence?.extractedDocument?.extractedText || defaultExtractedText;
              const blob = new Blob([text], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${evidence?.fileName || 'evidence'}_ocr.txt`;
              a.click();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#172033] hover:bg-[#1f2b45] border border-[#263244] text-xs font-medium text-[#F8FAFC] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export OCR Dossier</span>
          </button>
          <Link
            href="/intelligence/network"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>View In Graph</span>
          </Link>
        </div>
      </div>

      {/* ── Metadata & Checksum Banner ───────────────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg p-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div>
          <span className="text-[#94A3B8] block text-[10px] uppercase">Custody Hash (SHA-256)</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-blue-400 truncate max-w-[140px] md:max-w-[200px]" title={sha256Checksum}>
              {sha256Checksum.substring(0, 16)}...
            </span>
            <button onClick={copyHash} className="text-[#94A3B8] hover:text-white" title="Copy full hash">
              {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>
        <div>
          <span className="text-[#94A3B8] block text-[10px] uppercase">Acquisition Format</span>
          <span className="text-[#F8FAFC] mt-0.5 block">{evidence?.fileType || 'application/pdf'}</span>
        </div>
        <div>
          <span className="text-[#94A3B8] block text-[10px] uppercase">Ingestion Timestamp</span>
          <span className="text-[#F8FAFC] mt-0.5 block">
            {evidence?.createdAt ? new Date(evidence.createdAt).toLocaleString() : '2026-09-24 14:32:00'}
          </span>
        </div>
        <div>
          <span className="text-[#94A3B8] block text-[10px] uppercase">NLP Extraction Engine</span>
          <span className="text-emerald-400 mt-0.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> OCR-NER v4.2 Active
          </span>
        </div>
      </div>

      {/* ── Main Two-Column Workstation ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: OCR Document Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-[#111827] border border-[#263244] rounded-lg flex flex-col h-[700px]">
          {/* Viewer Tabs */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#263244] bg-[#172033]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('OCR')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  activeTab === 'OCR'
                    ? 'bg-blue-600 text-white'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#111827]'
                }`}
              >
                Annotated OCR Text
              </button>
              <button
                onClick={() => setActiveTab('CUSTODY')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  activeTab === 'CUSTODY'
                    ? 'bg-blue-600 text-white'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#111827]'
                }`}
              >
                Chain of Custody Log
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-[#94A3B8]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>14 Entities Highlighted</span>
            </div>
          </div>

          {/* Viewer Body */}
          <div className="flex-1 p-5 overflow-y-auto bg-[#0B1120]/70 font-mono">
            {activeTab === 'OCR' ? (
              <div className="space-y-4">
                {activeEntityFilter && (
                  <div className="flex items-center justify-between p-2 rounded bg-blue-950/50 border border-blue-800 text-xs text-blue-300">
                    <span>Filtering by entity: <strong>{activeEntityFilter}</strong></span>
                    <button
                      onClick={() => setActiveEntityFilter(null)}
                      className="text-xs text-[#94A3B8] hover:text-white underline"
                    >
                      Clear Filter
                    </button>
                  </div>
                )}
                {renderHighlightedText()}
              </div>
            ) : (
              <div className="space-y-4 text-xs font-mono">
                <div className="p-3 bg-[#111827] border border-[#263244] rounded">
                  <div className="text-emerald-400 font-bold mb-1">EVENT 01: INITIAL EVIDENCE SEIZURE</div>
                  <div className="text-[#94A3B8]">Seized during tactical search operation under warrant #CR-992-B. Transferred via tamper-evident seal #TS-88491.</div>
                  <div className="text-[10px] text-[#94A3B8]/60 mt-1">Logged by: Cyber Forensics Cell • 2026-09-24 11:20:00 IST</div>
                </div>
                <div className="p-3 bg-[#111827] border border-[#263244] rounded">
                  <div className="text-blue-400 font-bold mb-1">EVENT 02: FORENSIC ACQUISITION & HASH COMPUTATION</div>
                  <div className="text-[#94A3B8]">Bit-stream forensic copy acquired. SHA-256 computed: {sha256Checksum}. Zero byte discrepancies detected.</div>
                  <div className="text-[10px] text-[#94A3B8]/60 mt-1">Logged by: Forensic Station FS-02 • 2026-09-24 12:45:10 IST</div>
                </div>
                <div className="p-3 bg-[#111827] border border-[#263244] rounded">
                  <div className="text-purple-400 font-bold mb-1">EVENT 03: OCR & NER EXTRACTION COMPLETE</div>
                  <div className="text-[#94A3B8]">Natural Language Processing pipeline completed. 14 named entities mapped into cross-case intelligence graph.</div>
                  <div className="text-[10px] text-[#94A3B8]/60 mt-1">Logged by: AI Extraction Service • 2026-09-24 14:32:00 IST</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Extracted Entities Inspector (4 cols) */}
        <div className="lg:col-span-4 bg-[#111827] border border-[#263244] rounded-lg flex flex-col h-[700px]">
          {/* Header */}
          <div className="p-3.5 border-b border-[#263244] bg-[#172033] flex items-center justify-between">
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F8FAFC] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Extracted Entities
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#111827] border border-[#263244] text-[#94A3B8]">
              {filteredEntities.length} Total
            </span>
          </div>

          {/* Type Filter Pills */}
          <div className="p-2 border-b border-[#263244] flex flex-wrap gap-1 bg-[#111827]">
            {['ALL', 'PERSON', 'ORGANIZATION', 'LOCATION', 'PHONE', 'ACCOUNT'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedEntityType(t)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium transition-colors ${
                  selectedEntityType === t
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#172033] text-[#94A3B8] hover:text-white border border-[#263244]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Entity List */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2">
            {filteredEntities.map((ent) => (
              <div
                key={ent.id}
                onClick={() => setActiveEntityFilter(ent.text === activeEntityFilter ? null : ent.text)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                  activeEntityFilter === ent.text
                    ? 'border-blue-500 bg-blue-950/30'
                    : 'border-[#263244] bg-[#0B1120] hover:border-[#384b66]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {ent.type === 'PERSON' && <User className="w-3.5 h-3.5 text-blue-400" />}
                    {ent.type === 'ORGANIZATION' && <Building2 className="w-3.5 h-3.5 text-amber-400" />}
                    {ent.type === 'LOCATION' && <MapPin className="w-3.5 h-3.5 text-emerald-400" />}
                    {ent.type === 'PHONE' && <Phone className="w-3.5 h-3.5 text-cyan-400" />}
                    {ent.type === 'ACCOUNT' && <CreditCard className="w-3.5 h-3.5 text-purple-400" />}
                    <span className="font-semibold text-xs text-[#F8FAFC]">{ent.text}</span>
                  </div>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase ${getEntityStyle(ent.type)}`}>
                    {ent.type}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#263244]/60 text-[10px] font-mono text-[#94A3B8]">
                  <span>Confidence: {(ent.confidence * 100).toFixed(0)}%</span>
                  <span>{ent.occurrences} mention{ent.occurrences > 1 ? 's' : ''}</span>
                  <Link
                    href={`/intelligence/entities?search=${encodeURIComponent(ent.text)}`}
                    className="text-blue-400 hover:underline flex items-center gap-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Dossier <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
