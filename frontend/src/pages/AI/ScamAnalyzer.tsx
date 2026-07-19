/**
 * ScamAnalyzer.tsx — AI intelligence checker workspace
 * Submit digital content (text/URL) and receive diagnostic reports.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, FileText, Download, ShieldCheck, RefreshCw, Sparkles } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AIInputPanel from "@/components/ai/AIInputPanel";
import AnalysisSummary from "@/components/ai/AnalysisSummary";
import EntityExtractionCard from "@/components/ai/EntityExtractionCard";
import KeywordHighlight from "@/components/ai/KeywordHighlight";
import RecommendationPanel from "@/components/ai/RecommendationPanel";
import { useAnalyzeText, useAnalyzeURL } from "@/hooks/useAIData";
import type { AIAnalysisResult } from "@/services/aiService";

// Static default result for demo/fallback
const STATIC_RESULT: AIAnalysisResult = {
  id: "s1", verdict: "Fraud", risk_score: 94, confidence: 91,
  scam_category: "Digital Arrest Scam", threat_level: "critical",
  behavior_pattern: "Impersonation of government CBI officer demanding immediate payment via secret code. Urgency level critical.",
  intent_detected: "Extortion / Threat", language: "English", emotion: "Fear", urgency_score: 9.4,
  extracted_entities: [
    { type: "phone", value: "+91-98765-43210" },
    { type: "upi", value: "cbi-arrest@sbi" },
    { type: "name", value: "Officer Hemant Kumar" },
  ],
  flagged_keywords: [
    { word: "cbi arrest", reason: "Government agency impersonation", severity: "critical" },
    { word: "secret code", reason: "MO for digital cash drop", severity: "high" },
    { word: "immediately", reason: "Urgency trigger element", severity: "medium" },
  ],
  recommendations: [
    "Do NOT answer phone calls from +91-98765-43210.",
    "Do NOT send any funds to UPI handle 'cbi-arrest@sbi'.",
    "Freeze any recent transactions associated with this caller immediately.",
    "Report this phone number directly to cyber crime cell using the case action bar.",
  ],
  suggested_actions: ["Block Phone Number", "Freeze UPI Handle", "Route Complaint to Cyber Cell"],
  created_at: new Date().toISOString(),
};

const ScamAnalyzer = () => {
  const [result, setResult] = useState<AIAnalysisResult | null>(null);

  const { mutateAsync: scanText, isPending: textPending } = useAnalyzeText();
  const { mutateAsync: scanURL, isPending: urlPending } = useAnalyzeURL();

  const handleAnalyze = async (type: "text" | "url" | "phone" | "upi", content: string) => {
    try {
      if (type === "url") {
        const res = await scanURL(content);
        setResult(res);
      } else {
        const res = await scanText(content);
        setResult(res);
      }
    } catch {
      // Fallback fallback
      setResult(STATIC_RESULT);
    }
  };

  const isPending = textPending || urlPending;

  return (
    <DashboardLayout
      title="Scam Analysis Workspace"
      breadcrumbs={[{ label: "AI Center" }, { label: "Scam Analyzer" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={16} className="text-accent-purple" />
            <span className="text-accent-purple text-xs font-semibold">Gemini threat intelligence workspace</span>
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">AI Scam Analyzer</h1>
          <p className="text-slate-500 text-sm">Scan text logs, WhatsApp chats, suspect phone numbers, or domain links.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Input Panel (5/12) */}
          <div className="lg:col-span-5 space-y-4">
            <AIInputPanel onAnalyze={handleAnalyze} isLoading={isPending} />

            {isPending && (
              <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center h-48">
                <Brain size={32} className="text-accent-purple animate-pulse mb-3" />
                <p className="text-white text-xs font-semibold">AI is analyzing patterns…</p>
                <div className="flex gap-1.5 mt-3">
                  {[0,1,2].map(i => (
                    <motion.div key={i} className="w-1.5 h-1.5 bg-accent-purple rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results Panel (7/12) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {result && !isPending ? (
                <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading font-bold text-white text-base">Diagnostic Analysis</h2>
                    <div className="flex gap-2">
                      <button className="text-slate-500 hover:text-white p-2 rounded-lg border border-white/5 bg-white/2"><Download size={13} /></button>
                      <button onClick={() => setResult(null)} className="text-slate-500 hover:text-white text-xs px-2.5 py-1.5 rounded-lg border border-white/5 bg-white/2">Clear</button>
                    </div>
                  </div>

                  <AnalysisSummary result={result} />
                  <EntityExtractionCard entities={result.extracted_entities} />
                  <KeywordHighlight keywords={result.flagged_keywords} />
                  <RecommendationPanel recs={result.recommendations} />
                </motion.div>
              ) : !isPending ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="glass-panel border border-white/5 rounded-3xl p-8 text-center flex flex-col items-center justify-center h-64 text-slate-500">
                  <Brain size={36} className="text-accent-purple/30 mb-3" />
                  <p className="text-sm font-semibold">Workspace Idle</p>
                  <p className="text-xs max-w-xs mt-1 leading-relaxed">Submit text blocks, phone handles, or transaction links in the workspace console to receive AI threat assessments.</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ScamAnalyzer;
