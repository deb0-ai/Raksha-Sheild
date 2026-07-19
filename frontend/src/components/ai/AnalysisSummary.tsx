/**
 * AnalysisSummary.tsx
 * Displays the core diagnostic results of the AI scam check.
 * Includes risk score, verdict badge, confidence and behavioral pattern.
 */
import { motion } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, ShieldCheck, Percent, Clock } from "lucide-react";
import type { AIAnalysisResult } from "@/services/aiService";

const VERDICT_CONFIG = {
  Safe: { text: "text-green-400", bg: "bg-green-400/10 border-green-400/25", icon: <ShieldCheck size={20} /> },
  Suspicious: { text: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/25", icon: <AlertTriangle size={20} /> },
  Fraud: { text: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/25", icon: <XCircle size={20} /> },
  "High Risk": { text: "text-red-400", bg: "bg-red-400/10 border-red-400/25", icon: <XCircle size={20} /> },
  Critical: { text: "text-red-400", bg: "bg-red-500/10 border-red-500/25 shadow-[0_0_12px_rgba(239,68,68,0.15)]", icon: <XCircle size={20} /> },
};

interface AnalysisSummaryProps {
  result: AIAnalysisResult;
}

export const AnalysisSummary = ({ result }: AnalysisSummaryProps) => {
  const cfg = VERDICT_CONFIG[result.verdict] ?? VERDICT_CONFIG.Safe;

  return (
    <div className="space-y-4">
      {/* Verdict banner */}
      <div className={`p-5 rounded-2xl border flex items-start gap-4 ${cfg.bg}`}>
        <div className={cfg.text}>{cfg.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <h3 className={`font-heading font-bold text-lg ${cfg.text}`}>{result.verdict} Verdict</h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/8 text-slate-400">
              {result.scam_category}
            </span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">{result.behavior_pattern}</p>
        </div>
      </div>

      {/* Detail statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Risk Index", value: `${result.risk_score}/100`, text: cfg.text },
          { label: "Confidence", value: `${result.confidence}%`, text: "text-white" },
          { label: "Urgency Score", value: `${result.urgency_score}/10`, text: result.urgency_score > 7 ? "text-red-400" : "text-yellow-400" },
          { label: "Language", value: result.language, text: "text-slate-300" },
        ].map((stat, i) => (
          <div key={i} className="glass-panel rounded-xl border border-white/5 p-4 text-center">
            <p className={`font-heading font-bold text-xl ${stat.text}`}>{stat.value}</p>
            <p className="text-slate-600 text-[10px] mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisSummary;
