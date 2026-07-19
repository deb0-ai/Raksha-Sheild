/**
 * AnalysisHistory.tsx — Scam scan diagnostic history log
 * Paginated lists of scanned contents, categorization, and risk indices.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, Search, RefreshCw, AlertTriangle, Eye, ShieldCheck, HelpCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAnalysisHistory } from "@/hooks/useAIData";
import type { AIAnalysisResult } from "@/services/aiService";

// Static fallback
const STATIC_HISTORY: AIAnalysisResult[] = [
  { id: "1", verdict: "Fraud", risk_score: 94, confidence: 91, scam_category: "Digital Arrest", threat_level: "critical", behavior_pattern: "Extortion", intent_detected: "Extortion", language: "English", emotion: "Fear", urgency_score: 9.4, extracted_entities: [], flagged_keywords: [], recommendations: [], suggested_actions: [], created_at: new Date().toISOString() },
  { id: "2", verdict: "Suspicious", risk_score: 68, confidence: 84, scam_category: "UPI Buyer QR Scan", threat_level: "high", behavior_pattern: "Impersonation", intent_detected: "Impersonation", language: "Hindi", emotion: "Confusion", urgency_score: 7.2, extracted_entities: [], flagged_keywords: [], recommendations: [], suggested_actions: [], created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: "3", verdict: "Safe", risk_score: 12, confidence: 96, scam_category: "Genuine Support Link", threat_level: "low", behavior_pattern: "None", intent_detected: "None", language: "English", emotion: "Calm", urgency_score: 1.2, extracted_entities: [], flagged_keywords: [], recommendations: [], suggested_actions: [], created_at: new Date(Date.now() - 7200000).toISOString() },
];

const verdictColor = (v: AIAnalysisResult["verdict"]) => ({
  Safe: "text-green-400 border-green-400/20 bg-green-400/10",
  Suspicious: "text-yellow-400 border-yellow-400/20 bg-yellow-400/10",
  Fraud: "text-orange-400 border-orange-400/20 bg-orange-400/10",
  "High Risk": "text-red-400 border-red-400/20 bg-red-400/10",
  Critical: "text-red-400 border-red-500/20 bg-red-500/10",
}[v]);

const AnalysisHistory = () => {
  const [search, setSearch] = useState("");
  const { data: history, isLoading, refetch } = useAnalysisHistory();

  const list = history ?? STATIC_HISTORY;
  const filtered = list.filter(item => !search || item.scam_category.toLowerCase().includes(search.toLowerCase()) || item.verdict.toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout
      title="Analysis History"
      breadcrumbs={[{ label: "AI Center" }, { label: "Scan History" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">Analysis History Logs</h1>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Filter */}
        <div className="relative">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by category, verdict..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
        </div>

        {/* List */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-white/3 border-b border-white/5 text-slate-500">
              <tr>
                <th className="py-3 px-4 text-left font-semibold uppercase">Scan Date</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">Verdict</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">Scam Category</th>
                <th className="py-3 px-4 text-center font-semibold uppercase">Risk Score</th>
                <th className="py-3 px-4 text-right font-semibold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [0,1,2].map(i => (
                  <tr key={i} className="animate-pulse">
                    {[0,1,2,3,4].map(j => <td key={j} className="py-4 px-4"><div className="h-4 bg-white/5 rounded w-16" /></td>)}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-500">No scans logged matching filters.</td></tr>
              ) : (
                filtered.map((item, i) => (
                  <tr key={item.id || i} className="hover:bg-white/2">
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(item.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${verdictColor(item.verdict)}`}>
                        {item.verdict}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-white font-medium">{item.scam_category}</td>
                    <td className="py-3.5 px-4 text-center font-heading font-bold text-slate-200">{item.risk_score}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-colors" aria-label="Details">
                        <Eye size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AnalysisHistory;
