/**
 * CounterfeitCases.tsx — Police Command Center
 * Counterfeit currency case management with image preview and AI analysis.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image, CheckCircle, XCircle, AlertTriangle, RefreshCw, Filter, Eye, X, BarChart2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useCounterfeitCases } from "@/hooks/usePoliceData";
import type { CounterfeitCase } from "@/services/policeService";

// Static fallback
const STATIC_CASES: CounterfeitCase[] = [
  {
    id: "1", denomination: 500, is_genuine: false, confidence: 94.2, risk_level: "High",
    city: "Bengaluru", state: "Karnataka",
    security_features_passed: 3, security_features_checked: 8,
    details: [
      { feature: "Magnetic Thread", passed: false, note: "Thread not detected" },
      { feature: "Watermark", passed: false, note: "Gandhi watermark absent" },
      { feature: "Color Shift Ink", passed: true, note: "Passed" },
      { feature: "UV Feature", passed: false, note: "UV threads not visible" },
      { feature: "Micro Lettering", passed: false, note: "Blurred RBI text" },
      { feature: "Intaglio Printing", passed: true, note: "Passed" },
      { feature: "Serial Number", passed: false, note: "Series not matching RBI" },
      { feature: "Paper Texture", passed: true, note: "Similar to genuine" },
    ],
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "2", denomination: 2000, is_genuine: false, confidence: 87.6, risk_level: "High",
    city: "Mumbai", state: "Maharashtra",
    security_features_passed: 4, security_features_checked: 8,
    details: [
      { feature: "Magnetic Thread", passed: true, note: "Passed" },
      { feature: "Watermark", passed: false, note: "Absent" },
      { feature: "Color Shift Ink", passed: false, note: "No shift detected" },
      { feature: "UV Feature", passed: true, note: "Passed" },
      { feature: "Micro Lettering", passed: true, note: "Passed" },
      { feature: "Intaglio Printing", passed: false, note: "Flat printing" },
      { feature: "Serial Number", passed: true, note: "Passed" },
      { feature: "Paper Texture", passed: false, note: "Smooth paper" },
    ],
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "3", denomination: 200, is_genuine: true, confidence: 96.8, risk_level: "Low",
    city: "Delhi", state: "Delhi",
    security_features_passed: 8, security_features_checked: 8,
    details: [
      { feature: "Magnetic Thread", passed: true, note: "Passed" },
      { feature: "Watermark", passed: true, note: "Passed" },
      { feature: "Color Shift Ink", passed: true, note: "Passed" },
      { feature: "UV Feature", passed: true, note: "Passed" },
      { feature: "Micro Lettering", passed: true, note: "Passed" },
      { feature: "Intaglio Printing", passed: true, note: "Passed" },
      { feature: "Serial Number", passed: true, note: "Passed" },
      { feature: "Paper Texture", passed: true, note: "Passed" },
    ],
    created_at: new Date(Date.now() - 10800000).toISOString(),
  },
];

// Case detail modal
const CaseModal = ({ caseData, onClose }: { caseData: CounterfeitCase; onClose: () => void }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, y: 20 }}
      className="bg-[#0D1829] border border-white/10 rounded-3xl p-6 max-w-lg w-full"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="font-heading font-bold text-white text-lg">₹{caseData.denomination} Note Analysis</h3>
          <p className="text-slate-400 text-sm">{caseData.city}, {caseData.state}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/8 text-slate-500 hover:text-white transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Verdict */}
      <div className={`flex items-center gap-3 p-4 rounded-2xl mb-5 ${
        caseData.is_genuine ? "bg-green-400/10 border border-green-400/20" : "bg-red-400/10 border border-red-400/20"
      }`}>
        {caseData.is_genuine
          ? <CheckCircle size={24} className="text-green-400" />
          : <XCircle size={24} className="text-red-400" />
        }
        <div>
          <p className={`font-heading font-bold text-lg ${caseData.is_genuine ? "text-green-400" : "text-red-400"}`}>
            {caseData.is_genuine ? "GENUINE" : "COUNTERFEIT"}
          </p>
          <p className="text-slate-400 text-sm">{caseData.confidence.toFixed(1)}% confidence · {caseData.security_features_passed}/{caseData.security_features_checked} features passed</p>
        </div>
      </div>

      {/* Feature breakdown */}
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Security Feature Check</p>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {caseData.details.map((d, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <div className="flex items-center gap-2">
              {d.passed
                ? <CheckCircle size={12} className="text-green-400 flex-shrink-0" />
                : <XCircle size={12} className="text-red-400 flex-shrink-0" />
              }
              <span className="text-white text-xs">{d.feature}</span>
            </div>
            <span className={`text-xs ${d.passed ? "text-green-400" : "text-red-400"}`}>{d.note}</span>
          </div>
        ))}
      </div>
    </motion.div>
  </motion.div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const CounterfeitCases = () => {
  const [filter, setFilter] = useState<boolean | undefined>(undefined);
  const [selectedCase, setSelectedCase] = useState<CounterfeitCase | null>(null);

  const { data, isLoading, refetch } = useCounterfeitCases({
    is_genuine: filter,
  });

  const cases = data?.items ?? STATIC_CASES;
  const filtered = filter !== undefined ? cases.filter(c => c.is_genuine === filter) : cases;

  const totalFake = cases.filter(c => !c.is_genuine).length;
  const totalGenuine = cases.filter(c => c.is_genuine).length;
  const avgConfidence = cases.reduce((sum, c) => sum + c.confidence, 0) / (cases.length || 1);

  return (
    <DashboardLayout
      title="Counterfeit Cases"
      breadcrumbs={[{ label: "Command Center" }, { label: "Counterfeit Cases" }]}
    >
      <div className="p-5 max-w-6xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">Counterfeit Currency Cases</h1>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Cases", value: cases.length, color: "text-white", icon: <BarChart2 size={16} /> },
            { label: "Counterfeit", value: totalFake, color: "text-red-400", icon: <XCircle size={16} /> },
            { label: "Genuine", value: totalGenuine, color: "text-green-400", icon: <CheckCircle size={16} /> },
            { label: "Avg Confidence", value: `${avgConfidence.toFixed(1)}%`, color: "text-accent-cyan", icon: <BarChart2 size={16} /> },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="glass-panel rounded-2xl p-4 border border-white/5">
              <div className={`mb-2 ${s.color}`}>{s.icon}</div>
              <p className={`font-heading font-bold text-2xl ${s.color}`}>{s.value}</p>
              <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2">
          {[
            { label: "All", value: undefined },
            { label: "Counterfeit Only", value: false },
            { label: "Genuine Only", value: true },
          ].map(f => (
            <button key={String(f.label)} onClick={() => setFilter(f.value)}
              className={`text-xs px-4 py-2 rounded-xl border transition-all ${filter === f.value ? "border-accent-cyan/30 bg-accent-cyan/8 text-accent-cyan" : "border-white/8 text-slate-500 hover:text-slate-300"}`}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Cases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading
            ? [...Array(6)].map((_, i) => <div key={i} className="h-52 glass-panel rounded-2xl border border-white/5 animate-pulse" />)
            : filtered.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className={`glass-panel rounded-2xl border p-5 ${c.is_genuine ? "border-green-400/15" : "border-red-400/20"} hover:border-opacity-50 transition-all`}>
                {/* Image placeholder */}
                <div className={`h-28 rounded-xl mb-4 flex items-center justify-center border ${c.is_genuine ? "border-green-400/15 bg-green-400/3" : "border-red-400/15 bg-red-400/3"}`}>
                  {c.image_url
                    ? <img src={c.image_url} alt="Note" className="h-full w-full object-cover rounded-xl" />
                    : (
                      <div className="text-center">
                        <Image size={28} className="mx-auto mb-1 text-slate-600" />
                        <p className="text-slate-600 text-xs">₹{c.denomination} Note</p>
                      </div>
                    )
                  }
                </div>

                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <p className="text-white font-bold text-lg">₹{c.denomination}</p>
                    <p className="text-slate-500 text-xs">{c.city}, {c.state}</p>
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                    c.is_genuine ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-red-400 bg-red-400/10 border-red-400/20"
                  }`}>
                    {c.is_genuine ? <CheckCircle size={10} /> : <XCircle size={10} />}
                    {c.is_genuine ? "Genuine" : "Fake"}
                  </div>
                </div>

                {/* Feature bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-500">Security Features</span>
                    <span className="text-white">{c.security_features_passed}/{c.security_features_checked} passed</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${c.is_genuine ? "bg-green-400" : "bg-red-400"}`}
                      style={{ width: `${(c.security_features_passed / c.security_features_checked) * 100}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-xs">{c.confidence.toFixed(1)}% confidence</span>
                  <button onClick={() => setSelectedCase(c)}
                    className="flex items-center gap-1.5 text-xs text-accent-cyan hover:text-white transition-colors">
                    <Eye size={12} /> View Analysis
                  </button>
                </div>
              </motion.div>
            ))
          }
        </div>
      </div>

      <AnimatePresence>
        {selectedCase && <CaseModal caseData={selectedCase} onClose={() => setSelectedCase(null)} />}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default CounterfeitCases;
