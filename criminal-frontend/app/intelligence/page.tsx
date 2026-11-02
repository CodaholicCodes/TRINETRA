'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Brain,
  Network,
  Users,
  GitBranch,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Search,
  ExternalLink,
  Layers,
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
  Building2,
  MapPin,
  PhoneCall,
  CreditCard,
} from 'lucide-react';

interface CaseItem {
  id: number;
  caseNumber: string;
  title: string;
  threatLevel: string;
}

export default function IntelligenceOverviewPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('http://localhost:3001/api/get-cases');
        if (res.ok) {
          const data = await res.json();
          setCases(data.cases || []);
        }
      } catch (err) {
        console.error('Error fetching cases:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const prioritySuspects = [
    {
      id: 'ENT-8841',
      name: 'Vikram Malhotra',
      alias: 'The Architect',
      type: 'PERSON',
      threat: 'CRITICAL',
      linkedCases: ['INV-2026-0841', 'INV-2026-0792'],
      lastSeen: 'Mumbai (Sector 18 Vashi)',
      connectionsCount: 28,
      status: 'Active Surveillance',
    },
    {
      id: 'ENT-8842',
      name: 'Tariq Hussain',
      alias: 'Falcon',
      type: 'PERSON',
      threat: 'HIGH',
      linkedCases: ['INV-2026-0841'],
      lastSeen: 'Colaba, Mumbai',
      connectionsCount: 14,
      status: 'POI Intercepted',
    },
    {
      id: 'ENT-8910',
      name: 'Apex Global Trading Ltd',
      alias: 'Front Entity',
      type: 'ORGANIZATION',
      threat: 'HIGH',
      linkedCases: ['INV-2026-0841', 'INV-2026-0655'],
      lastSeen: 'Nariman Point, Mumbai',
      connectionsCount: 39,
      status: 'Escrow Frozen',
    },
    {
      id: 'ENT-9021',
      name: 'Kabir Mehra',
      alias: 'Accountant',
      type: 'PERSON',
      threat: 'MEDIUM',
      linkedCases: ['INV-2026-0841'],
      lastSeen: 'Ahmedabad East',
      connectionsCount: 9,
      status: 'Under Investigation',
    },
  ];

  const crossCaseMatches = [
    {
      identifier: '+91 98110 29481 (Burner SIM)',
      type: 'TELEPHONY_MATCH',
      detected: '2 hours ago',
      cases: [
        { id: 1, number: 'INV-2026-0841', title: 'Operation Shadow Ledger' },
        { id: 2, number: 'INV-2026-0792', title: 'Cyber Syndicate Alpha' },
      ],
      details: 'Identical IMEI registered across Sector 44 cell tower logs in both cases.',
      severity: 'CRITICAL',
    },
    {
      identifier: 'ACC# 908124910281 (Axis Bank)',
      type: 'FINANCIAL_TRANCHE',
      detected: '6 hours ago',
      cases: [
        { id: 1, number: 'INV-2026-0841', title: 'Operation Shadow Ledger' },
        { id: 3, number: 'INV-2026-0655', title: 'Maritime Contraband Intercept' },
      ],
      details: 'Shared remittance beneficiary discovered in OCR extracted bank statements.',
      severity: 'HIGH',
    },
  ];

  const getThreatStyle = (threat: string) => {
    switch (threat) {
      case 'CRITICAL':
        return 'text-red-400 bg-red-950/60 border-red-800/60';
      case 'HIGH':
        return 'text-amber-400 bg-amber-950/60 border-amber-800/60';
      case 'MEDIUM':
        return 'text-blue-400 bg-blue-950/60 border-blue-800/60';
      default:
        return 'text-slate-400 bg-slate-900 border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-4 md:p-6 space-y-6">
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#263244] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase bg-purple-950/70 text-purple-400 border border-purple-800/70 rounded">
              Corroborated Intelligence
            </span>
            <span className="text-xs text-[#94A3B8] font-mono">CROSS-CASE CORRELATION</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Criminal Intelligence & Syndicate Analysis
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Automated entity resolution, multi-hop relationship matrices, and cross-investigation syndicate mapping.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/intelligence/network"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
          >
            <Network className="w-4 h-4" />
            <span>Open Network Topology</span>
          </Link>
        </div>
      </div>

      {/* ── Top Level Stat Cards ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Resolved Entities</div>
          <div className="text-2xl font-bold font-mono text-[#F8FAFC] mt-1">6,421</div>
          <div className="text-[10px] text-blue-400 mt-0.5">Persons, orgs, and nodes</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Mapped Relationships</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">12,842</div>
          <div className="text-[10px] text-[#94A3B8] mt-0.5">Corroborated links</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Cross-Case Matches</div>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">48</div>
          <div className="text-[10px] text-red-400/80 mt-0.5">Shared targets & accounts</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Syndicate Clusters</div>
          <div className="text-2xl font-bold font-mono text-purple-400 mt-1">14</div>
          <div className="text-[10px] text-[#94A3B8] mt-0.5">Active organized networks</div>
        </div>
      </div>

      {/* ── Navigation Quick Cards ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/intelligence/entities"
          className="bg-[#111827] border border-[#263244] hover:border-blue-500/60 p-4 rounded-lg group transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded bg-blue-950/60 border border-blue-800/60 text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h2 className="text-sm font-bold text-[#F8FAFC]">Master Entity Directory</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Search and inspect indexed suspects, shell corporations, registered locations, and contact nodes.
          </p>
        </Link>

        <Link
          href="/intelligence/relationships"
          className="bg-[#111827] border border-[#263244] hover:border-emerald-500/60 p-4 rounded-lg group transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-400">
              <GitBranch className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h2 className="text-sm font-bold text-[#F8FAFC]">Relationship Ledger</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Review corroborated link evidence: money flows, communication intercepts, and co-conspirator ties.
          </p>
        </Link>

        <Link
          href="/intelligence/network"
          className="bg-[#111827] border border-[#263244] hover:border-purple-500/60 p-4 rounded-lg group transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded bg-purple-950/60 border border-purple-800/60 text-purple-400">
              <Network className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h2 className="text-sm font-bold text-[#F8FAFC]">Interactive Network Topology</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Explore dynamic link graphs, node centrality analysis, and multi-tier criminal syndicate hierarchies.
          </p>
        </Link>
      </div>

      {/* ── Cross-Case Alerts Section ────────────────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#263244] pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F8FAFC]">
              Cross-Investigation Link Inferences
            </h2>
          </div>
          <span className="text-[11px] font-mono text-red-400 bg-red-950/60 border border-red-800/60 px-2 py-0.5 rounded">
            2 Matches Detected
          </span>
        </div>

        <div className="space-y-3">
          {crossCaseMatches.map((match, i) => (
            <div key={i} className="bg-[#0B1120] border border-[#263244] rounded p-3 text-xs space-y-2">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-red-400">{match.identifier}</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-red-950/60 text-red-400 border border-red-800/60">
                    {match.severity}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8]">{match.detected}</div>
              </div>
              <p className="text-[#94A3B8]">{match.details}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#263244]/60">
                <span className="text-[11px] text-[#94A3B8] font-mono">Linked Cases:</span>
                {match.cases.map((c) => (
                  <Link
                    key={c.id}
                    href={`/cases/${c.id}`}
                    className="inline-flex items-center gap-1 font-mono text-xs text-blue-400 hover:underline bg-[#172033] px-2 py-0.5 rounded border border-[#263244]"
                  >
                    <span>{c.number}</span>
                    <span className="text-[10px] text-[#94A3B8]">({c.title})</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Priority Persons of Interest (POI) ───────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-[#263244] bg-[#172033] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F8FAFC]">
              Priority Targets & Syndicate Directors
            </h2>
          </div>
          <Link
            href="/intelligence/entities"
            className="text-xs text-blue-400 hover:underline flex items-center gap-1 font-mono"
          >
            <span>View All Entities</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111827] border-b border-[#263244] text-[#94A3B8] font-mono uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Entity ID</th>
                <th className="py-2.5 px-3">Target Name & Alias</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Threat Tier</th>
                <th className="py-2.5 px-3">Associated Cases</th>
                <th className="py-2.5 px-3">Last Known Position</th>
                <th className="py-2.5 px-3">Network Degree</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263244]">
              {prioritySuspects.map((poi) => (
                <tr key={poi.id} className="hover:bg-[#172033]/60 transition-colors">
                  <td className="py-3 px-3 font-mono text-blue-400 whitespace-nowrap">{poi.id}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#F8FAFC]">{poi.name}</div>
                    <div className="text-[11px] text-[#94A3B8] font-mono">Alias: &quot;{poi.alias}&quot;</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#172033] border border-[#263244] text-[#94A3B8]">
                      {poi.type}
                    </span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium border ${getThreatStyle(poi.threat)}`}>
                      {poi.threat}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                      {poi.linkedCases.map((c) => (
                        <span key={c} className="px-1.5 py-0.5 rounded bg-[#172033] border border-[#263244] text-blue-300">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#94A3B8]">{poi.lastSeen}</td>
                  <td className="py-3 px-3 font-mono text-emerald-400">{poi.connectionsCount} nodes</td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/intelligence/entities?search=${encodeURIComponent(poi.name)}`}
                        className="px-2 py-1 rounded bg-[#172033] hover:bg-blue-950/60 border border-[#263244] hover:border-blue-700 text-xs font-medium text-[#F8FAFC] transition-colors"
                      >
                        Dossier
                      </Link>
                      <Link
                        href={`/intelligence/network?entity=${encodeURIComponent(poi.name)}`}
                        className="p-1 rounded bg-[#172033] hover:bg-purple-950/60 border border-[#263244] text-[#94A3B8] hover:text-purple-300"
                        title="View in graph"
                      >
                        <Network className="w-3.5 h-3.5" />
                      </Link>
                    </div>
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
