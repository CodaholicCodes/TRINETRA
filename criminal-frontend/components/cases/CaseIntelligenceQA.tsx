"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Brain,
  Send,
  Sparkles,
  HelpCircle,
  FileText,
  User,
  CreditCard,
  Building2,
  MapPin,
  Calendar,
  AlertTriangle,
  Layers,
  Copy,
  Check,
  RefreshCw,
  Search,
  Shield,
  ExternalLink,
  ChevronRight,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export interface CaseIntelligenceQAProps {
  caseData: {
    id: number;
    caseNumber: string;
    firReference?: string | null;
    title: string;
    category?: string;
    threatLevel?: string;
    status?: string;
    leadOfficer?: string | null;
    incidentBrief?: string | null;
    targetSuspects?: string | null;
  };
  evidenceCount?: number;
  onAskQuestion?: (
    question: string
  ) => Promise<{
    answer: string;
    entities?: { text: string; type: string }[];
    evidenceCitations?: string[];
  }>;
  onHighlightEntity?: (entityText: string) => void;
  className?: string;
}

interface Message {
  id: string;
  sender: "user" | "copilot";
  timestamp: string;
  text: string;
  entities?: { text: string; type: string }[];
  evidenceCitations?: string[];
}

const PRESET_QUESTIONS = [
  "Who are the prime suspects or persons of interest?",
  "What bank accounts or financial transfers were detected?",
  "Which corporate entities or organizations are involved?",
  "What evidence artifacts are currently filed under this docket?",
  "Summarize key suspicious activities and connections.",
];

export default function CaseIntelligenceQA({
  caseData,
  evidenceCount = 0,
  onAskQuestion,
  onHighlightEntity,
  className = "",
}: CaseIntelligenceQAProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-greeting",
      sender: "copilot",
      timestamp: "Ready",
      text: `Case question panel ready for docket **${caseData.caseNumber}** (${caseData.title}). Submit a question to use this space for case-related inquiries.`,
      entities: [
        { text: caseData.caseNumber, type: "crime" },
        ...(caseData.targetSuspects
          ? caseData.targetSuspects.split(",").map((s) => ({ text: s.trim(), type: "person" }))
          : []),
      ],
      evidenceCitations: evidenceCount > 0 ? [`${evidenceCount} Custody Artifacts on File`] : [],
    },
  ]);

  const [inputQuestion, setInputQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };
  const { case_id } = useParams();
  /** Sends questions to the optional case-specific workflow without inventing answers. */
  const handleSend = async (questionToSend?: string) => {
    const q = (questionToSend || inputQuestion).trim();
    if (!q || loading) return;

    setInputQuestion("");
    const userMsgId = `user-${Date.now()}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // 1. Add User Message
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        timestamp: nowTime,
        text: q,
      },
    ]);

    setLoading(true);

    try {
      const res = await fetch(`http://localhost:3001/ask-question`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: q,
          caseId : Number(case_id)
        }),
        

      });
      if (res.ok) {
        const response = await res.json();
        const answer = response.Response;

        setMessages((prev) => [
          ...prev,
          {
            id: `copilot-${Date.now()}`,
            sender: "copilot",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            text: answer,
            entities: response.entities,
            evidenceCitations: response.evidenceCitations,
          },
        ]);
      }
        
      
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `copilot-err-${Date.now()}`,
          sender: "copilot",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          text: `Unable to process this question: ${err instanceof Error ? err.message : "The case workflow returned an unexpected error."}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "person":
        return <User size={12} className="text-blue-400" />;
      case "bank_account":
      case "account":
        return <CreditCard size={12} className="text-purple-400" />;
      case "organization":
        return <Building2 size={12} className="text-amber-400" />;
      case "location":
        return <MapPin size={12} className="text-emerald-400" />;
      case "money":
        return <span className="text-yellow-400 font-bold text-xs">₹</span>;
      case "date":
        return <Calendar size={12} className="text-slate-400" />;
      case "crime":
        return <AlertTriangle size={12} className="text-red-400" />;
      default:
        return <Layers size={12} className="text-sky-400" />;
    }
  };

  return (
    <div
      className={`bg-[#17232B] rounded-2xl overflow-hidden flex flex-col border border-[#8B744B]/40 shadow-[0_18px_48px_rgba(0,0,0,0.32)] ${className}`}
    >
      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-[#26363B] via-[#1D2B31] to-[#17232B] px-4 py-3.5 border-b border-[#8B744B]/35 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#8B744B]/25 border border-[#C5A65A]/50 flex items-center justify-center text-[#E7D7B0]">
            <Brain size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#F5F0E5] tracking-wide font-sans">
                Case Intelligence Q&amp;A
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#BDA46F]/50 bg-[#8B744B]/20 text-[#E7D7B0] font-semibold tracking-wider">
                CASE FILE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Docket: <span className="text-[#D7B66D]">{caseData.caseNumber}</span> • {caseData.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/graph-analysis/${caseData.id}`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#30434A] hover:bg-[#3B5055] border border-[#71807B]/50 text-xs font-medium text-[#F5F0E5] transition-colors"
          >
            <Layers size={13} className="text-[#D7B66D]" />
            <span>Network Graph</span>
            <ExternalLink size={11} className="text-slate-400" />
          </Link>
        </div>
      </div>

      {/* ── Preset Suggested Question Chips ── */}
      <div className="bg-[#1D2B31] px-4 py-2.5 border-b border-[#8B744B]/30 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1 text-[11px] font-mono text-[#D8D2C3] shrink-0 font-medium mr-1">
          <Sparkles size={12} className="text-[#D7B66D]" />
          <span>Quick Intel:</span>
        </div>
        {PRESET_QUESTIONS.map((pq, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(pq)}
            disabled={loading}
            className="shrink-0 text-[11px] font-sans px-3 py-1.5 rounded-full bg-[#26363B] hover:bg-[#34474B] text-[#E8E2D5] hover:text-white border border-[#71807B]/45 hover:border-[#C5A65A]/70 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <span>{pq}</span>
            <ChevronRight size={10} className="text-slate-500" />
          </button>
        ))}
      </div>

      {/* ── Message Thread ── */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[460px] min-h-[300px] bg-[#111A21]/85">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-full`}
            >
              {/* Sender label & Timestamp */}
              <div className="flex items-center gap-2 mb-1 px-1">
                <span className="text-[10px] font-mono text-slate-400">
                  {isUser ? "Investigating Officer" : "Case Copilot"}
                </span>
                <span className="text-[9px] font-mono text-slate-500">{m.timestamp}</span>
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative rounded-2xl p-4 text-xs sm:text-[13px] leading-relaxed max-w-[88%] sm:max-w-[78%] transition-all ${
                  isUser
                    ? "bg-gradient-to-r from-[#42675D] to-[#31564F] text-white rounded-tr-none shadow-lg border border-[#A3C1B5]/35"
                    : "bg-[#26363B]/95 text-[#E8E2D5] rounded-tl-none border border-[#71807B]/45 shadow-md"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>

                {/* Extracted Entity Tags */}
                {m.entities && m.entities.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Flagged Entities:
                    </span>
                    {m.entities.map((ent, eIdx) => (
                      <button
                        key={eIdx}
                        onClick={() => onHighlightEntity && onHighlightEntity(ent.text)}
                        title={`Click to focus in network graph`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#30434A] hover:bg-[#3B5055] border border-[#71807B]/50 hover:border-[#C5A65A] text-[11px] text-[#F5F0E5] transition-colors cursor-pointer"
                      >
                        {getEntityIcon(ent.type)}
                        <span>{ent.text}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Evidence Citations */}
                {m.evidenceCitations && m.evidenceCitations.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-700/40 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">
                      Citations:
                    </span>
                    {m.evidenceCitations.map((cit, cIdx) => (
                      <span
                        key={cIdx}
                        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#8B744B]/20 border border-[#BDA46F]/40 text-[#E7D7B0]"
                      >
                        <FileText size={10} />
                        <span>{cit}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Copy Button */}
                {!isUser && (
                  <button
                    onClick={() => handleCopy(m.text, m.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-md bg-[#30434A] hover:bg-[#3B5055] text-slate-300 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copy response to clipboard"
                  >
                    {copiedId === m.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3 text-[#D8D2C3] text-xs font-mono p-3 rounded-xl bg-[#26363B] border border-[#71807B]/40 w-fit">
            <RefreshCw size={14} className="animate-spin text-[#D7B66D]" />
            <span>Analyzing case docket &amp; topology records...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Box ── */}
      <div className="p-3 bg-[#1D2B31] border-t border-[#8B744B]/35">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 bg-[#111A21] border border-[#53666A] rounded-xl px-3 py-2 focus-within:border-[#C5A65A] transition-colors"
        >
          <div className="text-slate-500 pl-1">
            <Terminal size={15} />
          </div>
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="Ask anything about this case (suspects, money trail, accounts, CDR)..."
            disabled={loading}
            aria-label="Ask a question about this case"
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputQuestion.trim() || loading}
            className="p-2 rounded-lg bg-[#8B744B] hover:bg-[#A1834E] disabled:opacity-40 text-white transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
            title="Submit question"
            onClick={()=>handleSend(inputQuestion)}
          >
            <Send size={14} />
          </button>
        </form>

        <div className="mt-1.5 px-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span>Press Enter to send your question</span>
          <span className="text-[#D8D2C3]">Case workflow can be connected here</span>
        </div>
      </div>
    </div>
  );
}
