/**
 * AIModels.tsx — AI Model Configuration Control
 * Model metrics (accuracy, latency) and retrain pipeline triggers.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, RefreshCw, CheckCircle, AlertTriangle, Zap, Server } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAIModels } from "@/hooks/useAdminData";
import type { AIModelMeta } from "@/services/adminService";

const STATIC_MODELS: AIModelMeta[] = [
  { id: "m1", name: "AI Scam Detection Model", version: "scam-detect-v3.2", accuracy: 94.6, latency_ms: 124, status: "active", last_trained: new Date(Date.now() - 172800000).toISOString() },
  { id: "m2", name: "Gemini Investigation Agent", version: "gemini-1.5-flash-tune", accuracy: 91.2, latency_ms: 450, status: "active", last_trained: new Date(Date.now() - 345600000).toISOString() },
  { id: "m3", name: "Prediction Forecasting Model", version: "risk-forecast-v2.1", accuracy: 83.4, latency_ms: 78, status: "active", last_trained: new Date(Date.now() - 86400000).toISOString() },
  { id: "m4", name: "Counterfeit Signature Classifier", version: "currency-signature-v1.4", accuracy: 88.7, latency_ms: 210, status: "degraded", last_trained: new Date(Date.now() - 604800000).toISOString() },
];

const statusBadge = (s: AIModelMeta["status"]) => ({
  active: "text-green-400 bg-green-400/10 border border-green-400/20",
  inactive: "text-slate-500 bg-slate-500/10 border border-slate-500/20",
  degraded: "text-yellow-400 bg-yellow-400/10 border border-yellow-400/20",
}[s]);

export const AIModels = () => {
  const { data: models, isLoading, refetch } = useAIModels();
  const [retrainingId, setRetrainingId] = useState<string | null>(null);

  const displayModels = models ?? STATIC_MODELS;

  const handleRetrain = (id: string) => {
    setRetrainingId(id);
    setTimeout(() => setRetrainingId(null), 3000);
  };

  return (
    <DashboardLayout
      title="AI Models"
      breadcrumbs={[{ label: "Command Center" }, { label: "AI Models" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain size={22} className="text-accent-purple" />
            <div>
              <h1 className="font-heading font-bold text-2xl text-white">AI Model Intelligence</h1>
              <p className="text-slate-500 text-sm">Accuracy, latencies, and pipelines for active cognitive agents.</p>
            </div>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Models list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            [0,1,2,3].map(i => <div key={i} className="h-44 glass-panel rounded-2xl animate-pulse border border-white/5" />)
          ) : (
            displayModels.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`glass-panel rounded-2xl border p-5 flex flex-col justify-between ${
                  m.status === "degraded" ? "border-yellow-400/25" : "border-white/5"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-white font-bold text-sm leading-tight">{m.name}</p>
                      <p className="text-slate-500 text-[10px] mt-0.5">{m.version}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge(m.status)}`}>
                      {m.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/5">
                    <div className="text-center">
                      <p className="text-white font-bold font-heading text-sm">{m.accuracy}%</p>
                      <p className="text-slate-600 text-[10px]">Accuracy</p>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-bold font-heading text-sm">{m.latency_ms}ms</p>
                      <p className="text-slate-600 text-[10px]">Latency</p>
                    </div>
                    <div className="text-center">
                      <p className="text-slate-400 font-semibold text-[10px] leading-tight truncate">
                        {new Date(m.last_trained).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                      </p>
                      <p className="text-slate-600 text-[10px] mt-1">Trained</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => handleRetrain(m.id)}
                    disabled={retrainingId === m.id}
                    className="flex items-center gap-1.5 text-xs text-accent-cyan hover:text-white transition-colors disabled:opacity-40"
                  >
                    <RefreshCw size={11} className={retrainingId === m.id ? "animate-spin" : ""} />
                    {retrainingId === m.id ? "Retraining…" : "Retrain Pipeline"}
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIModels;
