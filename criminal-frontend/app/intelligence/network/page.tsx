'use client';

import { useState, useMemo, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Network,
  Search,
  Filter,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Eye,
  User,
  Building2,
  MapPin,
  CreditCard,
  Shield,
  Layers,
  ArrowRight,
  X,
  ExternalLink,
} from 'lucide-react';

interface GraphNode {
  id: string;
  label: string;
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'ACCOUNT';
  threat: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  x: number;
  y: number;
  cases: string[];
}

interface GraphLink {
  source: string;
  target: string;
  label: string;
  confidence: number;
}

const initialNodes: GraphNode[] = [
  { id: '1', label: 'Vikram Malhotra', type: 'PERSON', threat: 'CRITICAL', x: 400, y: 280, cases: ['INV-2026-0841', 'INV-2026-0792'] },
  { id: '2', label: 'Tariq Hussain', type: 'PERSON', threat: 'HIGH', x: 260, y: 160, cases: ['INV-2026-0841'] },
  { id: '3', label: 'Apex Global Trading', type: 'ORGANIZATION', threat: 'HIGH', x: 560, y: 190, cases: ['INV-2026-0841', 'INV-2026-0655'] },
  { id: '4', label: 'Emirates Islamic Bank', type: 'ACCOUNT', threat: 'MEDIUM', x: 700, y: 270, cases: ['INV-2026-0841'] },
  { id: '5', label: 'Vashi Logistics Park', type: 'LOCATION', threat: 'HIGH', x: 220, y: 360, cases: ['INV-2026-0841'] },
  { id: '6', label: 'Kabir Mehra', type: 'PERSON', threat: 'MEDIUM', x: 380, y: 440, cases: ['INV-2026-0841', 'INV-2026-0792'] },
  { id: '7', label: 'Shelby Holdings Corp', type: 'ORGANIZATION', threat: 'MEDIUM', x: 120, y: 220, cases: ['INV-2026-0655'] },
  { id: '8', label: 'Axis Bank Escrow', type: 'ACCOUNT', threat: 'LOW', x: 550, y: 390, cases: ['INV-2026-0841'] },
];

const initialLinks: GraphLink[] = [
  { source: '1', target: '2', label: 'COMMUNICATED_WITH', confidence: 0.98 },
  { source: '1', target: '3', label: 'TRANSFERRED_FUNDS', confidence: 0.96 },
  { source: '3', target: '4', label: 'WIRED_OFFSHORE', confidence: 0.99 },
  { source: '2', target: '5', label: 'OPERATES_FROM', confidence: 0.92 },
  { source: '2', target: '7', label: 'VEHICLE_LOGISTICS', confidence: 0.94 },
  { source: '1', target: '6', label: 'CO_CONSPIRATOR', confidence: 0.89 },
  { source: '1', target: '8', label: 'ESCROW_DEPOSIT', confidence: 0.95 },
  { source: '6', target: '8', label: 'BENEFICIARY_CLAIM', confidence: 0.91 },
];

function NetworkGraphContent() {
  const searchParams = useSearchParams();
  const highlightEntityName = searchParams.get('entity');

  const [nodes, setNodes] = useState<GraphNode[]>(initialNodes);
  const [links] = useState<GraphLink[]>(initialLinks);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState(highlightEntityName || '');
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (highlightEntityName) {
      const match = nodes.find((n) => n.label.toLowerCase() === highlightEntityName.toLowerCase());
      if (match) {
        setSelectedNode(match);
      }
    }
  }, [highlightEntityName, nodes]);

  // Handle Dragging
  const handleMouseDown = (nodeId: string) => {
    setDraggingNodeId(nodeId);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingNodeId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;

    setNodes((prev) =>
      prev.map((n) => (n.id === draggingNodeId ? { ...n, x, y } : n))
    );
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (filterType !== 'ALL' && n.type !== filterType) return false;
      return true;
    });
  }, [nodes, filterType]);

  const activeNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  const filteredLinks = useMemo(() => {
    return links.filter((l) => activeNodeIds.has(l.source) && activeNodeIds.has(l.target));
  }, [links, activeNodeIds]);

  const getNodeColor = (type: GraphNode['type'], threat: GraphNode['threat']) => {
    if (threat === 'CRITICAL') return '#ef4444';
    switch (type) {
      case 'PERSON':
        return '#3b82f6';
      case 'ORGANIZATION':
        return '#f59e0b';
      case 'LOCATION':
        return '#10b981';
      case 'ACCOUNT':
        return '#8b5cf6';
      default:
        return '#94a3b8';
    }
  };

  const connectedNodes = useMemo(() => {
    if (!selectedNode) return [];
    const directLinks = links.filter(
      (l) => l.source === selectedNode.id || l.target === selectedNode.id
    );
    const result: { node: GraphNode; rel: string }[] = [];
    for (const link of directLinks) {
      const otherId = link.source === selectedNode.id ? link.target : link.source;
      const otherNode = nodes.find((n) => n.id === otherId);
      if (otherNode) {
        result.push({ node: otherNode, rel: link.label });
      }
    }
    return result;
  }, [selectedNode, links, nodes]);

  return (
    <div className="h-[calc(100vh-65px)] bg-[#0B1120] text-[#F8FAFC] flex flex-col overflow-hidden">
      {/* ── Top Bar Controls ────────────────────────────────────────────────── */}
      <div className="px-4 py-3 bg-[#111827] border-b border-[#263244] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded bg-blue-950/60 border border-blue-800/60 text-blue-400">
              <Network className="w-4 h-4" />
            </span>
            <h1 className="text-sm font-bold text-[#F8FAFC] uppercase tracking-wider font-mono">
              Syndicate Network Topology
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#94A3B8] font-mono border-l border-[#263244] pl-3">
            <span>Nodes: <strong className="text-blue-400">{filteredNodes.length}</strong></span>
            <span>•</span>
            <span>Edges: <strong className="text-emerald-400">{filteredLinks.length}</strong></span>
          </div>
        </div>

        {/* Filter & Zoom Controls */}
        <div className="flex items-center gap-2">
          {/* Node Filter */}
          <div className="flex items-center gap-1 bg-[#0B1120] border border-[#263244] rounded px-2 py-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-xs text-[#F8FAFC] focus:outline-none font-mono"
            >
              <option value="ALL">All Node Types</option>
              <option value="PERSON">Persons</option>
              <option value="ORGANIZATION">Organizations</option>
              <option value="LOCATION">Locations</option>
              <option value="ACCOUNT">Accounts</option>
            </select>
          </div>

          {/* Zoom Buttons */}
          <div className="flex items-center bg-[#0B1120] border border-[#263244] rounded">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.15, 2.5))}
              className="p-1.5 hover:text-white text-[#94A3B8] border-r border-[#263244]"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.15, 0.4))}
              className="p-1.5 hover:text-white text-[#94A3B8] border-r border-[#263244]"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setNodes(initialNodes);
              }}
              className="p-1.5 hover:text-white text-[#94A3B8]"
              title="Reset View"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Canvas & Inspector Area ────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* SVG Graph Canvas */}
        <div className="flex-1 relative bg-[#0B1120] overflow-hidden select-none">
          {/* Subtle Grid Background */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #263244 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          <svg
            ref={svgRef}
            className="w-full h-full cursor-crosshair"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          >
            <g transform={`scale(${zoom})`}>
              {/* Links / Edges */}
              {filteredLinks.map((link, idx) => {
                const s = nodes.find((n) => n.id === link.source);
                const t = nodes.find((n) => n.id === link.target);
                if (!s || !t) return null;

                const isConnected =
                  selectedNode && (selectedNode.id === s.id || selectedNode.id === t.id);

                const midX = (s.x + t.x) / 2;
                const midY = (s.y + t.y) / 2;

                return (
                  <g key={idx}>
                    <line
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={isConnected ? '#3b82f6' : '#263244'}
                      strokeWidth={isConnected ? 2.5 : 1.5}
                      strokeDasharray={link.label.includes('COMMUNICATION') ? '4,4' : undefined}
                    />
                    <text
                      x={midX}
                      y={midY - 4}
                      fill={isConnected ? '#93c5fd' : '#64748b'}
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      className="select-none pointer-events-none"
                    >
                      {link.label}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {filteredNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const color = getNodeColor(node.type, node.threat);

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x},${node.y})`}
                    onMouseDown={() => handleMouseDown(node.id)}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                  >
                    {/* Highlight Ring */}
                    {isSelected && (
                      <circle
                        r="24"
                        fill="none"
                        stroke="#60a5fa"
                        strokeWidth="2.5"
                        strokeDasharray="3,3"
                        className="animate-spin origin-center"
                      />
                    )}

                    {/* Outer Glow for Critical */}
                    {node.threat === 'CRITICAL' && (
                      <circle r="18" fill="#ef4444" opacity="0.2" className="animate-pulse" />
                    )}

                    {/* Node Circle */}
                    <circle
                      r="14"
                      fill="#111827"
                      stroke={color}
                      strokeWidth="2.5"
                      className="transition-all hover:scale-110"
                    />

                    {/* Node Label */}
                    <text
                      y="26"
                      fill={isSelected ? '#ffffff' : '#e2e8f0'}
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                      textAnchor="middle"
                      className="select-none pointer-events-none"
                    >
                      {node.label}
                    </text>

                    {/* Node Type Sublabel */}
                    <text
                      y="37"
                      fill="#94a3b8"
                      fontSize="8"
                      fontFamily="monospace"
                      textAnchor="middle"
                      className="select-none pointer-events-none"
                    >
                      {node.type}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Graph Legend */}
          <div className="absolute bottom-4 left-4 bg-[#111827]/90 backdrop-blur-xs border border-[#263244] rounded p-2.5 text-[10px] font-mono space-y-1.5 shadow-lg">
            <div className="text-[#94A3B8] font-bold uppercase tracking-wider mb-1">Graph Legend</div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Person of Interest</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Organization / Shell Front</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Location / Warehouse</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              <span>Account / Transche</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span>Critical Threat Target</span>
            </div>
          </div>
        </div>

        {/* ── Inspector Side Panel ────────────────────────────────────────── */}
        {selectedNode && (
          <div className="w-80 bg-[#111827] border-l border-[#263244] flex flex-col h-full z-10 shadow-2xl">
            {/* Header */}
            <div className="p-3.5 border-b border-[#263244] bg-[#172033] flex items-center justify-between">
              <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F8FAFC] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                Node Inspector
              </h2>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded hover:bg-[#111827] text-[#94A3B8] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC]">{selectedNode.label}</h3>
                <div className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
                  ID: #{selectedNode.id} • {selectedNode.type}
                </div>
              </div>

              {/* Threat badge */}
              <div className="flex items-center justify-between p-2 rounded bg-[#0B1120] border border-[#263244] font-mono text-xs">
                <span className="text-[#94A3B8]">Threat Assessment:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    selectedNode.threat === 'CRITICAL'
                      ? 'text-red-400 bg-red-950/60 border-red-800/60'
                      : selectedNode.threat === 'HIGH'
                      ? 'text-amber-400 bg-amber-950/60 border-amber-800/60'
                      : 'text-blue-400 bg-blue-950/60 border-blue-800/60'
                  }`}
                >
                  {selectedNode.threat}
                </span>
              </div>

              {/* Connected Nodes List */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono font-bold text-[#94A3B8] uppercase">
                  Connected Entities ({connectedNodes.length})
                </div>
                <div className="space-y-1.5">
                  {connectedNodes.map(({ node, rel }) => (
                    <div
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      className="p-2 rounded bg-[#0B1120] hover:bg-[#172033] border border-[#263244] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#F8FAFC]">{node.label}</span>
                        <span className="text-[9px] font-mono text-blue-400">{node.type}</span>
                      </div>
                      <div className="text-[10px] font-mono text-[#94A3B8] mt-0.5">
                        {rel}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Associated Cases */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono font-bold text-[#94A3B8] uppercase">
                  Cross-Docket Matches
                </div>
                <div className="space-y-1">
                  {selectedNode.cases.map((c) => (
                    <div
                      key={c}
                      className="font-mono text-xs text-blue-400 bg-[#0B1120] p-1.5 rounded border border-[#263244]"
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-3 border-t border-[#263244] bg-[#172033]">
              <Link
                href={`/intelligence/entities?search=${encodeURIComponent(selectedNode.label)}`}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors"
              >
                <span>Full Intelligence Dossier</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function NetworkAnalysisPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120] p-6 text-white font-mono">Loading network topology...</div>}>
      <NetworkGraphContent />
    </Suspense>
  );
}
