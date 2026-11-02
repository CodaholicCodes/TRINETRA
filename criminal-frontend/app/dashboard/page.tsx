"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser, SignInButton } from "@clerk/nextjs";
import {
    Plus,
    Shield,
    AlertTriangle,
    Activity,
    Network,
    FileText,
    FolderOpen,
    Eye,
    X,
    CheckCircle2,
    Lock
} from "lucide-react";
import CreateCaseModal, { CaseRecord } from "@/components/dashboard/CreateCaseModal";

export default function DashboardPage() {
    const { user } = useUser();
    const router = useRouter();
    
    const [cases, setCases] = useState<CaseRecord[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [toastNotification, setToastNotification] = useState<{
        show: boolean;
        title: string;
        message: string;
    }>({ show: false, title: "", message: "" });

    useEffect(() => {
        let isMounted = true;
        async function fetchCases() {
            try {
                const response = await fetch(`http://localhost:3001/api/get-cases`);
                if (!response.ok) return;
                const res = await response.json();
                if (isMounted && res && Array.isArray(res.cases)) {
                    setCases(res.cases);
                }
            } catch {
                // ignore
            }
        }
        fetchCases();
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
                e.preventDefault();
                setIsCreateModalOpen(true);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const handleCaseCreated = async (newCase: CaseRecord) => {
        if (!user?.id) {
            setToastNotification({
                show: true,
                title: "Authentication Required",
                message: "Please log in before creating a new case docket.",
            });
            setTimeout(() => setToastNotification((prev) => ({ ...prev, show: false })), 5000);
            return;
        }

        const mapThreatLevel = (level: CaseRecord["threatLevel"]) => {
            switch (level) {
                case "Critical": return "CRITICAL";
                case "High": return "HIGH";
                case "Elevated": return "MEDIUM";
                case "Routine": return "LOW";
                default: return "MEDIUM";
            }
        };

        const mapCaseStatus = (status: CaseRecord["status"]) => {
            switch (status) {
                case "Under Investigation": return "IN_PROGRESS";
                case "AI Processing": return "IN_PROGRESS";
                case "Evidence Ingestion": return "OPEN";
                case "Ready for Charge Sheet": return "IN_PROGRESS";
                case "Closed": return "CLOSED";
                default: return "OPEN";
            }
        };

        const dbPayload = {
            caseNumber: newCase.caseNumber,
            category: newCase.category,
            title: newCase.title,
            firReference: newCase.firReference,
            threatLevel: mapThreatLevel(newCase.threatLevel),
            legalSections: newCase.legalSections,
            leadOfficer: newCase.leadOfficer,
            department: newCase.department,
            targetSuspects: newCase.targetSuspects,
            incidentBrief: newCase.incidentBrief,
            status: mapCaseStatus(newCase.status),
            createdBy: user.id,
        };

        try {
            const response = await fetch('http://localhost:3001/api/register-case', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dbPayload),
            });
            if (response.ok) {
                setCases((prev) => [newCase, ...prev]);
                setToastNotification({
                    show: true,
                    title: "Investigation Registered",
                    message: `${newCase.caseNumber} has been added to the command center.`,
                });
            }
        } catch {
            // ignore
        }

        setTimeout(() => setToastNotification((prev) => ({ ...prev, show: false })), 5000);
    };

    const formatThreatLevel = (threatLevel: string) => {
        const level = threatLevel?.toUpperCase();
        switch (level) {
            case "CRITICAL":
            case "CRITICAL THREAT":
                return "CRITICAL";
            case "HIGH":
            case "HIGH THREAT":
                return "HIGH";
            case "MEDIUM":
            case "ELEVATED":
            case "ELEVATED THREAT":
                return "MEDIUM";
            case "LOW":
            case "ROUTINE":
                return "LOW";
            default:
                return "MEDIUM"; // Fallback
        }
    };
    
    const formatStatus = (status: string) => {
        const s = status?.toUpperCase();
        if (s?.includes("OPEN") || s?.includes("EVIDENCE")) return "OPEN";
        if (s?.includes("IN_PROGRESS") || s?.includes("INVESTIGATION") || s?.includes("AI") || s?.includes("CHARGE")) return "IN_PROGRESS";
        if (s?.includes("CLOSED")) return "CLOSED";
        return s || "OPEN";
    };

    const criticalCount = cases.filter(c => formatThreatLevel(c.threatLevel) === "CRITICAL").length;

    const renderThreatBadge = (levelStr: string) => {
        const level = formatThreatLevel(levelStr);
        let classes = "";
        switch (level) {
            case "CRITICAL": classes = "text-red-400 bg-red-950/60 border-red-800/60"; break;
            case "HIGH": classes = "text-amber-400 bg-amber-950/60 border-amber-800/60"; break;
            case "MEDIUM": classes = "text-blue-400 bg-blue-950/60 border-blue-800/60"; break;
            case "LOW": classes = "text-slate-400 bg-slate-900 border-slate-700"; break;
            default: classes = "text-slate-400 bg-slate-900 border-slate-700";
        }
        return (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${classes}`}>
                {level}
            </span>
        );
    };

    const renderStatusBadge = (statusStr: string) => {
        const status = formatStatus(statusStr);
        let classes = "";
        switch (status) {
            case "OPEN": classes = "text-blue-400 bg-blue-950/60 border-blue-800/60"; break;
            case "IN_PROGRESS": classes = "text-amber-400 bg-amber-950/60 border-amber-800/60"; break;
            case "CLOSED": classes = "text-slate-400 bg-slate-900 border-slate-700"; break;
            default: classes = "text-slate-400 bg-slate-900 border-slate-700";
        }
        return (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${classes}`}>
                {status}
            </span>
        );
    };

    if (!user) {
        return (
            <main className="flex min-h-[calc(100vh-6rem)] items-center justify-center bg-[#0B1120] text-[#F8FAFC] p-4">
                <div className="rounded-xl border border-[#263244] bg-[#111827] p-8 text-center shadow-2xl max-w-md w-full space-y-5">
                    <div className="w-14 h-14 rounded-full bg-blue-950/60 border border-blue-800/60 flex items-center justify-center mx-auto text-blue-400">
                        <Shield className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-[#F8FAFC]">Intelligence Authorization Required</h1>
                        <p className="mt-1.5 text-xs text-[#94A3B8] leading-relaxed">
                            Access to active dockets, evidence repositories, and syndicate link graphs requires verified bureau credentials.
                        </p>
                    </div>
                    <div className="pt-2 flex flex-col gap-2.5">
                        <SignInButton mode="modal">
                            <button className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer">
                                <Lock className="w-4 h-4" />
                                <span>Authorize Access / Officer Login</span>
                            </button>
                        </SignInButton>
                        <Link
                            href="/"
                            className="w-full py-2 px-4 rounded-lg bg-[#172033] hover:bg-[#1f2b45] border border-[#263244] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
                        >
                            Return to Public Portal
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-[calc(100vh-6rem)] bg-[#0B1120] text-[#F8FAFC] antialiased">
            {toastNotification.show && (
                <div className="fixed top-20 right-6 z-50 flex items-start gap-3 rounded-xl border border-blue-500/50 bg-[#111827] p-4 shadow-xl backdrop-blur-sm animate-in slide-in-from-top-4 duration-300 max-w-md">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-900/50 text-blue-400">
                        <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-xs font-semibold">{toastNotification.title}</h4>
                        <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">{toastNotification.message}</p>
                    </div>
                    <button
                        onClick={() => setToastNotification((prev) => ({ ...prev, show: false }))}
                        className="text-[#94A3B8] hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                
                {/* 1. PAGE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
                            Investigation Command Center
                        </h1>
                        <p className="mt-1 text-sm text-[#94A3B8]">
                            Monitor active investigations, evidence processing and intelligence connections.
                        </p>
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New Investigation</span>
                        <kbd className="hidden sm:inline-block rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-mono text-white/70">
                            Ctrl+N
                        </kbd>
                    </button>
                </div>

                {/* 2. STATS ROW */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="rounded-lg border border-[#263244] bg-[#111827] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#94A3B8] font-medium">Active Investigations</span>
                            <FolderOpen className="h-4 w-4 text-blue-400" />
                        </div>
                        <span className="text-2xl font-bold">{cases.length}</span>
                    </div>
                    <div className="rounded-lg border border-[#263244] bg-[#111827] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#94A3B8] font-medium">Evidence Items</span>
                            <FileText className="h-4 w-4 text-emerald-400" />
                        </div>
                        <span className="text-2xl font-bold">1,284</span>
                    </div>
                    <div className="rounded-lg border border-[#263244] bg-[#111827] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#94A3B8] font-medium">Entities Identified</span>
                            <Activity className="h-4 w-4 text-purple-400" />
                        </div>
                        <span className="text-2xl font-bold">6,421</span>
                    </div>
                    <div className="rounded-lg border border-[#263244] bg-[#111827] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#94A3B8] font-medium">Network Connections</span>
                            <Network className="h-4 w-4 text-cyan-400" />
                        </div>
                        <span className="text-2xl font-bold">12,842</span>
                    </div>
                    <div className="rounded-lg border border-[#263244] bg-[#111827] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#94A3B8] font-medium">Critical Alerts</span>
                            <AlertTriangle className="h-4 w-4 text-red-400" />
                        </div>
                        <span className="text-2xl font-bold text-red-400">{criticalCount}</span>
                    </div>
                </div>

                {/* 3. ACTIVE INVESTIGATIONS TABLE */}
                <div className="rounded-lg border border-[#263244] bg-[#111827] overflow-hidden">
                    {cases.length === 0 ? (
                        /* 4. EMPTY STATE */
                        <div className="flex flex-col items-center justify-center p-12 text-center">
                            <Shield className="h-12 w-12 text-[#263244] mb-4" />
                            <h3 className="text-lg font-medium text-[#F8FAFC]">No active investigations</h3>
                            <p className="mt-1 text-sm text-[#94A3B8]">Get started by creating a new case docket.</p>
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="mt-6 inline-flex items-center gap-2 rounded bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Create First Investigation</span>
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-[#0B1120] border-b border-[#263244] text-[#94A3B8] text-xs uppercase font-medium">
                                    <tr>
                                        <th className="px-4 py-3">Case ID</th>
                                        <th className="px-4 py-3">Case Title</th>
                                        <th className="px-4 py-3">Classification</th>
                                        <th className="px-4 py-3">Threat Level</th>
                                        <th className="px-4 py-3">Lead Officer</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Last Updated</th>
                                        <th className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#263244]">
                                    {cases.map((c) => (
                                        <tr 
                                            key={c.id || c.caseNumber} 
                                            className="hover:bg-[#1f2937] transition cursor-pointer group"
                                            onClick={() => router.push(`/cases/${c.id}`)}
                                        >
                                            <td className="px-4 py-3 font-mono text-blue-400 text-xs">
                                                {c.caseNumber}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                                                {c.title}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1f2937] border border-[#263244] text-[#94A3B8]">
                                                    {c.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {renderThreatBadge(c.threatLevel)}
                                            </td>
                                            <td className="px-4 py-3 text-[#94A3B8]">
                                                {c.leadOfficer}
                                            </td>
                                            <td className="px-4 py-3">
                                                {renderStatusBadge(c.status)}
                                            </td>
                                            <td className="px-4 py-3 text-[#94A3B8] text-xs">
                                                {(c as any).createdAt ? new Date((c as any).createdAt).toLocaleDateString() : "Just now"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); router.push(`/cases/${c.id}`); }}
                                                    className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-900/30 transition border border-transparent hover:border-blue-800"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <CreateCaseModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCaseCreated={handleCaseCreated}
            />
        </main>
    );
}
