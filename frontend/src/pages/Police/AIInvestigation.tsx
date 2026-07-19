/**
 * AIInvestigation.tsx — Police Command Center
 * AI investigation queue, trigger analysis, and detailed XAI reports.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Zap, CheckCircle, Clock, AlertTriangle, RefreshCw,
  ChevronRight, Loader2, Target, Eye, TrendingUp, BarChart3,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAIQueue, usePoliceCases, useTriggerAI, useAIResult } from "@/hooks/usePoliceData";
import type { AIInvestigationResult } from "@/services/policeService";
import { AIGeminiAssessmentPanel } from "@/components/police/AIGeminiAssessmentPanel";

// Status config
const STATUS_CFG = {
  pending: { text: "text-slate-400", bg: "bg-slate-400/10", dot: "bg-slate-400", icon: <Clock size={12} /> },
  running: { text: "text-accent-purple", bg: "bg-accent-purple/10", dot: "bg-accent-purple animate-pulse", icon: <Loader2 size={12} className="animate-spin" /> },
  completed: { text: "text-green-400", bg: "bg-green-400/10", dot: "bg-green-400", icon: <CheckCircle size={12} /> },
  failed: { text: "text-red-400", bg: "bg-red-400/10", dot: "bg-red-400", icon: <AlertTriangle size={12} /> },
};

// AI Result panel
const AIResultPanel = ({ result }: { result: AIInvestigationResult }) => {
  const riskColor = result.risk_score >= 80 ? "text-red-400" : result.risk_score >= 60 ? "text-orange-400" : "text-yellow-400";
  const riskBg = result.risk_score >= 80 ? "bg-red-500/5 border-red-500/20" : result.risk_score >= 60 ? "bg-orange-500/5 border-orange-500/20" : "bg-yellow-500/5 border-yellow-500/20";

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className={`glass-panel rounded-2xl p-5 border ${riskBg}`}>
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center flex-shrink-0">
            <p className={`font-heading font-bold text-3xl ${riskColor}`}>{result.risk_score}</p>
            <p className="text-slate-500 text-xs">Risk Score</p>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-white font-bold text-sm">{result.fraud_type}</span>
              <span className="text-xs text-accent-purple bg-accent-purple/10 border border-accent-purple/20 px-2 py-0.5 rounded-full">{result.confidence}% confidence</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{result.summary}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Key Entities */}
        {result.key_entities?.length > 0 && (
          <div className="glass-panel rounded-2xl p-4 border border-white/5">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Key Entities</p>
            <div className="space-y-2">
              {result.key_entities.slice(0, 5).map((e, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${e.risk > 70 ? "bg-red-400" : e.risk > 40 ? "bg-yellow-400" : "bg-green-400"}`} />
                  <span className="text-slate-500 text-[10px] uppercase w-12 flex-shrink-0">{e.type}</span>
                  <span className="text-white text-xs font-mono flex-1 truncate">{e.value}</span>
                  <span className={`text-[10px] ${e.risk > 70 ? "text-red-400" : e.risk > 40 ? "text-yellow-400" : "text-green-400"}`}>{e.risk}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Actions */}
        {result.suggested_actions?.length > 0 && (
          <div className="glass-panel rounded-2xl p-4 border border-white/5">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Recommended Actions</p>
            <div className="space-y-2">
              {result.suggested_actions.slice(0, 5).map((a, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Target size={11} className="text-accent-cyan flex-shrink-0 mt-0.5" />
                  <span className="text-slate-300 text-xs">{a}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related Cases */}
      {result.related_cases?.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 border border-white/5">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Related Cases</p>
          <div className="space-y-2">
            {result.related_cases.map((rc, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <code className="text-accent-cyan text-xs font-mono">{rc.case_number}</code>
                  <p className="text-slate-500 text-xs mt-0.5">{rc.reason}</p>
                </div>
                <span className="text-white font-bold text-sm">{rc.similarity}% match</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gemini Threat Assessment */}
      <AIGeminiAssessmentPanel result={result} />
    </div>
  );
};

// Queue Item card
const QueueCard = ({
  item, index, onSelect, isSelected,
}: {
  item: AIInvestigationResult; index: number; onSelect: () => void; isSelected: boolean;
}) => {
  const cfg = STATUS_CFG[item.status] ?? STATUS_CFG.pending;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onSelect}
      className={`rounded-2xl border p-4 cursor-pointer transition-all ${
        isSelected ? "border-accent-purple/40 bg-accent-purple/5" : "border-white/5 hover:border-white/10"
      } glass-panel`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl flex-shrink-0 ${cfg.bg} ${cfg.text}`}>{cfg.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <code className="text-accent-cyan text-xs font-mono">{item.case_number}</code>
            <span className={`text-[10px] ${cfg.text}`}>{item.status}</span>
          </div>
          <p className="text-white text-xs font-semibold">{item.fraud_type || "Analyzing…"}</p>
          {item.status === "completed" && (
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-bold ${item.risk_score >= 80 ? "text-red-400" : item.risk_score >= 60 ? "text-orange-400" : "text-yellow-400"}`}>
                Risk: {item.risk_score}
              </span>
              <span className="text-slate-500 text-xs">· {item.confidence}% conf.</span>
            </div>
          )}
        </div>
        <ChevronRight size={13} className={`text-slate-600 flex-shrink-0 mt-0.5 ${isSelected ? "text-accent-purple" : ""}`} />
      </div>
    </motion.div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const AIInvestigation = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: queue, isLoading, refetch } = useAIQueue();
  const { data: selectedResult } = useAIResult(selectedId ?? "");
  const { mutate: trigger, isPending: triggering } = useTriggerAI();

  // Static fallback queue
  const FALLBACK_QUEUE: AIInvestigationResult[] = [
    {
      case_id: "1", case_number: "RS-2024-001234", status: "completed", risk_score: 94,
      fraud_type: "UPI Fraud Network", confidence: 91,
      summary: "Coordinated UPI fraud ring with 14 victim accounts. Immediate intervention recommended.",
      key_entities: [
        { type: "phone", value: "+91-98XXXXX456", risk: 95 },
        { type: "upi", value: "fraud@upi", risk: 88 },
        { type: "bank", value: "XXXX-XXXX-4521", risk: 85 },
      ],
      suggested_actions: ["Freeze suspect UPI IDs immediately", "Issue lookout notice for suspect", "Coordinate with NPCI for transaction reversal"],
      related_cases: [
        { case_number: "RS-2024-001198", similarity: 87, reason: "Same UPI network" },
        { case_number: "RS-2024-001156", similarity: 72, reason: "Similar MO" },
      ],
      evidence_gaps: ["Victim bank statements needed"],
      started_at: new Date(Date.now() - 3600000).toISOString(),
      completed_at: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      case_id: "2", case_number: "RS-2024-001198", status: "running", risk_score: 0,
      fraud_type: "Analyzing…", confidence: 0,
      summary: "AI investigation in progress…",
      key_entities: [], suggested_actions: [], related_cases: [], evidence_gaps: [],
      started_at: new Date().toISOString(),
    },
    {
      case_id: "3", case_number: "RS-2024-001187", status: "pending", risk_score: 0,
      fraud_type: "Pending", confidence: 0,
      summary: "Queued for AI analysis",
      key_entities: [], suggested_actions: [], related_cases: [], evidence_gaps: [],
      started_at: new Date().toISOString(),
    },
  ];

  const displayQueue = queue && queue.length > 0 ? queue : FALLBACK_QUEUE;
  const displayResult = selectedResult ?? (selectedId ? displayQueue.find(q => q.case_id === selectedId) ?? null : null);

  return (
    <DashboardLayout
      title="AI Investigation"
      breadcrumbs={[{ label: "Command Center" }, { label: "AI Investigation" }]}
    >
      <div className="p-5 h-full">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 h-full">
          {/* Left: Queue */}
          <div className="xl:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain size={18} className="text-accent-purple" />
                <h1 className="font-heading font-bold text-xl text-white">AI Queue</h1>
                <div className="w-2 h-2 bg-accent-purple rounded-full animate-pulse" />
              </div>
              <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
                <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Running", value: displayQueue.filter(q => q.status === "running").length, color: "text-accent-purple" },
                { label: "Complete", value: displayQueue.filter(q => q.status === "completed").length, color: "text-green-400" },
                { label: "Pending", value: displayQueue.filter(q => q.status === "pending").length, color: "text-slate-400" },
              ].map(s => (
                <div key={s.label} className="glass-panel rounded-xl p-3 border border-white/5 text-center">
                  <p className={`font-heading font-bold text-xl ${s.color}`}>{s.value}</p>
                  <p className="text-slate-600 text-[10px]">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Queue list */}
            <div className="space-y-2">
              {isLoading ? (
                [...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white/3 rounded-2xl border border-white/5 animate-pulse" />)
              ) : (
                displayQueue.map((item, i) => (
                  <QueueCard
                    key={item.case_id}
                    item={item}
                    index={i}
                    onSelect={() => setSelectedId(item.case_id)}
                    isSelected={selectedId === item.case_id}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right: Result detail */}
          <div className="xl:col-span-8">
            {displayResult && displayResult.status === "completed" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 size={16} className="text-accent-cyan" />
                    <h2 className="font-heading font-bold text-white text-lg">
                      AI Report — <code className="text-accent-cyan font-mono">{displayResult.case_number}</code>
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {displayResult.completed_at ? `Completed ${new Date(displayResult.completed_at).toLocaleTimeString("en-IN")}` : ""}
                  </span>
                </div>
                <AIResultPanel result={displayResult} />
              </div>
            ) : displayResult?.status === "running" ? (
              <div className="flex flex-col items-center justify-center h-64">
                <Brain size={48} className="text-accent-purple animate-pulse mb-4" />
                <p className="text-white font-heading font-bold text-lg mb-2">AI Analysis In Progress</p>
                <p className="text-slate-400 text-sm">Gemini AI is analyzing case {displayResult.case_number}…</p>
                <div className="flex gap-1.5 mt-4">
                  {[0,1,2,3,4].map(i => (
                    <motion.div key={i} className="w-1.5 h-1.5 bg-accent-purple rounded-full"
                      animate={{ y: [0, -8, 0] }} transition={{ duration: 0.8, delay: i * 0.12, repeat: Infinity }} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <Brain size={48} className="text-accent-purple/30 mb-4" />
                <p className="text-white font-heading font-bold text-lg mb-2">Select a Case</p>
                <p className="text-slate-500 text-sm">Choose a case from the queue to view AI analysis results.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIInvestigation;
