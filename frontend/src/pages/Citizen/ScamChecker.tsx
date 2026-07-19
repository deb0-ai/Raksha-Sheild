/**
 * ScamChecker.tsx — Citizen Portal
 * AI-powered suspicious message / URL / call analysis tool.
 */
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, AlertTriangle, CheckCircle, Send, Trash2,
  Tag, Lightbulb, History, ChevronRight, Brain,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useCheckScam, useRecentScamChecks } from "@/hooks/useCitizenData";
import type { ScamCheckResult } from "@/services/citizenService";

const QUICK_EXAMPLES = [
  "Congratulations! You've won ₹25 lakh in KBC Lottery. Call 9876543210 to claim.",
  "Your Aadhaar card will be suspended in 24 hours. Update now at govt-india-update.com",
  "Urgent: Your bank account has suspicious activity. Click here to verify: bit.ly/3xyzabc",
];

import { AIScamDeepAnalysis } from "@/components/citizen/AIScamDeepAnalysis";

// ─── Result Display ───────────────────────────────────────────────────────────
const AnalysisResult = ({ result, text }: { result: ScamCheckResult, text: string }) => {
  const isScam = result.is_scam;
  const riskColor =
    result.risk_score >= 80 ? "text-red-400" :
    result.risk_score >= 60 ? "text-orange-400" :
    result.risk_score >= 40 ? "text-yellow-400" : "text-green-400";

  const CIRCUMFERENCE = 2 * Math.PI * 32;
  const offset = CIRCUMFERENCE - (result.risk_score / 100) * CIRCUMFERENCE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel rounded-2xl border p-6 ${
        isScam ? "border-red-500/20 bg-red-500/3" : "border-green-400/20 bg-green-400/3"
      }`}
    >
      {/* Top row */}
      <div className="flex items-start gap-4 mb-5">
        {/* Risk ring */}
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
            <motion.circle
              cx="36" cy="36" r="32" fill="none"
              stroke={result.risk_score >= 80 ? "#F87171" : result.risk_score >= 60 ? "#FB923C" : result.risk_score >= 40 ? "#FBBF24" : "#34D399"}
              strokeWidth="6" strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              initial={{ strokeDashoffset: CIRCUMFERENCE }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.8 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`font-heading font-bold text-lg leading-none ${riskColor}`}>{result.risk_score}</p>
            <p className="text-slate-500 text-[9px]">/ 100</p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isScam ? (
              <AlertTriangle size={18} className="text-red-400" />
            ) : (
              <CheckCircle size={18} className="text-green-400" />
            )}
            <h3 className={`font-heading font-bold text-lg ${isScam ? "text-red-400" : "text-green-400"}`}>
              {isScam ? "⚠️ SCAM DETECTED" : "✅ Looks Safe"}
            </h3>
          </div>
          {result.scam_type && (
            <div className="flex items-center gap-1.5 mb-2">
              <Tag size={11} className="text-slate-500" />
              <span className="text-slate-400 text-xs">{result.scam_type}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 mb-1">
            <Brain size={11} className="text-accent-purple" />
            <span className="text-slate-500 text-xs">Confidence: <span className="text-white">{result.confidence}%</span></span>
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div className="mb-4 p-4 bg-white/3 rounded-xl border border-white/5">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">AI Analysis</p>
        <p className="text-slate-300 text-sm leading-relaxed">{result.explanation}</p>
      </div>

      {/* Keywords */}
      {result.keywords.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-2">Suspicious Keywords Detected</p>
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((kw) => (
              <span key={kw} className="text-xs px-2.5 py-1 bg-red-400/10 border border-red-400/20 text-red-400 rounded-full">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recommendation */}
      <div className={`flex items-start gap-3 p-4 rounded-xl border ${
        isScam ? "bg-red-400/5 border-red-400/15" : "bg-green-400/5 border-green-400/15"
      }`}>
        <Lightbulb size={14} className={isScam ? "text-red-400" : "text-green-400"} />
        <p className="text-xs text-slate-400 leading-relaxed">{result.recommendation}</p>
      </div>

      {/* Gemini Deep Analysis */}
      {isScam && <AIScamDeepAnalysis result={result} text={text} />}
    </motion.div>
  );
};

// ─── History Item ─────────────────────────────────────────────────────────────
const HistoryItem = ({ item, onReuse }: { item: ScamCheckResult; onReuse: (t: string) => void }) => (
  <motion.div
    whileHover={{ x: 4 }}
    onClick={() => onReuse(item.text)}
    className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/5 hover:border-white/10 bg-white/2 cursor-pointer group transition-all"
  >
    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.is_scam ? "bg-red-400" : "bg-green-400"}`} />
    <p className="text-slate-400 text-xs truncate flex-1">{item.text.slice(0, 80)}…</p>
    <ChevronRight size={12} className="text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
  </motion.div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const ScamChecker = () => {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScamCheckResult | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { mutateAsync: check, isPending } = useCheckScam();
  const { data: history } = useRecentScamChecks();

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setResult(null);
    try {
      const res = await check({ text: text.trim() });
      setResult(res);
    } catch {
      // handled by interceptor
    }
  };

  const handleReuse = (t: string) => {
    setText(t);
    setResult(null);
    textareaRef.current?.focus();
  };

  return (
    <DashboardLayout
      title="AI Scam Checker"
      breadcrumbs={[{ label: "Home" }, { label: "Scam Checker" }]}
    >
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-7 border border-white/8 bg-gradient-to-br from-accent-purple/5 to-accent-blue/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-2xl bg-accent-purple/10 border border-accent-purple/20">
              <Shield size={24} className="text-accent-purple" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-white text-xl">AI Scam Detector</h1>
              <p className="text-slate-400 text-xs">Powered by Raksha Shield Gemini AI</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            Paste any suspicious message, email, SMS, WhatsApp message, or URL below.
            Our AI will analyze it for scam patterns in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Input */}
          <div className="lg:col-span-2 space-y-4">
            {/* Quick examples */}
            <div>
              <p className="text-xs text-slate-500 mb-2">Quick examples (click to try):</p>
              <div className="space-y-2">
                {QUICK_EXAMPLES.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => handleReuse(ex)}
                    className="w-full text-left text-xs text-slate-500 hover:text-slate-300 px-3 py-2 rounded-lg border border-white/5 hover:border-white/10 bg-white/2 transition-all truncate"
                  >
                    📋 {ex.slice(0, 70)}…
                  </button>
                ))}
              </div>
            </div>

            {/* Main input */}
            <div className="glass-panel rounded-2xl p-5 border border-white/8">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste suspicious message, email, or URL here…"
                  rows={6}
                  className="w-full bg-white/3 border border-white/10 rounded-xl p-4 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-purple/30 resize-none transition-all"
                />
                {text && (
                  <button
                    onClick={() => { setText(""); setResult(null); }}
                    className="absolute top-3 right-3 text-slate-500 hover:text-red-400 transition-colors"
                    aria-label="Clear"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-slate-600">{text.length} characters</span>
                <motion.button
                  onClick={handleAnalyze}
                  disabled={!text.trim() || isPending}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 bg-gradient-to-r from-accent-purple to-accent-blue text-white font-heading font-semibold px-6 py-2.5 rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPending ? (
                    <>
                      <Brain size={14} className="animate-pulse" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      Analyze with AI
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Result */}
            <AnimatePresence>
              {isPending && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-panel rounded-2xl p-8 border border-accent-purple/15 flex flex-col items-center gap-3"
                >
                  <Brain size={30} className="text-accent-purple animate-pulse" />
                  <p className="text-slate-400 text-sm">AI is analyzing the message…</p>
                  <div className="flex gap-1.5">
                    {[0,1,2].map(i => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 bg-accent-purple rounded-full"
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              {result && !isPending && <AnalysisResult result={result} text={text} />}
            </AnimatePresence>
          </div>

          {/* Right: History + Tips */}
          <div className="space-y-5">
            {/* Recent analyses */}
            {history && history.length > 0 && (
              <div className="glass-panel rounded-2xl p-4 border border-white/5">
                <div className="flex items-center gap-2 mb-3">
                  <History size={14} className="text-slate-500" />
                  <h3 className="font-heading font-semibold text-white text-xs">Recent Checks</h3>
                </div>
                <div className="space-y-2">
                  {history.slice(0, 5).map((item) => (
                    <HistoryItem key={item.id} item={item} onReuse={handleReuse} />
                  ))}
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="glass-panel rounded-2xl p-4 border border-white/5">
              <h3 className="font-heading font-semibold text-white text-xs mb-3 flex items-center gap-2">
                <Lightbulb size={13} className="text-yellow-400" /> Scam Warning Signs
              </h3>
              <ul className="space-y-2">
                {[
                  "Urgent language demanding immediate action",
                  "Requests for OTP, PIN or password",
                  "Too-good-to-be-true prizes or offers",
                  "Unknown short links (bit.ly, tinyurl)",
                  "Impersonating govt or bank officials",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ScamChecker;
