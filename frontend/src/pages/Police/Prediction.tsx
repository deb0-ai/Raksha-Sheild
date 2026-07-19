/**
 * Prediction.tsx — Police Command Center
 * AI fraud trend predictions, risk forecasts, and emerging threats.
 */
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, AlertTriangle, Brain, RefreshCw, MapPin, Target, BarChart2, ArrowUp, ArrowDown, Minus } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { RiskGauge } from "@/components/police/RiskGauge";
import { usePredictions } from "@/hooks/usePoliceData";
import type { PredictionResponse } from "@/services/policeService";
import { AIForecastNarrativePanel } from "@/components/police/AIForecastNarrativePanel";

// Static fallback
const FALLBACK_PREDICTIONS: PredictionResponse = {
  generated_at: new Date().toISOString(),
  model_version: "Raksha-Predict-v2.1",
  overall_risk_index: 72,
  predictions: [
    { fraud_type: "Digital Arrest", predicted_cases_next_30d: 4200, confidence: 87, trend: "rising", hotspot_states: ["Delhi", "UP", "Maharashtra"], risk_level: "Critical", growth_rate: 34 },
    { fraud_type: "UPI Fraud", predicted_cases_next_30d: 8900, confidence: 91, trend: "rising", hotspot_states: ["Maharashtra", "Karnataka", "Gujarat"], risk_level: "Critical", growth_rate: 18 },
    { fraud_type: "Investment Fraud", predicted_cases_next_30d: 2300, confidence: 82, trend: "rising", hotspot_states: ["Delhi", "Gujarat", "Tamil Nadu"], risk_level: "High", growth_rate: 22 },
    { fraud_type: "Phishing", predicted_cases_next_30d: 5600, confidence: 89, trend: "stable", hotspot_states: ["Pan India"], risk_level: "High", growth_rate: 5 },
    { fraud_type: "Job Fraud", predicted_cases_next_30d: 1800, confidence: 76, trend: "rising", hotspot_states: ["Bihar", "UP", "Rajasthan"], risk_level: "Medium", growth_rate: 12 },
    { fraud_type: "Lottery Scam", predicted_cases_next_30d: 980, confidence: 71, trend: "declining", hotspot_states: ["Rural areas"], risk_level: "Medium", growth_rate: -8 },
  ],
  emerging_threats: [
    { threat: "AI Voice Cloning for OTP Bypass", probability: 78, estimated_start: "2025-02-15" },
    { threat: "Deepfake Video KYC Fraud", probability: 65, estimated_start: "2025-03-01" },
    { threat: "QR Code Malware for UPI", probability: 82, estimated_start: "2025-01-28" },
  ],
  recommendations: [
    "Increase cybercrime cell staffing in Delhi NCR by 30%",
    "Coordinate with telecom providers to flag SIM swap attempts",
    "Launch public awareness campaign targeting senior citizens",
    "Fast-track AI investigation for all Digital Arrest complaints",
    "Deploy dedicated UPI fraud task force in Maharashtra",
  ],
};

const RISK_COLORS = {
  Critical: { text: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/20", bar: "#EF4444" },
  High: { text: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/20", bar: "#F97316" },
  Medium: { text: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/20", bar: "#EAB308" },
  Low: { text: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/20", bar: "#34D399" },
};

const TrendArrow = ({ trend, growth }: { trend: string; growth: number }) => {
  if (trend === "rising") return <span className="flex items-center gap-0.5 text-red-400 text-xs"><ArrowUp size={10} /> +{growth}%</span>;
  if (trend === "declining") return <span className="flex items-center gap-0.5 text-green-400 text-xs"><ArrowDown size={10} /> {growth}%</span>;
  return <span className="flex items-center gap-0.5 text-slate-400 text-xs"><Minus size={10} /> Stable</span>;
};

const Prediction = () => {
  const { data, isLoading, refetch } = usePredictions();
  const pred = data ?? FALLBACK_PREDICTIONS;

  const maxCases = Math.max(...pred.predictions.map(p => p.predicted_cases_next_30d));

  return (
    <DashboardLayout
      title="Predictions"
      breadcrumbs={[{ label: "Command Center" }, { label: "AI Predictions" }]}
    >
      <div className="p-5 max-w-screen-xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain size={22} className="text-accent-purple" />
            <div>
              <h1 className="font-heading font-bold text-2xl text-white">Fraud Prediction Engine</h1>
              <p className="text-slate-500 text-sm">Model: {pred.model_version} · Updated: {new Date(pred.generated_at).toLocaleTimeString("en-IN")}</p>
            </div>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Top row: Risk gauge + overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Overall risk */}
          <div className="glass-panel rounded-3xl p-6 border border-white/8 flex flex-col items-center justify-center">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4">30-Day Risk Forecast</p>
            <RiskGauge value={pred.overall_risk_index} label="National Risk Index" size={200} />
          </div>

          {/* Summary stats */}
          <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/8">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4">30-Day Forecast Summary</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-5">
              {[
                { label: "Total Predicted Cases", value: pred.predictions.reduce((s, p) => s + p.predicted_cases_next_30d, 0).toLocaleString(), color: "text-white" },
                { label: "Critical Threats", value: pred.predictions.filter(p => p.risk_level === "Critical").length, color: "text-red-400" },
                { label: "Emerging Threats", value: pred.emerging_threats.length, color: "text-orange-400" },
              ].map((s, i) => (
                <div key={i} className="bg-white/3 rounded-xl border border-white/5 p-3 text-center">
                  <p className={`font-heading font-bold text-2xl ${s.color}`}>{s.value}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Recommendations */}
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">AI Recommendations</p>
            <div className="space-y-2">
              {pred.recommendations.slice(0, 3).map((r, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm">
                  <Target size={13} className="text-accent-cyan flex-shrink-0 mt-0.5" />
                  <p className="text-slate-300">{r}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Predictions grid */}
        <div>
          <h2 className="font-heading font-bold text-white text-lg mb-4">Fraud Type Forecasts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pred.predictions.map((p, i) => {
              const cfg = RISK_COLORS[p.risk_level] ?? RISK_COLORS.Low;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  className={`glass-panel rounded-2xl border p-5 ${cfg.border} ${cfg.bg}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold text-sm">{p.fraud_type}</p>
                      <TrendArrow trend={p.trend} growth={p.growth_rate} />
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${cfg.border} ${cfg.text}`}>{p.risk_level}</span>
                  </div>

                  {/* Predicted cases */}
                  <p className={`font-heading font-bold text-2xl ${cfg.text} mb-1`}>{p.predicted_cases_next_30d.toLocaleString()}</p>
                  <p className="text-slate-500 text-xs mb-3">predicted cases (30 days)</p>

                  {/* Bar */}
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-3">
                    <motion.div className="h-full rounded-full" style={{ background: cfg.bar }}
                      initial={{ width: 0 }} animate={{ width: `${(p.predicted_cases_next_30d / maxCases) * 100}%` }}
                      transition={{ duration: 0.8, delay: i * 0.07 }} />
                  </div>

                  {/* Hotspots */}
                  <div>
                    <p className="text-slate-600 text-[10px] mb-1.5 flex items-center gap-1"><MapPin size={8} /> Hotspot States</p>
                    <div className="flex flex-wrap gap-1">
                      {p.hotspot_states.map(s => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-slate-400">{s}</span>
                      ))}
                    </div>
                  </div>

                  {/* Confidence */}
                  <p className="text-slate-600 text-[10px] mt-2 text-right">{p.confidence}% model confidence</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Emerging Threats */}
        <div>
          <h2 className="font-heading font-bold text-white text-lg mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange-400" /> Emerging Threats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pred.emerging_threats.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="glass-panel rounded-2xl p-5 border border-orange-400/20 bg-orange-400/3">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={16} className="text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white font-semibold text-sm mb-2">{t.threat}</p>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-slate-500 text-xs">Probability</span>
                      <span className="text-orange-400 font-bold text-sm">{t.probability}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
                      <motion.div className="h-full bg-orange-400 rounded-full"
                        initial={{ width: 0 }} animate={{ width: `${t.probability}%` }} transition={{ duration: 0.8, delay: i * 0.1 + 0.3 }} />
                    </div>
                    <p className="text-slate-600 text-xs">Est. emergence: {new Date(t.estimated_start).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Gemini Strategic Briefing */}
        <AIForecastNarrativePanel predictions={pred} />
      </div>
    </DashboardLayout>
  );
};

export default Prediction;
