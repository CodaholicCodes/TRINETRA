'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  GitBranch,
  Search,
  Filter,
  ArrowRight,
  Shield,
  Network,
  Download,
  Plus,
  CheckCircle2,
  FileText,
  DollarSign,
  PhoneCall,
  Users,
  Building2,
  Car,
} from 'lucide-react';

interface Relationship {
  id: string;
  sourceEntity: string;
  sourceType: 'PERSON' | 'ORGANIZATION';
  predicate: string;
  targetEntity: string;
  targetType: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'ACCOUNT' | 'VEHICLE';
  confidence: number;
  corroboratingEvidence: string;
  evidenceId: number;
  caseNumber: string;
  caseId: number;
  firstObserved: string;
  category: 'COMMUNICATION' | 'FINANCIAL' | 'CONSPIRACY' | 'AFFILIATION' | 'LOGISTICS';
}

const mockRelationships: Relationship[] = [
  {
    id: 'REL-001',
    sourceEntity: 'Vikram Malhotra',
    sourceType: 'PERSON',
    predicate: 'TRANSFERRED_FUNDS',
    targetEntity: 'Apex Global Trading Ltd',
    targetType: 'ORGANIZATION',
    confidence: 0.98,
    corroboratingEvidence: 'Axis Bank Swift Ledger & Escrow Statements',
    evidenceId: 106,
    caseNumber: 'INV-2026-0841',
    caseId: 1,
    firstObserved: '2026-09-14',
    category: 'FINANCIAL',
  },
  {
    id: 'REL-002',
    sourceEntity: 'Vikram Malhotra',
    sourceType: 'PERSON',
    predicate: 'COMMUNICATED_WITH',
    targetEntity: 'Tariq Hussain',
    targetType: 'PERSON',
    confidence: 0.97,
    corroboratingEvidence: 'Tower Sector 44 CDR Intercepts (34 Calls)',
    evidenceId: 103,
    caseNumber: 'INV-2026-0841',
    caseId: 1,
    firstObserved: '2026-09-12',
    category: 'COMMUNICATION',
  },
  {
    id: 'REL-003',
    sourceEntity: 'Tariq Hussain',
    sourceType: 'PERSON',
    predicate: 'OPERATES_FROM',
    targetEntity: 'Vashi Logistics Park, Warehouse 4B',
    targetType: 'LOCATION',
    confidence: 0.92,
    corroboratingEvidence: 'CCTV Surveillance Safehouse Entry Logs',
    evidenceId: 102,
    caseNumber: 'INV-2026-0841',
    caseId: 1,
    firstObserved: '2026-09-18',
    category: 'LOGISTICS',
  },
  {
    id: 'REL-004',
    sourceEntity: 'Apex Global Trading Ltd',
    sourceType: 'ORGANIZATION',
    predicate: 'WIRED_TO_OFFSHORE',
    targetEntity: 'Emirates Islamic Bank (AE4402100098231)',
    targetType: 'ACCOUNT',
    confidence: 0.99,
    corroboratingEvidence: 'Intercepted Hawala Ledger Q3',
    evidenceId: 101,
    caseNumber: 'INV-2026-0841',
    caseId: 1,
    firstObserved: '2026-09-15',
    category: 'FINANCIAL',
  },
  {
    id: 'REL-005',
    sourceEntity: 'Tariq Hussain',
    sourceType: 'PERSON',
    predicate: 'CO-CONSPIRATOR',
    targetEntity: 'Kabir Mehra',
    targetType: 'PERSON',
    confidence: 0.89,
    corroboratingEvidence: 'Decrypted Signal Chat Logs',
    evidenceId: 105,
    caseNumber: 'INV-2026-0792',
    caseId: 2,
    firstObserved: '2026-09-20',
    category: 'CONSPIRACY',
  },
  {
    id: 'REL-006',
    sourceEntity: 'Shelby Holdings Corp',
    sourceType: 'ORGANIZATION',
    predicate: 'VEHICLE_REGISTERED_TO',
    targetEntity: 'Dark Sedan (MH-02-CB-9941)',
    targetType: 'VEHICLE',
    confidence: 0.95,
    corroboratingEvidence: 'RTO Vehicle Registration Database Dump',
    evidenceId: 104,
    caseNumber: 'INV-2026-0655',
    caseId: 3,
    firstObserved: '2026-09-17',
    category: 'AFFILIATION',
  },
];

export default function RelationshipsPage() {
  const [relationships, setRelationships] = useState<Relationship[]>(mockRelationships);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return relationships.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !searchQuery ||
        r.sourceEntity.toLowerCase().includes(q) ||
        r.targetEntity.toLowerCase().includes(q) ||
        r.predicate.toLowerCase().includes(q) ||
        r.caseNumber.toLowerCase().includes(q) ||
        r.corroboratingEvidence.toLowerCase().includes(q);

      const matchCat = selectedCategory === 'ALL' || r.category === selectedCategory;

      return matchSearch && matchCat;
    });
  }, [relationships, searchQuery, selectedCategory]);

  const getPredicateBadge = (predicate: string, category: Relationship['category']) => {
    switch (category) {
      case 'FINANCIAL':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60';
      case 'COMMUNICATION':
        return 'text-blue-400 bg-blue-950/60 border-blue-800/60';
      case 'CONSPIRACY':
        return 'text-red-400 bg-red-950/60 border-red-800/60';
      case 'LOGISTICS':
        return 'text-purple-400 bg-purple-950/60 border-purple-800/60';
      default:
        return 'text-amber-400 bg-amber-950/60 border-amber-800/60';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-4 md:p-6 space-y-6">
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#263244] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase bg-emerald-950/70 text-emerald-400 border border-emerald-800/70 rounded">
              Relational Matrix
            </span>
            <span className="text-xs text-[#94A3B8] font-mono">LINK EVIDENCE LEDGER</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Entity Relationships & Link Evidence
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Corroborated transactional, communication, and conspiracy associations between indexed persons and organizations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/intelligence/network"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
          >
            <Network className="w-3.5 h-3.5" />
            <span>View Graph Topology</span>
          </Link>
        </div>
      </div>

      {/* ── Search & Filter Bar ─────────────────────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg p-3.5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search source entity, target entity, predicate, case number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0B1120] border border-[#263244] rounded pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#0B1120] border border-[#263244] rounded px-2.5 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="ALL">All Categories</option>
            <option value="FINANCIAL">Financial Transfers</option>
            <option value="COMMUNICATION">Communications & CDR</option>
            <option value="CONSPIRACY">Co-Conspirators</option>
            <option value="LOGISTICS">Logistics & Locations</option>
            <option value="AFFILIATION">Affiliations</option>
          </select>
        </div>
      </div>

      {/* ── Relationships Table ─────────────────────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#172033] border-b border-[#263244] text-[#94A3B8] font-mono uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Rel ID</th>
                <th className="py-2.5 px-3">Source Entity</th>
                <th className="py-2.5 px-3 text-center">Relationship Predicate</th>
                <th className="py-2.5 px-3">Target Entity</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Corroborating Evidence</th>
                <th className="py-2.5 px-3">Case</th>
                <th className="py-2.5 px-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263244]">
              {filtered.map((rel) => (
                <tr key={rel.id} className="hover:bg-[#172033]/60 transition-colors">
                  <td className="py-3 px-3 font-mono text-[#94A3B8] whitespace-nowrap">{rel.id}</td>

                  {/* Source Entity */}
                  <td className="py-3 px-3 font-semibold text-[#F8FAFC] whitespace-nowrap">
                    <Link
                      href={`/intelligence/entities?search=${encodeURIComponent(rel.sourceEntity)}`}
                      className="hover:text-blue-400 hover:underline"
                    >
                      {rel.sourceEntity}
                    </Link>
                  </td>

                  {/* Predicate */}
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-mono font-medium border ${getPredicateBadge(
                      rel.predicate,
                      rel.category
                    )}`}>
                      {rel.predicate}
                    </span>
                  </td>

                  {/* Target Entity */}
                  <td className="py-3 px-3 font-semibold text-[#F8FAFC] whitespace-nowrap">
                    <Link
                      href={`/intelligence/entities?search=${encodeURIComponent(rel.targetEntity)}`}
                      className="hover:text-blue-400 hover:underline"
                    >
                      {rel.targetEntity}
                    </Link>
                  </td>

                  {/* Confidence */}
                  <td className="py-3 px-3 font-mono text-emerald-400 whitespace-nowrap">
                    {(rel.confidence * 100).toFixed(0)}%
                  </td>

                  {/* Corroborating Evidence */}
                  <td className="py-3 px-3 text-[#94A3B8] max-w-[240px]">
                    <div className="line-clamp-1">{rel.corroboratingEvidence}</div>
                  </td>

                  {/* Case */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <Link
                      href={`/cases/${rel.caseId}`}
                      className="font-mono text-blue-400 hover:underline"
                    >
                      {rel.caseNumber}
                    </Link>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <Link
                      href={`/cases/${rel.caseId}/evidence/${rel.evidenceId}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#172033] hover:bg-blue-950/60 border border-[#263244] hover:border-blue-700 text-xs text-[#F8FAFC] transition-colors"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Evidence</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
