'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  Shield,
  Network,
  ExternalLink,
  User,
  Building2,
  MapPin,
  Phone,
  CreditCard,
  Car,
  AlertTriangle,
  ChevronRight,
  X,
  FileText,
  Clock,
  Briefcase,
} from 'lucide-react';

interface EntityRecord {
  id: string;
  name: string;
  aliases: string[];
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'PHONE' | 'VEHICLE' | 'ACCOUNT';
  threatLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  role: string;
  linkedCases: string[];
  connectionsCount: number;
  lastSeenLocation: string;
  lastUpdated: string;
  phones: string[];
  accounts: string[];
  notes: string;
}

const mockEntities: EntityRecord[] = [
  {
    id: 'ENT-8841',
    name: 'Vikram Malhotra',
    aliases: ['The Architect', 'V.M.', 'Vicky Dubai'],
    type: 'PERSON',
    threatLevel: 'CRITICAL',
    role: 'Syndicate Mastermind / Hawala Coordinator',
    linkedCases: ['INV-2026-0841', 'INV-2026-0792'],
    connectionsCount: 28,
    lastSeenLocation: 'Sector 18, Vashi Logistics Park, Navi Mumbai',
    lastUpdated: '2026-09-24',
    phones: ['+91 98110 29481', '+971 50 128 9942'],
    accounts: ['ACC# 908124910281 (Axis)', 'IBAN: AE4402100098231'],
    notes: 'Primary financier orchestrating transshipments across western maritime corridor.',
  },
  {
    id: 'ENT-8842',
    name: 'Tariq Hussain',
    aliases: ['Falcon', 'T.H.'],
    type: 'PERSON',
    threatLevel: 'HIGH',
    role: 'Logistics Facilitator & Ground Ops',
    linkedCases: ['INV-2026-0841'],
    connectionsCount: 14,
    lastSeenLocation: 'Colaba, Mumbai',
    lastUpdated: '2026-09-23',
    phones: ['+91 94231 09872'],
    accounts: ['ACC# 440192831002 (HDFC)'],
    notes: 'Direct courier handling safehouse access and physical cash transit.',
  },
  {
    id: 'ENT-8910',
    name: 'Apex Global Trading Ltd',
    aliases: ['Apex FZE'],
    type: 'ORGANIZATION',
    threatLevel: 'HIGH',
    role: 'Shell Trading Corporation',
    linkedCases: ['INV-2026-0841', 'INV-2026-0655'],
    connectionsCount: 39,
    lastSeenLocation: 'Nariman Point, Mumbai',
    lastUpdated: '2026-09-22',
    phones: ['+91 22 6690 1240'],
    accounts: ['Escrow Account #881920 (Emirates Islamic)'],
    notes: 'Front entity utilized for over-invoicing and structuring offshore capital flows.',
  },
  {
    id: 'ENT-9021',
    name: 'Kabir Mehra',
    aliases: ['Accountant', 'Munshi'],
    type: 'PERSON',
    threatLevel: 'MEDIUM',
    role: 'Bookkeeper & Ledger Custodian',
    linkedCases: ['INV-2026-0841', 'INV-2026-0792'],
    connectionsCount: 9,
    lastSeenLocation: 'Ahmedabad East, Gujarat',
    lastUpdated: '2026-09-20',
    phones: ['+91 97120 44821'],
    accounts: ['ACC# 30918230192 (ICICI)'],
    notes: 'Maintains encrypted offline Excel spreadsheets for illicit book balances.',
  },
  {
    id: 'ENT-9104',
    name: 'Shelby Holdings Corp',
    aliases: ['Shelby Logistics'],
    type: 'ORGANIZATION',
    threatLevel: 'MEDIUM',
    role: 'Commercial Fleet Carrier',
    linkedCases: ['INV-2026-0655'],
    connectionsCount: 16,
    lastSeenLocation: 'Nhava Sheva, Maharashtra',
    lastUpdated: '2026-09-19',
    phones: ['+91 22 2724 9900'],
    accounts: ['Corporate Current ACC #00129481'],
    notes: 'Holds fleet licenses for heavy container flatbeds operating near port terminals.',
  },
  {
    id: 'ENT-9205',
    name: 'Vashi Logistics Park, Warehouse 4B',
    aliases: ['Safehouse Beta'],
    type: 'LOCATION',
    threatLevel: 'HIGH',
    role: 'Illicit Transshipment Staging Site',
    linkedCases: ['INV-2026-0841'],
    connectionsCount: 22,
    lastSeenLocation: 'Sector 18, Vashi, Navi Mumbai',
    lastUpdated: '2026-09-21',
    phones: [],
    accounts: [],
    notes: 'Monitored under covert optical surveillance; frequent night deliveries observed.',
  },
];

function EntitiesContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [entities] = useState<EntityRecord[]>(mockEntities);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedThreat, setSelectedThreat] = useState('ALL');
  const [selectedEntity, setSelectedEntity] = useState<EntityRecord | null>(null);

  const filtered = useMemo(() => {
    return entities.filter((ent) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !searchQuery ||
        ent.name.toLowerCase().includes(q) ||
        ent.aliases.some((a) => a.toLowerCase().includes(q)) ||
        ent.id.toLowerCase().includes(q) ||
        ent.role.toLowerCase().includes(q) ||
        ent.phones.some((p) => p.includes(q)) ||
        ent.accounts.some((acc) => acc.toLowerCase().includes(q));

      const matchType = selectedType === 'ALL' || ent.type === selectedType;
      const matchThreat = selectedThreat === 'ALL' || ent.threatLevel === selectedThreat;

      return matchSearch && matchType && matchThreat;
    });
  }, [entities, searchQuery, selectedType, selectedThreat]);

  const getThreatBadge = (threat: EntityRecord['threatLevel']) => {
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

  const getTypeIcon = (type: EntityRecord['type']) => {
    switch (type) {
      case 'PERSON':
        return <User className="w-4 h-4 text-blue-400" />;
      case 'ORGANIZATION':
        return <Building2 className="w-4 h-4 text-amber-400" />;
      case 'LOCATION':
        return <MapPin className="w-4 h-4 text-emerald-400" />;
      case 'PHONE':
        return <Phone className="w-4 h-4 text-cyan-400" />;
      case 'VEHICLE':
        return <Car className="w-4 h-4 text-purple-400" />;
      case 'ACCOUNT':
        return <CreditCard className="w-4 h-4 text-violet-400" />;
      default:
        return <Briefcase className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-4 md:p-6 space-y-6">
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#263244] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase bg-blue-950/70 text-blue-400 border border-blue-800/70 rounded">
              Entity Directory
            </span>
            <span className="text-xs text-[#94A3B8] font-mono">RESOLVED SUBJECTS & TARGETS</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Master Entity Intelligence Directory
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Indexed suspects, affiliated organizations, critical locations, and communications hardware across active dockets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/intelligence/network"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
          >
            <Network className="w-3.5 h-3.5" />
            <span>Syndicate Graph</span>
          </Link>
        </div>
      </div>

      {/* ── Metric Summary ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Total Indexed Entities</div>
          <div className="text-2xl font-bold font-mono text-[#F8FAFC] mt-1">6,421</div>
          <div className="text-[10px] text-blue-400 mt-0.5">Global registry</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Identified Persons</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">1,842</div>
          <div className="text-[10px] text-[#94A3B8] mt-0.5">Suspects & associates</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Corporate / Shell Entities</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">620</div>
          <div className="text-[10px] text-[#94A3B8] mt-0.5">Commercial fronts</div>
        </div>
        <div className="bg-[#111827] border border-[#263244] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Critical Tier Targets</div>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">48</div>
          <div className="text-[10px] text-red-400/80 mt-0.5">High alert status</div>
        </div>
      </div>

      {/* ── Filters & Search ────────────────────────────────────────────────── */}
      <div className="bg-[#111827] border border-[#263244] rounded-lg p-3.5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search by name, alias, phone, bank account, or entity ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0B1120] border border-[#263244] rounded pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-[#0B1120] border border-[#263244] rounded px-2.5 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="ALL">All Entity Types</option>
            <option value="PERSON">Persons</option>
            <option value="ORGANIZATION">Organizations</option>
            <option value="LOCATION">Locations</option>
            <option value="PHONE">Telephony Nodes</option>
            <option value="VEHICLE">Vehicles</option>
          </select>

          <select
            value={selectedThreat}
            onChange={(e) => setSelectedThreat(e.target.value)}
            className="bg-[#0B1120] border border-[#263244] rounded px-2.5 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="ALL">All Threat Tiers</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* ── Entity Grid ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ent) => (
          <div
            key={ent.id}
            onClick={() => setSelectedEntity(ent)}
            className="bg-[#111827] border border-[#263244] hover:border-blue-500/70 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg flex flex-col justify-between space-y-3 group"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded bg-[#0B1120] border border-[#263244]">
                    {getTypeIcon(ent.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#F8FAFC] group-hover:text-blue-400 transition-colors">
                      {ent.name}
                    </h3>
                    <div className="text-[10px] font-mono text-[#94A3B8]">
                      {ent.id} • {ent.type}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${getThreatBadge(ent.threatLevel)}`}>
                  {ent.threatLevel}
                </span>
              </div>

              {ent.aliases.length > 0 && (
                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-[#94A3B8] font-mono">Aliases:</span>
                  {ent.aliases.map((a) => (
                    <span key={a} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#0B1120] border border-[#263244] text-[#F8FAFC]">
                      &quot;{a}&quot;
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs text-[#94A3B8] mt-2 line-clamp-2">
                {ent.role}
              </p>
            </div>

            <div className="pt-3 border-t border-[#263244] flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
              <span className="text-emerald-400">{ent.connectionsCount} graph links</span>
              <span className="flex items-center gap-1 text-blue-400 group-hover:translate-x-0.5 transition-transform">
                View Dossier <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Detail Flyout / Modal ────────────────────────────────────────────── */}
      {selectedEntity && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#263244] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-xs">
            <div className="flex items-start justify-between gap-4 border-b border-[#263244] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244]">
                  {getTypeIcon(selectedEntity.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#F8FAFC]">{selectedEntity.name}</h2>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${getThreatBadge(selectedEntity.threatLevel)}`}>
                      {selectedEntity.threatLevel}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#94A3B8]">
                    {selectedEntity.id} • {selectedEntity.type} • {selectedEntity.role}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedEntity(null)}
                className="p-1.5 rounded hover:bg-[#172033] text-[#94A3B8] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dossier Information Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#0B1120] border border-[#263244] p-3 rounded">
                <span className="text-[#94A3B8] block text-[10px] uppercase font-mono">Known Aliases</span>
                <span className="text-[#F8FAFC] mt-1 block font-mono font-medium">
                  {selectedEntity.aliases.join(', ') || 'None recorded'}
                </span>
              </div>
              <div className="bg-[#0B1120] border border-[#263244] p-3 rounded">
                <span className="text-[#94A3B8] block text-[10px] uppercase font-mono">Last Known Position</span>
                <span className="text-[#F8FAFC] mt-1 block font-medium">
                  {selectedEntity.lastSeenLocation}
                </span>
              </div>
            </div>

            {/* Phones & Accounts */}
            <div className="space-y-3">
              <div>
                <h4 className="font-mono text-[#94A3B8] uppercase text-[10px] mb-1.5">Associated Intercept Contacts</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedEntity.phones.map((p) => (
                    <span key={p} className="font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-1 rounded">
                      {p}
                    </span>
                  ))}
                  {selectedEntity.phones.length === 0 && <span className="text-[#94A3B8]">No phone records</span>}
                </div>
              </div>

              <div>
                <h4 className="font-mono text-[#94A3B8] uppercase text-[10px] mb-1.5">Traced Financial Accounts</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedEntity.accounts.map((acc) => (
                    <span key={acc} className="font-mono text-purple-400 bg-purple-950/60 border border-purple-800/60 px-2 py-1 rounded">
                      {acc}
                    </span>
                  ))}
                  {selectedEntity.accounts.length === 0 && <span className="text-[#94A3B8]">No account records</span>}
                </div>
              </div>
            </div>

            {/* Linked Cases */}
            <div>
              <h4 className="font-mono text-[#94A3B8] uppercase text-[10px] mb-1.5">Active Associated Investigations</h4>
              <div className="flex flex-wrap gap-2">
                {selectedEntity.linkedCases.map((c) => (
                  <span key={c} className="font-mono text-blue-400 bg-blue-950/60 border border-blue-800/60 px-2.5 py-1 rounded">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Field Notes */}
            <div className="p-3 bg-[#0B1120] border border-[#263244] rounded">
              <span className="text-[#94A3B8] block text-[10px] uppercase font-mono mb-1">Intelligence Assessment Notes</span>
              <p className="text-[#F8FAFC] leading-relaxed">{selectedEntity.notes}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#263244]">
              <button
                onClick={() => setSelectedEntity(null)}
                className="px-3 py-1.5 rounded bg-[#172033] hover:bg-[#1f2b45] border border-[#263244] text-[#F8FAFC]"
              >
                Close Dossier
              </button>
              <Link
                href={`/intelligence/network?entity=${encodeURIComponent(selectedEntity.name)}`}
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 font-semibold text-white flex items-center gap-1.5"
              >
                <Network className="w-3.5 h-3.5" />
                <span>Locate In Topology Graph</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EntityDirectoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120] p-6 text-white">Loading entity directory...</div>}>
      <EntitiesContent />
    </Suspense>
  );
}
