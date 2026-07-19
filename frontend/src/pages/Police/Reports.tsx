/**
 * Reports.tsx — Police Command Center
 * Report generation, download, preview, and management.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileBarChart, Download, Eye, Search, Plus, RefreshCw,
  Loader2, CheckCircle, AlertTriangle, Clock, Filter,
  FileText, Network, TrendingUp, Users, Calendar,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useReports, useGenerateReport } from "@/hooks/usePoliceData";
import type { Report } from "@/services/policeService";
import { AIReportSummaryPanel } from "@/components/police/AIReportSummaryPanel";

const REPORT_TYPE_ICONS: Record<string, React.ReactNode> = {
  case_summary: <FileText size={14} />,
  fraud_network: <Network size={14} />,
  prediction: <TrendingUp size={14} />,
  officer_performance: <Users size={14} />,
  monthly: <Calendar size={14} />,
};

const STATUS_CFG = {
  ready: { text: "text-green-400", bg: "bg-green-400/10 border-green-400/20", icon: <CheckCircle size={12} /> },
  generating: { text: "text-accent-purple", bg: "bg-accent-purple/10 border-accent-purple/20", icon: <Loader2 size={12} className="animate-spin" /> },
  failed: { text: "text-red-400", bg: "bg-red-400/10 border-red-400/20", icon: <AlertTriangle size={12} /> },
};

// Static fallback
const STATIC_REPORTS: Report[] = [
  { id: "1", title: "Monthly Cybercrime Summary — January 2025", report_type: "monthly", generated_by: "System Auto", generated_at: new Date(Date.now() - 86400000).toISOString(), status: "ready", detail_level: "officer", file_size: 2340000 },
  { id: "2", title: "UPI Fraud Network Analysis — Cluster Alpha", report_type: "fraud_network", generated_by: "Inspector Sharma", generated_at: new Date(Date.now() - 7200000).toISOString(), status: "ready", detail_level: "officer", file_size: 1230000 },
  { id: "3", title: "AI Prediction Report — February Forecast", report_type: "prediction", generated_by: "Gemini AI", generated_at: new Date().toISOString(), status: "generating", detail_level: "admin" },
  { id: "4", title: "Case RS-2024-001234 Summary", report_type: "case_summary", case_id: "1", generated_by: "Inspector Mehta", generated_at: new Date(Date.now() - 3600000).toISOString(), status: "ready", detail_level: "citizen", file_size: 456000 },
  { id: "5", title: "Officer Performance Q4 2024", report_type: "officer_performance", generated_by: "Admin", generated_at: new Date(Date.now() - 172800000).toISOString(), status: "ready", detail_level: "admin", file_size: 890000 },
];

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "—";
  if (bytes > 1000000) return `${(bytes / 1000000).toFixed(1)} MB`;
  return `${(bytes / 1000).toFixed(0)} KB`;
};

// Generate Report Modal
const GenerateModal = ({ onClose }: { onClose: () => void }) => {
  const { mutateAsync: generate, isPending } = useGenerateReport();
  const [form, setForm] = useState({
    report_type: "case_summary" as Report["report_type"],
    detail_level: "officer" as Report["detail_level"],
    case_id: "",
  });
  const [done, setDone] = useState(false);

  const handleGenerate = async () => {
    await generate({ report_type: form.report_type, detail_level: form.detail_level, case_id: form.case_id || undefined });
    setDone(true);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="bg-[#0D1829] border border-white/10 rounded-3xl p-6 max-w-md w-full space-y-4"
        onClick={e => e.stopPropagation()}>
        <h3 className="font-heading font-bold text-white text-lg">Generate New Report</h3>

        {done ? (
          <div className="text-center py-6">
            <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
            <p className="text-white font-semibold">Report queued for generation</p>
            <p className="text-slate-400 text-sm mt-1">You will be notified when ready.</p>
            <button onClick={onClose} className="mt-4 text-accent-cyan text-sm hover:underline">Close</button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Report Type</label>
                <select value={form.report_type} onChange={e => setForm(f => ({ ...f, report_type: e.target.value as Report["report_type"] }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none">
                  {[
                    { value: "case_summary", label: "Case Summary" },
                    { value: "fraud_network", label: "Fraud Network Analysis" },
                    { value: "prediction", label: "AI Prediction Report" },
                    { value: "officer_performance", label: "Officer Performance" },
                    { value: "monthly", label: "Monthly Summary" },
                  ].map(o => <option key={o.value} value={o.value} className="bg-[#081120]">{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Detail Level</label>
                <select value={form.detail_level} onChange={e => setForm(f => ({ ...f, detail_level: e.target.value as Report["detail_level"] }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none">
                  <option value="citizen" className="bg-[#081120]">Citizen (Public)</option>
                  <option value="officer" className="bg-[#081120]">Officer (Internal)</option>
                  <option value="admin" className="bg-[#081120]">Admin (Confidential)</option>
                </select>
              </div>
              {form.report_type === "case_summary" && (
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Case ID (optional)</label>
                  <input value={form.case_id} onChange={e => setForm(f => ({ ...f, case_id: e.target.value }))} placeholder="RS-2024-000001"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm hover:text-white transition-colors">
                Cancel
              </button>
              <button onClick={handleGenerate} disabled={isPending}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-bold py-2.5 rounded-xl text-sm disabled:opacity-60">
                {isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Generate
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

const Reports = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<Report["report_type"] | "">("");
  const [showGenerate, setShowGenerate] = useState(false);
  const { data: reports, isLoading, refetch } = useReports();

  const displayReports = (reports ?? STATIC_REPORTS).filter(r => {
    if (typeFilter && r.report_type !== typeFilter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <DashboardLayout
      title="Reports"
      breadcrumbs={[{ label: "Command Center" }, { label: "Reports" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">Evidence Reports</h1>
          <div className="flex items-center gap-3">
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button onClick={() => setShowGenerate(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-4 py-2.5 rounded-xl text-sm">
              <Plus size={14} /> Generate Report
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reports…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
          </div>
          {["", "case_summary", "fraud_network", "prediction", "officer_performance", "monthly"].map(t => (
            <button key={t} onClick={() => setTypeFilter(t as Report["report_type"] | "")}
              className={`text-xs px-3 py-2 rounded-xl border transition-all whitespace-nowrap ${typeFilter === t ? "border-accent-cyan/30 text-accent-cyan bg-accent-cyan/8" : "border-white/8 text-slate-500 hover:text-slate-300"}`}>
              {t === "" ? "All Types" : t.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>

        {/* Reports list */}
        {isLoading ? (
          <div className="space-y-3">{[0,1,2,3].map(i => <div key={i} className="h-20 glass-panel rounded-2xl animate-pulse border border-white/5" />)}</div>
        ) : displayReports.length === 0 ? (
          <div className="text-center py-16">
            <FileBarChart size={36} className="text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No reports found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayReports.map((r, i) => {
              const scfg = STATUS_CFG[r.status] ?? STATUS_CFG.ready;
              return (
                <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="glass-panel rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-all">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-accent-blue/10 border border-accent-blue/20 text-accent-blue flex-shrink-0">
                      {REPORT_TYPE_ICONS[r.report_type] ?? <FileText size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm mb-1">{r.title}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span>By {r.generated_by}</span>
                        <span>·</span>
                        <span>{new Date(r.generated_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                        <span>·</span>
                        <span className="capitalize">{r.detail_level} level</span>
                        {r.file_size && <span>· {formatFileSize(r.file_size)}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${scfg.bg} ${scfg.text}`}>
                        {scfg.icon} {r.status}
                      </span>
                      {r.status === "ready" && (
                        <>
                          <button className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-colors" aria-label="Preview">
                            <Eye size={13} />
                          </button>
                          <a href={r.file_url ?? "#"} download className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-green-400 transition-colors" aria-label="Download">
                            <Download size={13} />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                  {/* AI Summary Panel */}
                  <AIReportSummaryPanel report={r} />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showGenerate && <GenerateModal onClose={() => setShowGenerate(false)} />}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default Reports;
