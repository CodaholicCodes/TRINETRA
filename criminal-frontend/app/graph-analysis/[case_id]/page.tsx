"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import cytoscape, { type Core, type EdgeSingular, type EventObject, type LayoutOptions, type NodeSingular } from "cytoscape";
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
  ChevronDown,
  FileText,
  AlertTriangle,
  FolderOpen,
  ArrowLeft,
  Crosshair,
  FileCheck,
  Calendar,
  DollarSign,
  PhoneCall,
  BadgeAlert,
  SlidersHorizontal,
  Compass,
  Sparkles,
  Terminal,
  HelpCircle,
} from "lucide-react";
import CaseIntelligenceQA from "@/components/cases/CaseIntelligenceQA";

// ============================================================
// Types
// ============================================================

interface CaseData {
  id: number;
  caseNumber: string;
  firReference: string | null;
  title: string;
  category: string;
  threatLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  leadOfficer: string | null;
  department: string | null;
  targetSuspects: string | null;
  incidentBrief: string | null;
}

interface GraphNodeData {
  id: string;
  label: string;
  type: string;
  evidenceId?: number | null;
  evidenceFileName?: string | null;
  evidenceFileType?: string | null;
}

interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  label: string;
  confidence?: number | null;
  relationshipCount?: number;
  transactions?: {
    id: string;
    confidence: number | null;
    metadata: Record<string, unknown> | null;
    evidenceIds: number[];
    evidenceFileNames: string[];
  }[];
  evidenceIds?: number[];
  evidenceId?: number | null;
  evidenceFileName?: string | null;
  evidenceFileType?: string | null;
}

interface CaseItem {
  id: number;
  caseNumber: string;
  firReference: string | null;
  title: string;
  threatLevel: string;
  category: string;
}

// ============================================================
// Helpers & SVG Icon Extraction
// ============================================================

/**
 * Extracts clean inline SVG icons for Cytoscape node backgrounds
 * based automatically on entity.type.
 */
function getEntityIconSvg(typeStr?: string, strokeColor: string = "#FFFFFF"): string {
  const norm = (typeStr || "unknown").trim().toLowerCase().replace(/[\s-]+/g, "_");
  let path = "";

  if (norm.includes("person") || norm.includes("suspect")) {
    path = '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>';
  } else if (norm.includes("account") || norm.includes("upi") || norm.includes("payment")) {
    path = '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>';
  } else if (norm.includes("money") || norm.includes("amount") || norm.includes("transaction")) {
    path = '<path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3a4 4 0 0 0 0-8"/>';
  } else if (norm.includes("organization") || norm.includes("company")) {
    path = '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>';
  } else if (norm.includes("location") || norm.includes("address")) {
    path = '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>';
  } else if (norm.includes("phone") || norm.includes("mobile") || norm.includes("cdr")) {
    path = '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>';
  } else if (norm.includes("crime") || norm.includes("weapon") || norm.includes("offense")) {
    path = '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>';
  } else if (norm.includes("vehicle")) {
    path = '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C2.1 10.7 2 11.1 2 11.5V16c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>';
  } else if (norm.includes("date") || norm.includes("time")) {
    path = '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>';
  } else if (norm.includes("upi")) {
    path = '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>';
  } else {
    path = '<circle cx="12" cy="12" r="3"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><circle cx="5" cy="18" r="2"/><line x1="12" x2="19" y1="9" y2="6"/><line x1="12" x2="5" y1="9" y2="6"/><line x1="12" x2="19" y1="15" y2="18"/><line x1="12" x2="5" y1="15" y2="18"/>';
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ENTITY_CONFIG: Record<
  string,
  { label: string; color: string; border: string; icon: React.ElementType }
> = {
  person: { label: "Person of Interest", color: "#315A76", border: "#A9C3D0", icon: User },
  bank_account: { label: "Bank Account", color: "#625174", border: "#B9A8C8", icon: CreditCard },
  account: { label: "Bank Account", color: "#625174", border: "#B9A8C8", icon: CreditCard },
  location: { label: "Geographic Location", color: "#42675D", border: "#A3C1B5", icon: MapPin },
  organization: { label: "Organization / Syndicate", color: "#81633B", border: "#D2B77E", icon: Building2 },
  money: { label: "Financial Flow", color: "#8B6B2F", border: "#D8BE78", icon: DollarSign },
  date: { label: "Temporal Marker", color: "#536170", border: "#B4C0C9", icon: Calendar },
  phone: { label: "Phone / CDR", color: "#3D6872", border: "#A0C2C5", icon: PhoneCall },
  phone_number: { label: "Phone / CDR", color: "#3D6872", border: "#A0C2C5", icon: PhoneCall },
  crime: { label: "Crime / Offense", color: "#824C4C", border: "#D0A3A0", icon: AlertTriangle },
  weapon: { label: "Weapon / Asset", color: "#824C4C", border: "#D0A3A0", icon: Shield },
  upi_id: { label: "UPI Payment ID", color: "#625174", border: "#B9A8C8", icon: CreditCard },
};

function getEntityConfig(typeStr?: string) {
  const normalized = (typeStr || "unknown").trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (ENTITY_CONFIG[normalized]) return ENTITY_CONFIG[normalized];
  if (normalized.includes("person") || normalized.includes("suspect")) return ENTITY_CONFIG.person;
  if (normalized.includes("account") || normalized.includes("upi") || normalized.includes("payment")) {
    return ENTITY_CONFIG.bank_account;
  }
  if (normalized.includes("location") || normalized.includes("address")) return ENTITY_CONFIG.location;
  if (normalized.includes("organization") || normalized.includes("company")) return ENTITY_CONFIG.organization;
  if (normalized.includes("money") || normalized.includes("amount") || normalized.includes("transaction")) {
    return ENTITY_CONFIG.money;
  }
  if (normalized.includes("phone") || normalized.includes("mobile") || normalized.includes("cdr")) {
    return ENTITY_CONFIG.phone;
  }
  if (normalized.includes("date") || normalized.includes("time")) return ENTITY_CONFIG.date;
  if (normalized.includes("crime") || normalized.includes("weapon") || normalized.includes("offense")) {
    return ENTITY_CONFIG.crime;
  }
  return {
    label: typeStr?.replace(/[_-]+/g, " ").toUpperCase() || "UNKNOWN ENTITY",
    color: "#536170",
    border: "#B4C0C9",
    icon: Layers,
  };
}

const threatBadges: Record<string, { text: string; bg: string; border: string }> = {
  CRITICAL: { text: "text-red-400", bg: "bg-red-950/60", border: "border-red-800/60" },
  HIGH: { text: "text-amber-400", bg: "bg-amber-950/60", border: "border-amber-800/60" },
  MEDIUM: { text: "text-blue-400", bg: "bg-blue-950/60", border: "border-blue-800/60" },
  LOW: { text: "text-slate-400", bg: "bg-slate-900", border: "border-slate-700" },
};

function formatMeaningfulNodeLabel(rawText: string, typeStr: string): string {
  const normType = (typeStr || "unknown").toLowerCase();
  const raw = String(rawText || "").trim();

  // If numeric or money
  if (normType === "money" || (!isNaN(Number(raw)) && Number(raw) > 500 && !raw.startsWith("202"))) {
    if (!isNaN(Number(raw))) {
      return `₹ ${Number(raw).toLocaleString("en-IN")}`;
    }
  }

  // If date
  if (normType === "date" || /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  // If bank account
  if (normType.includes("account") || raw.toUpperCase().startsWith("ACCT")) {
    return raw;
  }

  // If phone
  if (normType.includes("phone") || /^\+?\d{7,15}$/.test(raw)) {
    return raw;
  }

  // If transaction ID
  if (raw.toUpperCase().startsWith("TXN-")) {
    return raw;
  }

  return raw;
}

function formatMeaningfulEdgeLabel(
  label: string,
  sourceNode?: GraphNodeData,
  targetNode?: GraphNodeData
): string {
  if (label && label !== "RELATED") {
    return label.toUpperCase();
  }

  // Contextual fallback for meaningful investigation understanding
  const sType = (sourceNode?.type || "").toLowerCase();
  const tType = (targetNode?.type || "").toLowerCase();
  const sLabel = (sourceNode?.label || "").toUpperCase();
  const tLabel = (targetNode?.label || "").toUpperCase();

  if (sLabel.startsWith("TXN-") || sType.includes("account") || tType.includes("account") || tType === "money") {
    return "TRANSFERRED_TO";
  }
  if (sType === "person" && tType === "location") {
    return "VISITED";
  }
  if (sType === "person" && (tType.includes("phone") || tType === "person")) {
    return "COMMUNICATED_WITH";
  }
  if (sType === "person" && tType === "organization") {
    return "ASSOCIATED_WITH";
  }

  return "CONNECTED_TO";
}

export default function CaseGraphAnalysisPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params["case_id"] as string;

  const graphContainerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);

  // Data states
  const [loading, setLoading] = useState<boolean>(true);
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [allCases, setAllCases] = useState<CaseItem[]>([]);
  const [rawNodes, setRawNodes] = useState<GraphNodeData[]>([]);
  const [rawEdges, setRawEdges] = useState<GraphEdgeData[]>([]);
  const [evidenceCount, setEvidenceCount] = useState<number>(0);

  // UI & Filter states
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("ALL");
  const [selectedRelFilter, setSelectedRelFilter] = useState<string>("ALL");
  const [minConfidence, setMinConfidence] = useState<number>(0);
  const [activeLayout, setActiveLayout] = useState<string>("cose");
  const [caseDropdownOpen, setCaseDropdownOpen] = useState<boolean>(false);
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);

  // Inspector states
  const [selectedNode, setSelectedNode] = useState<GraphNodeData | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdgeData | null>(null);
  const [connectedNeighbors, setConnectedNeighbors] = useState<
    { node: GraphNodeData; relation: string; confidence?: number | null; evidenceId?: number | null }[]
  >([]);

  // ------------------------------------------------------------
  // 1. Fetch Case Details, Available Cases, Evidence & Graph
  // ------------------------------------------------------------
  useEffect(() => {
    if (!caseId) return;

    if (typeof window !== "undefined") {
      localStorage.setItem("active_investigation_case_id", String(caseId));
    }

    let isMounted = true;

    const loadData = async () => {
      try {
        // Fetch Current Case
        const caseRes = await fetch(`http://localhost:3001/api/get-case/${caseId}`).catch(() => null);
        if (caseRes?.ok) {
          const json = await caseRes.json();
          if (isMounted) setCaseData(json.case || json);
        }

        // Fetch All Cases (for Switcher)
        const allCasesRes = await fetch(`http://localhost:3001/api/get-cases`).catch(() => null);
        if (allCasesRes?.ok) {
          const json = await allCasesRes.json();
          if (isMounted) setAllCases(json.cases || []);
        }

        // Fetch Evidence list to know total evidence artifacts
        const evRes = await fetch(`http://localhost:3001/api/get-evidence/${caseId}`).catch(() => null);
        if (evRes?.ok) {
          const json = await evRes.json();
          if (isMounted) setEvidenceCount((json.evidence || []).length);
        }

        // Fetch Graph Data from Neo4j
        const graphRes = await fetch(`http://localhost:3001/api/graph-analysis/${caseId}/graph`);
        if (graphRes.ok) {
          const graphData = await graphRes.json();
          const nodes: GraphNodeData[] = (graphData.nodes || []).map((n: { data?: GraphNodeData } & GraphNodeData) => n.data || n);
          const edges: GraphEdgeData[] = (graphData.edges || []).map((e: { data?: GraphEdgeData } & GraphEdgeData) => e.data || e);
          if (isMounted) {
            setSelectedNode(null);
            setSelectedEdge(null);
            setRawNodes(nodes);
            setRawEdges(edges);
          }
        }
      } catch (err) {
        console.error("Failed to load intelligence graph:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [caseId]);

  // ------------------------------------------------------------
  // 2. Computed Metrics & Filters
  // ------------------------------------------------------------
  const uniqueEntityTypes = useMemo(() => {
    const set = new Set<string>();
    rawNodes.forEach((n) => n.type && set.add(n.type.toLowerCase()));
    return Array.from(set).sort();
  }, [rawNodes]);

  const uniqueRelTypes = useMemo(() => {
    const set = new Set<string>();
    rawEdges.forEach((e) => e.label && set.add(e.label.toUpperCase()));
    return Array.from(set).sort();
  }, [rawEdges]);

  const suspectsCount = useMemo(() => {
    return rawNodes.filter((n) => {
      const t = (n.type || "").toLowerCase();
      return t === "person";
    }).length;
  }, [rawNodes]);

  const filteredNodes = useMemo(() => {
    return rawNodes.filter((n) => {
      if (selectedTypeFilter !== "ALL" && (n.type || "").toLowerCase() !== selectedTypeFilter.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [rawNodes, selectedTypeFilter]);

  const activeNodeIdSet = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  const filteredEdges = useMemo(() => {
    return rawEdges.filter((e) => {
      if (!activeNodeIdSet.has(e.source) || !activeNodeIdSet.has(e.target)) return false;
      if (selectedRelFilter !== "ALL" && (e.label || "").toUpperCase() !== selectedRelFilter.toUpperCase()) return false;
      if (minConfidence > 0 && e.confidence !== null && e.confidence !== undefined && e.confidence < minConfidence) return false;
      return true;
    });
  }, [rawEdges, activeNodeIdSet, selectedRelFilter, minConfidence]);

  // ------------------------------------------------------------
  // 3. Initialize & Sync Cytoscape Graph with Crisp Spacing
  // ------------------------------------------------------------
  const applyLayout = useCallback(
    (cyInstance: Core, layoutName: string) => {
      let layoutOptions: LayoutOptions = { name: layoutName, animate: true, animationDuration: 650 } as LayoutOptions;

      if (layoutName === "cose") {
        layoutOptions = {
          name: "cose",
          animate: true,
          animationDuration: 750,
          refresh: 20,
          fit: true,
          padding: 60,
          randomize: false,
          componentSpacing: 120,
          nodeRepulsion: () => 18000,
          nodeOverlap: 18,
          idealEdgeLength: () => 135,
          edgeElasticity: () => 90,
          nestingFactor: 1.1,
          gravity: 1.8,
          numIter: 900,
          initialTemp: 220,
          coolingFactor: 0.96,
          minTemp: 1.0,
        };
      } else if (layoutName === "concentric") {
        layoutOptions = {
          name: "concentric",
          animate: true,
          animationDuration: 650,
          fit: true,
          padding: 50,
          concentric: (node: NodeSingular) => node.degree(false),
          levelWidth: () => 2,
          spacingFactor: 1.5,
        };
      } else if (layoutName === "breadthfirst") {
        layoutOptions = {
          name: "breadthfirst",
          animate: true,
          directed: true,
          padding: 50,
          spacingFactor: 1.6,
        };
      } else if (layoutName === "circle") {
        layoutOptions = {
          name: "circle",
          animate: true,
          padding: 50,
          spacingFactor: 1.4,
        };
      }

      const l = cyInstance.layout(layoutOptions);
      l.run();
    },
    []
  );

  useEffect(() => {
    if (!graphContainerRef.current) return;
    if (loading) return;

    // Build elements payload with SVG icons automatically extracted from entity.type
    const nodeMap = new Map<string, GraphNodeData>();
    filteredNodes.forEach((n) => nodeMap.set(n.id, n));

    const cyElements = [
      ...filteredNodes.map((node) => {
        const conf = getEntityConfig(node.type);
        const displayLabel = formatMeaningfulNodeLabel(node.label, node.type);
        const bgIconSvg = getEntityIconSvg(node.type, "#FFFFFF");

        return {
          group: "nodes" as const,
          data: {
            id: node.id,
            label: node.label || `Entity #${node.id}`,
            displayLabel: displayLabel,
            type: node.type,
            rawNode: node,
            color: conf.color,
            borderColor: conf.border,
            bgIcon: bgIconSvg,
          },
        };
      }),
      ...filteredEdges.map((edge) => {
        const sNode = nodeMap.get(edge.source);
        const tNode = nodeMap.get(edge.target);
        const meaningfulLabel = formatMeaningfulEdgeLabel(edge.label, sNode, tNode);
        const edgeDisplayLabel = edge.relationshipCount && edge.relationshipCount > 1
          ? `${meaningfulLabel} x${edge.relationshipCount}`
          : meaningfulLabel;
        return {
          group: "edges" as const,
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label || "RELATED",
            meaningfulLabel: edgeDisplayLabel,
            confidence: edge.confidence,
            rawEdge: { ...edge, label: meaningfulLabel },
          },
        };
      }),
    ];

    // Destroy existing cy instance if any
    if (cyRef.current) {
      cyRef.current.destroy();
      cyRef.current = null;
    }

    if (cyElements.length === 0) return;

    const cy = cytoscape({
      container: graphContainerRef.current,
      elements: cyElements,
      boxSelectionEnabled: false,
      autounselectify: false,
      style: [
        // ── Node default styling: entity-type icon and readable name ──
        {
          selector: "node",
          style: {
            "background-color": "data(color)",
            "background-image": "data(bgIcon)",
            "background-fit": "none",
            "background-width": "21px",
            "background-height": "21px",
            "background-position-x": "50%",
            "background-position-y": "50%",
            "background-clip": "node",
            "border-width": 2.5,
            "border-color": "data(borderColor)",
            "border-opacity": 0.95,
            shape: "ellipse",
            width: 48,
            height: 48,
            label: "data(displayLabel)",
            color: "#F8F3E8",
            "font-family": "ui-sans-serif, system-ui, sans-serif",
            "font-size": 9,
            "font-weight": 600,
            "text-valign": "bottom",
            "text-margin-y": 7,
            "text-wrap": "wrap",
            "text-max-width": "108px",
            "text-background-color": "#111A21",
            "text-background-opacity": 0.9,
            "text-background-padding": "3px",
            "text-background-shape": "roundrectangle",
            "text-border-color": "#8B744B",
            "text-border-width": 0.6,
            "text-border-opacity": 0.5,
            "transition-property": "background-color, border-color, border-width, width, height, opacity",
            "transition-duration": 0.2,
          },
        },
        // ── Highlighted / Selected Node ──
        {
          selector: "node:selected, node.highlighted",
          style: {
            "border-width": 4,
            "border-color": "#E7C77B",
            width: 54,
            height: 54,
            "background-width": "24px",
            "background-height": "24px",
            "overlay-color": "#B58B45",
            "overlay-padding": 8,
            "overlay-opacity": 0.35,
            "z-index": 1000,
          },
        },
        // ── Edge default styling ──
        {
          selector: "edge",
          style: {
            width: 1.8,
            "line-color": "#A99A7B",
            "target-arrow-color": "#C2AE7B",
            "target-arrow-shape": "triangle",
            "arrow-scale": 1,
            "curve-style": "bezier",
            label: "",
            color: "#F0D99F",
            "font-family": "var(--font-mono-code), monospace",
            "font-size": 8,
            "font-weight": 600,
            "text-background-color": "#111A21",
            "text-background-opacity": 0.95,
            "text-background-padding": "3px",
            "text-background-shape": "roundrectangle",
            "text-border-color": "#8B744B",
            "text-border-width": 1,
            "text-rotation": "autorotate",
            "transition-property": "line-color, target-arrow-color, width, opacity",
            "transition-duration": 0.2,
          },
        },
        // ── Highlighted Edge ──
        {
          selector: "edge:selected, edge.highlighted",
          style: {
            width: 3.5,
            "line-color": "#E7C77B",
            "target-arrow-color": "#E7C77B",
            label: "data(meaningfulLabel)",
            color: "#FFF4D8",
            "text-border-color": "#C59D50",
            "z-index": 999,
          },
        },
        // ── Dimmed non-neighbors ──
        {
          selector: ".dimmed",
          style: {
            opacity: 0.12,
          },
        },
      ],
    });

    cyRef.current = cy;

    // Apply active layout
    applyLayout(cy, activeLayout);

    // ── Interaction: Node Click ──
    cy.on("tap", "node", (evt: EventObject) => {
      const node = evt.target;
      const raw: GraphNodeData = node.data("rawNode");
      setSelectedNode(raw);
      setSelectedEdge(null);

      // Neighborhood highlight
      cy.elements().removeClass("highlighted dimmed");
      const neighborhood = node.neighborhood().add(node);
      cy.elements().difference(neighborhood).addClass("dimmed");
      neighborhood.addClass("highlighted");

      // Compute connected neighbors
      const neighbors: {
        node: GraphNodeData;
        relation: string;
        confidence?: number | null;
        evidenceId?: number | null;
      }[] = [];

      node.connectedEdges().forEach((edge: EdgeSingular) => {
        const edgeData: GraphEdgeData = edge.data("rawEdge");
        const otherNode = edge.source().id() === node.id() ? edge.target() : edge.source();
        const otherRaw: GraphNodeData = otherNode.data("rawNode");
        if (otherRaw) {
          neighbors.push({
            node: otherRaw,
            relation: edgeData?.label || "CONNECTED_TO",
            confidence: edgeData?.confidence,
            evidenceId: edgeData?.evidenceId,
          });
        }
      });

      setConnectedNeighbors(neighbors);
    });

    // ── Interaction: Edge Click ──
    cy.on("tap", "edge", (evt: EventObject) => {
      const edge = evt.target;
      const raw: GraphEdgeData = edge.data("rawEdge");
      setSelectedEdge(raw);
      setSelectedNode(null);

      cy.elements().removeClass("highlighted dimmed");
      const pair = edge.connectedNodes().add(edge);
      cy.elements().difference(pair).addClass("dimmed");
      pair.addClass("highlighted");
    });

    // ── Interaction: Canvas Background Click (Reset Selection) ──
    cy.on("tap", (evt: EventObject) => {
      if (evt.target === cy) {
        cy.elements().removeClass("highlighted dimmed");
        setSelectedNode(null);
        setSelectedEdge(null);
        setConnectedNeighbors([]);
      }
    });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [filteredNodes, filteredEdges, loading, applyLayout, activeLayout]);

  // ------------------------------------------------------------
  // 4. Live Search & Highlight in Graph
  // ------------------------------------------------------------
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      cy.elements().removeClass("highlighted dimmed");
      return;
    }

    const matchedNodes = cy.nodes().filter((n: NodeSingular) => {
      const label = (n.data("label") || "").toLowerCase();
      const id = String(n.data("id") || "").toLowerCase();
      const type = (n.data("type") || "").toLowerCase();
      return label.includes(query) || id.includes(query) || type.includes(query);
    });

    if (matchedNodes.length > 0) {
      cy.elements().removeClass("highlighted").addClass("dimmed");
      matchedNodes.removeClass("dimmed").addClass("highlighted");
      matchedNodes.connectedEdges().removeClass("dimmed").addClass("highlighted");

      // Auto pan/zoom to center the first match
      cy.animate({
        center: { eles: matchedNodes },
        zoom: Math.min(cy.zoom(), 1.5),
        duration: 400,
      });
    } else {
      cy.elements().removeClass("highlighted dimmed");
    }
  }, [searchQuery]);

  // ------------------------------------------------------------
  // 5. Canvas Zoom & Fit Control Handlers
  // ------------------------------------------------------------
  const handleZoomIn = () => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 1.25);
    }
  };

  const handleZoomOut = () => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 0.8);
    }
  };

  const handleFit = () => {
    if (cyRef.current) {
      cyRef.current.fit(undefined, 35);
    }
  };

  const handleResetLayout = () => {
    if (cyRef.current) {
      cyRef.current.elements().removeClass("highlighted dimmed");
      setSelectedNode(null);
      setSelectedEdge(null);
      applyLayout(cyRef.current, activeLayout);
    }
  };

  // Jump inspector focus to a connected neighbor
  const handleSelectNeighbor = (neighbor: GraphNodeData) => {
    setSelectedNode(neighbor);
    setSelectedEdge(null);
    if (cyRef.current) {
      const targetEle = cyRef.current.$id(neighbor.id);
      if (targetEle.length > 0) {
        cyRef.current.elements().removeClass("highlighted dimmed");
        const neighborhood = targetEle.neighborhood().add(targetEle);
        cyRef.current.elements().difference(neighborhood).addClass("dimmed");
        neighborhood.addClass("highlighted");
        cyRef.current.animate({
          center: { eles: targetEle },
          duration: 350,
        });
      }
    }
  };

  const threatCfg =
    threatBadges[String(caseData?.threatLevel || "HIGH").toUpperCase()] || threatBadges.HIGH;

  return (
    <div className="min-h-[calc(100dvh-4rem)] lg:h-full flex flex-col bg-[#111A21] text-[#F5F0E5] overflow-x-hidden lg:overflow-hidden">
      {/* ============================================================ */}
      {/* 1. TOP HEADER & CASE IDENTIFIER */}
      {/* ============================================================ */}
      <header className="flex-none px-4 sm:px-5 py-3 bg-[#17232B]/95 border-b border-[#8B744B]/40 z-20 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.22)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Breadcrumb + Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
              <Link href="/dashboard" className="hover:text-[#D7B66D] transition-colors flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Command Center</span>
              </Link>
              <span>/</span>
              <Link href={`/cases/${caseId}`} className="hover:text-[#D7B66D] transition-colors">
                Investigations
              </Link>
              <span>/</span>
              <span className="text-[#D7B66D] font-semibold">
                Case #{caseData?.firReference || caseData?.caseNumber || `CIB-${caseId}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-md bg-[#304954] border border-[#78939A]/50 text-[#E2C77F]">
                  <Network className="w-4 h-4" />
                </span>
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold text-[#F5F0E5]">Network Intelligence</h1>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    {caseData?.title || "Case relationship map"}
                  </p>
                </div>
              </div>

              {/* Status Badges */}
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-[#25343A] border border-[#53666A] text-slate-200">
                  {caseData?.category || "Organized Crime"}
                </span>

                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-bold ${threatCfg.text} ${threatCfg.bg} ${threatCfg.border}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {caseData?.threatLevel || "HIGH"} THREAT
                </span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-800/60 bg-emerald-950/60 text-emerald-400 text-[11px] font-bold">
                  ● {caseData?.status === "CLOSED" ? "CLOSED" : "UNDER INVESTIGATION"}
                </span>

                {caseData?.leadOfficer && (
                  <span className="hidden lg:inline-flex text-[#94A3B8] text-xs">
                    Lead: <strong className="text-slate-200 ml-1">{caseData.leadOfficer}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {caseData && (
              <button
                onClick={() => setCopilotOpen(!copilotOpen)}
                aria-expanded={copilotOpen}
                aria-controls="case-question-panel"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer ${
                  copilotOpen
                    ? "bg-[#D7B66D] text-[#17232B] border-[#E7D7B0] font-bold"
                    : "bg-[#8B744B]/20 hover:bg-[#8B744B]/35 text-[#E7D7B0] border-[#BDA46F]/50"
                }`}
                title="Open case question panel"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{copilotOpen ? "Close questions" : "Ask a question"}</span>
              </button>
            )}

            {/* Case Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCaseDropdownOpen(!caseDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#111A21] hover:bg-[#25343A] border border-[#53666A] text-xs font-mono text-[#F5F0E5] transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#D7B66D]" />
                <span>Switch Investigation</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8]" />
              </button>

            {caseDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 max-h-72 overflow-y-auto bg-[#111827] border border-[#263244] rounded-lg shadow-2xl z-50 p-1 divide-y divide-[#263244]/50">
                <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] font-bold">
                  Active Criminal Inquiries
                </div>
                {allCases.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCaseDropdownOpen(false);
                      if (typeof window !== "undefined") {
                        localStorage.setItem("active_investigation_case_id", String(c.id));
                      }
                      router.push(`/graph-analysis/${c.id}`);
                    }}
                    className={`w-full text-left p-2.5 rounded hover:bg-[#172033] text-xs transition-colors flex items-center justify-between ${String(c.id) === String(caseId) ? "bg-blue-950/40 border border-blue-800/50" : ""
                      }`}
                  >
                    <div>
                      <div className="font-semibold text-[#F8FAFC]">{c.title}</div>
                      <div className="text-[11px] font-mono text-[#94A3B8]">
                        {c.firReference || c.caseNumber}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${c.threatLevel === "CRITICAL"
                        ? "text-red-400 border-red-800/60 bg-red-950/50"
                        : "text-amber-400 border-amber-800/60 bg-amber-950/50"
                        }`}
                    >
                      {c.threatLevel}
                    </span>
                  </button>
                ))}

                <div className="pt-2">
                  <Link
                    href="/graph-analysis?select=true"
                    onClick={() => setCaseDropdownOpen(false)}
                    className="block text-center py-2 px-3 rounded bg-[#0B1120] hover:bg-[#1e2d42] text-xs font-mono text-blue-400 hover:text-blue-300 border border-[#263244] transition-colors"
                  >
                    Browse All Case Dockets ➔
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

      {/* ============================================================ */}
      {/* 2. INVESTIGATION SUMMARY STATS ROW */}
      {/* ============================================================ */}
      <section className="flex-none px-4 sm:px-5 py-2 bg-[#1D2B31]/95 border-b border-[#8B744B]/30 backdrop-blur-md">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {/* 1. Entities */}
          <div className="bg-[#26363B] border border-[#71807B]/40 rounded-lg p-2.5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div>
              <div className="text-xl font-bold font-mono text-[#F8FAFC]">
                {loading ? "..." : rawNodes.length}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-medium">Entities Mapped</div>
            </div>
            <div className="p-2 rounded bg-cyan-950/50 border border-cyan-800/50 text-cyan-300">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          {/* 2. Relations */}
          <div className="bg-[#26363B] border border-[#71807B]/40 rounded-lg p-2.5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div>
              <div className="text-xl font-bold font-mono text-emerald-400">
                {loading ? "..." : rawEdges.length}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-medium">Relationships Traced</div>
            </div>
            <div className="p-2 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-400">
              <Network className="w-4 h-4" />
            </div>
          </div>

          {/* 3. Evidence */}
          <div className="bg-[#26363B] border border-[#71807B]/40 rounded-lg p-2.5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div>
              <div className="text-xl font-bold font-mono text-purple-400">
                {loading ? "..." : evidenceCount || 1}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-medium">Evidence Sources</div>
            </div>
            <div className="p-2 rounded bg-purple-950/60 border border-purple-800/60 text-purple-400">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>

          {/* 4. Suspects / Persons */}
          <div className="bg-[#26363B] border border-[#71807B]/40 rounded-lg p-2.5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div>
              <div className="text-xl font-bold font-mono text-amber-400">
                {loading ? "..." : suspectsCount}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-medium">Persons of Interest</div>
            </div>
            <div className="p-2 rounded bg-amber-950/60 border border-amber-800/60 text-amber-400">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. CONTROLS BAR: SEARCH & FILTERS */}
      {/* ============================================================ */}
      <section className="flex-none px-4 sm:px-5 py-2.5 bg-[#17232B]/95 border-b border-[#8B744B]/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 text-xs backdrop-blur-md">
        {/* Search Field */}
        <div className="flex items-center gap-2 w-full lg:flex-1 min-w-0 lg:max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entity name, account, phone number..."
              className="w-full pl-8 pr-8 py-2 rounded-lg bg-[#111A21] border border-[#53666A] focus:border-[#C5A65A] focus:outline-none text-xs text-[#F5F0E5] font-mono placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filters and Layout controls */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Entity Type Filter */}
          <div className="flex items-center gap-1 bg-[#0B1120] border border-[#263244] rounded px-2 py-1">
            <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="bg-transparent text-xs text-[#F8FAFC] focus:outline-none font-mono cursor-pointer"
            >
              <option value="ALL">All Entity Types</option>
              {uniqueEntityTypes.map((t) => (
                <option key={t} value={t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Relationship Filter */}
          {uniqueRelTypes.length > 0 && (
            <div className="flex items-center gap-1 bg-[#0B1120] border border-[#263244] rounded px-2 py-1">
              <Compass className="w-3.5 h-3.5 text-[#94A3B8]" />
              <select
                value={selectedRelFilter}
                onChange={(e) => setSelectedRelFilter(e.target.value)}
                className="bg-transparent text-xs text-[#F8FAFC] focus:outline-none font-mono cursor-pointer"
              >
                <option value="ALL">All Relations</option>
                {uniqueRelTypes.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Layout Mode */}
          <div className="flex items-center gap-1 bg-[#0B1120] border border-[#263244] rounded px-2 py-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#94A3B8]" />
            <select
              value={activeLayout}
              onChange={(e) => setActiveLayout(e.target.value)}
              className="bg-transparent text-xs text-[#F8FAFC] focus:outline-none font-mono cursor-pointer"
            >
              <option value="cose">Force-Directed (CoSE)</option>
              <option value="concentric">Concentric Rings</option>
              <option value="circle">Circular Topology</option>
              <option value="breadthfirst">Hierarchical Tree</option>
              <option value="grid">Orthogonal Grid</option>
            </select>
          </div>

          {/* Canvas Actions */}
          <div className="flex items-center bg-[#0B1120] border border-[#263244] rounded">
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:text-white text-[#94A3B8] border-r border-[#263244]"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:text-white text-[#94A3B8] border-r border-[#263244]"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleFit}
              className="p-1.5 hover:text-white text-[#94A3B8] border-r border-[#263244]"
              title="Fit to Screen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetLayout}
              className="p-1.5 hover:text-white text-[#94A3B8]"
              title="Reset Layout & Centering"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. MAIN CANVAS & INVESTIGATOR INSPECTOR */}
      {/* ============================================================ */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row relative overflow-y-auto lg:overflow-hidden">
        {/* Graph Canvas */}
        <div className="relative h-[62vh] min-h-[420px] flex-none lg:flex-1 lg:h-auto lg:min-h-0 bg-[#111A21] overflow-hidden">
          {/* Photo atmosphere with a dark veil to preserve graph contrast */}
          <div
            className="absolute inset-0 pointer-events-none bg-cover bg-center"
            style={{
              backgroundImage: "linear-gradient(110deg, rgba(12, 20, 24, .82), rgba(12, 20, 24, .55) 55%, rgba(12, 20, 24, .73)), linear-gradient(0deg, rgba(12, 20, 24, .68), rgba(12, 20, 24, .22)), url('/investigation-room.jpg')",
              backgroundPosition: "center 45%",
            }}
          />
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(231, 215, 176, .18) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />

          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1120]/80 z-30 font-mono text-xs">
              <RefreshCw className="w-7 h-7 text-blue-500 animate-spin mb-3" />
              <div className="text-slate-200 font-semibold tracking-wider uppercase">
                Synchronizing Neo4j Intelligence Graph...
              </div>
              <div className="text-slate-400 text-[11px] mt-1">
                Loading entities, relations and forensic evidence links
              </div>
            </div>
          )}

          {/* Empty State Overlay */}
          {!loading && rawNodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="p-4 rounded-full bg-slate-900 border border-[#263244] text-slate-400 mb-4">
                <Network className="w-10 h-10" />
              </div>
              <h3 className="text-base font-bold text-[#F8FAFC] tracking-wide">
                No Criminal Network Mapped For This Case
              </h3>
              <p className="max-w-md text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                Evidence uploaded for this case has not yet undergone NLP extraction or relationship
                synchronization into the graph database.
              </p>
              <div className="flex items-center gap-3 mt-5">
                <Link
                  href={`/cases/${caseId}/evidence`}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Upload Evidence & Run Extraction</span>
                </Link>

                <button
                  onClick={() => router.push(`/graph-analysis/8`)}
                  className="px-4 py-2 rounded-lg bg-[#111827] hover:bg-[#172033] border border-[#263244] text-xs font-mono text-slate-300 transition-colors"
                >
                  View Sample Case #8 (Sindoor Network)
                </button>
              </div>
            </div>
          )}

          {/* Cytoscape Container Element */}
          <div ref={graphContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Canvas Floating Legend */}
          <div className="hidden sm:block absolute bottom-4 left-4 bg-[#111A21]/95 backdrop-blur-md border border-[#BDA46F]/45 rounded-xl p-3.5 text-[10px] font-sans space-y-2 shadow-[0_16px_40px_rgba(0,0,0,0.42)] z-10 max-w-[260px] max-h-[42%] overflow-y-auto">
            <div className="text-[#E7D7B0] font-bold uppercase tracking-wider pb-1.5 border-b border-[#8B744B]/50 flex items-center justify-between font-mono">
              <span>Entity Legend</span>
              <span className="text-[9px] text-[#BDA46F] font-normal">BY ENTITY TYPE</span>
            </div>
            {uniqueEntityTypes.map((type) => {
              const config = getEntityConfig(type);
              const Icon = config.icon;
              return (
                <div key={type} className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-full border flex items-center justify-center text-[#F5F0E5]"
                    style={{ backgroundColor: config.color, borderColor: config.border }}
                  >
                    <Icon size={11} />
                  </span>
                  <span className="text-[#E8E2D5]">{config.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* CASE INTELLIGENCE COPILOT Q&A DRAWER */}
        {/* ============================================================ */}
        {copilotOpen && caseData && (
          <aside id="case-question-panel" className="w-full flex-none h-[min(65vh,34rem)] lg:w-[27rem] lg:h-full bg-[#17232B]/98 border-t lg:border-t-0 lg:border-l border-[#8B744B]/45 flex flex-col z-30 shadow-[-12px_0_32px_rgba(0,0,0,0.25)] backdrop-blur-md">
            <div className="p-3 border-b border-[#8B744B]/35 bg-[#1D2B31] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D7B66D]" />
                <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F5F0E5]">
                  Ask about this case
                </h2>
              </div>
              <button
                onClick={() => setCopilotOpen(false)}
                className="p-1 rounded hover:bg-[#30434A] text-slate-300 hover:text-white"
                title="Close Copilot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <CaseIntelligenceQA
              caseData={caseData}
              evidenceCount={evidenceCount}
              onHighlightEntity={(entityText) => {
                setSearchQuery(entityText);
              }}
              className="flex-1 border-0 rounded-none shadow-none"
            />
          </aside>
        )}

        {/* ============================================================ */}
        {/* 5. INVESTIGATOR DOSSIER & EVIDENCE TRACING PANEL (SIDE DRAWER) */}
        {/* ============================================================ */}
        <aside className="w-full flex-none h-[min(52vh,28rem)] lg:w-[22rem] lg:h-full bg-[#0C141C]/95 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col z-20 shadow-2xl backdrop-blur-md">
          {/* Inspector Header */}
          <div className="p-3.5 border-b border-[#263244] bg-[#172033] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-400" />
              <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F8FAFC]">
                {selectedNode
                  ? "Entity Dossier"
                  : selectedEdge
                    ? "Relationship Provenance"
                    : "Intelligence Inspector"}
              </h2>
            </div>
            {(selectedNode || selectedEdge) && (
              <button
                onClick={() => {
                  setSelectedNode(null);
                  setSelectedEdge(null);
                  if (cyRef.current) cyRef.current.elements().removeClass("highlighted dimmed");
                }}
                className="p-1 rounded hover:bg-[#111827] text-[#94A3B8] hover:text-white"
                title="Deselect"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Inspector Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
            {/* ── Case 1: Node Selected ── */}
            {selectedNode && (
              <div className="space-y-4">
                {/* Node Title & Type */}
                <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-950/60 text-blue-400 border border-blue-800/60 uppercase">
                      {selectedNode.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      ID: #{selectedNode.id}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#F8FAFC] tracking-tight break-all">
                    {selectedNode.label}
                  </h3>
                </div>

                {/* Evidence Trace Card */}
                <div className="p-3.5 rounded-lg bg-[#172033]/70 border border-[#263244] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-purple-400">
                    <span className="flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5" />
                      Forensic Evidence Origin
                    </span>
                    {selectedNode.evidenceId && (
                      <span className="text-slate-400 font-mono">#{selectedNode.evidenceId}</span>
                    )}
                  </div>

                  <div className="text-xs text-slate-300">
                    {selectedNode.evidenceFileName ? (
                      <div className="font-mono bg-[#0B1120] p-2 rounded border border-[#263244] truncate">
                        📄 {selectedNode.evidenceFileName}
                      </div>
                    ) : (
                      <div className="text-[#94A3B8] italic">
                        Extracted from Case Document Registry
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/cases/${caseId}/evidence`}
                    className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-purple-900/40 hover:bg-purple-900/60 border border-purple-700/60 font-semibold text-xs text-purple-200 transition-colors"
                  >
                    <span>View Evidence Ingestion</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {/* Connected Entities in Network */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#94A3B8]">
                    <span>Connected Nodes ({connectedNeighbors.length})</span>
                    <span className="text-[10px] text-slate-500">Direct Links</span>
                  </div>

                  {connectedNeighbors.length === 0 ? (
                    <div className="text-xs text-slate-500 italic p-3 rounded bg-[#0B1120] border border-[#263244]">
                      No direct 1st-degree connections identified for this entity.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {connectedNeighbors.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSelectNeighbor(item.node)}
                          className="p-2.5 rounded bg-[#0B1120] hover:bg-[#172033] border border-[#263244] cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-200 truncate">
                              {item.node.label}
                            </span>
                            <span className="text-[9px] font-mono text-blue-400 uppercase">
                              {item.node.type}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] mt-1">
                            <span className="text-amber-400 font-semibold">──[{item.relation}]──&gt;</span>
                            {item.confidence && (
                              <span>{(item.confidence * 100).toFixed(0)}% Conf.</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* External Lookup Action */}
                <div className="pt-2">
                  <Link
                    href={`/intelligence/entities?search=${encodeURIComponent(selectedNode.label)}`}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors"
                  >
                    <span>Open Comprehensive Dossier</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* ── Case 2: Edge Selected ── */}
            {selectedEdge && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244] space-y-2">
                  <div className="text-[10px] font-mono font-bold uppercase text-amber-400">
                    Relationship Type
                  </div>
                  <div className="text-base font-bold text-white font-mono break-all">
                    {selectedEdge.label}
                  </div>
                  {selectedEdge.relationshipCount !== undefined && (
                    <div className="text-[11px] font-mono text-slate-400">
                      {selectedEdge.relationshipCount} distinct transaction{selectedEdge.relationshipCount === 1 ? "" : "s"}
                    </div>
                  )}
                  {selectedEdge.confidence !== null && selectedEdge.confidence !== undefined && (
                    <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-[#263244]">
                      <span className="text-[#94A3B8]">AI Confidence Score:</span>
                      <span className="text-emerald-400 font-bold">
                        {(selectedEdge.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>

                {selectedEdge.transactions && selectedEdge.transactions.length > 0 && (
                  <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244] space-y-2">
                    <div className="text-[10px] font-mono font-bold uppercase text-[#94A3B8]">
                      Transactions & Evidence
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {selectedEdge.transactions.map((transaction) => {
                        const metadata = transaction.metadata;
                        const evidenceRefs = transaction.evidenceIds.map((id) => `#${id}`).join(", ");
                        return (
                          <div key={transaction.id} className="border-t border-[#263244] pt-2 text-xs font-mono">
                            <div className="text-white">{transaction.id}</div>
                            <div className="text-emerald-300">
                              {metadata?.amount != null
                                ? `${String(metadata.amount)} ${String(metadata.currency ?? "")}`.trim()
                                : "Amount not recorded"}
                            </div>
                            {metadata?.transactionDate != null && (
                              <div className="text-slate-400">{String(metadata.transactionDate)}</div>
                            )}
                            {evidenceRefs && <div className="text-slate-500">Evidence {evidenceRefs}</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Connected Source and Target */}
                <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244] space-y-2">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#94A3B8]">
                    Linked Entities
                  </div>
                  <div className="text-xs font-mono space-y-1">
                    <div className="text-blue-400">
                      <strong>Source:</strong> Entity #{selectedEdge.source}
                    </div>
                    <div className="text-emerald-400">
                      <strong>Target:</strong> Entity #{selectedEdge.target}
                    </div>
                  </div>
                </div>

                {/* Evidence Trace for Relationship */}
                <div className="p-3.5 rounded-lg bg-[#172033]/70 border border-[#263244] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-purple-400">
                    <span className="flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5" />
                      Forensic Discovery Origin
                    </span>
                    {(selectedEdge.evidenceIds?.length || selectedEdge.evidenceId) && (
                      <span className="text-slate-400 font-mono">
                        {selectedEdge.evidenceIds?.length
                          ? selectedEdge.evidenceIds.map((id) => `#${id}`).join(", ")
                          : `#${selectedEdge.evidenceId}`}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300">
                    This relationship is supported by the transaction records in the linked evidence.
                  </p>

                  {Array.from(new Set(selectedEdge.transactions?.flatMap((transaction) => transaction.evidenceFileNames) ?? []))
                    .map((fileName) => (
                      <div key={fileName} className="font-mono text-xs bg-[#0B1120] p-2 rounded border border-[#263244] truncate">
                        📄 {fileName}
                      </div>
                    ))}

                  <Link
                    href={`/cases/${caseId}/evidence`}
                    className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-purple-900/40 hover:bg-purple-900/60 border border-purple-700/60 font-semibold text-xs text-purple-200 transition-colors"
                  >
                    <span>Inspect Evidence File</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* ── Case 3: Default Inspector Overview ── */}
            {!selectedNode && !selectedEdge && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#0B1120] border border-[#263244]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC] flex items-center gap-1.5 mb-2 font-mono">
                    <Compass className="w-3.5 h-3.5 text-blue-400" />
                    Investigator Workstation
                  </h3>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Click any node or relationship line in the topology to isolate connections, view
                    confidence scores, and trace every link directly to court-admissible evidence.
                  </p>
                </div>

                {/* Topology Distribution */}
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-[#94A3B8]">
                    Network Entity Breakdown
                  </div>
                  <div className="space-y-1.5">
                    {uniqueEntityTypes.map((type) => {
                      const count = rawNodes.filter((n) => (n.type || "").toLowerCase() === type).length;
                      const conf = getEntityConfig(type);
                      return (
                        <div
                          key={type}
                          className="flex items-center justify-between p-2 rounded bg-[#0B1120] border border-[#263244] text-xs font-mono"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: conf.color }}
                            />
                            <span className="text-slate-300 uppercase">{type}</span>
                          </div>
                          <span className="text-slate-400 font-bold">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Case Mandate Overview */}
                <div className="p-3 rounded-lg bg-[#0B1120] border border-[#263244] space-y-1.5 font-mono text-[11px]">
                  <div className="text-[#94A3B8] uppercase font-bold">Investigation Mandate</div>
                  <div className="text-slate-300">
                    {caseData?.incidentBrief || "Fictional police investigation report and syndicate tracking."}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Inspector Footer */}
          <div className="p-3 border-t border-[#263244] bg-[#172033] flex items-center justify-between text-xs font-mono text-[#94A3B8]">
            <span>Active Case #{caseId}</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Neo4j Online
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}