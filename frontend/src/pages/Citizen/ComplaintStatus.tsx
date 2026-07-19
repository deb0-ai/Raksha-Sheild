/**
 * ComplaintStatus.tsx — Citizen Portal
 * Track complaint status by entering a Case Number.
 * Shows a live progress stepper.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Shield, CheckCircle, Clock, FileSearch, AlertTriangle, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import apiClient from "@/services/apiClient";
import type { Complaint } from "@/services/citizenService";

const STEPS = [
  { key: "Pending", label: "Complaint Submitted", icon: <Shield size={14} /> },
  { key: "In Progress", label: "Under Review", icon: <Clock size={14} /> },
  { key: "Under Investigation", label: "Investigation Started", icon: <FileSearch size={14} /> },
  { key: "Resolved", label: "Case Resolved", icon: <CheckCircle size={14} /> },
];

const STATUS_ORDER = ["Pending", "In Progress", "Under Investigation", "Resolved"];

const StatusStepper = ({ status }: { status: Complaint["status"] }) => {
  const currentIdx = STATUS_ORDER.indexOf(status);
  return (
    <div className="relative py-6">
      {/* Connector line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-white/5 ml-[15px]" />
      <div
        className="absolute left-4 top-0 w-0.5 bg-gradient-to-b from-accent-cyan to-accent-blue ml-[15px] transition-all duration-1000"
        style={{ height: `${Math.min(100, (currentIdx / (STEPS.length - 1)) * 100)}%` }}
      />

      <div className="space-y-8 relative">
        {STEPS.map((step, i) => {
          const done = currentIdx >= i;
          const active = currentIdx === i;
          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4"
            >
              <motion.div
                animate={{
                  background: done
                    ? active
                      ? "linear-gradient(135deg,#00F0FF,#0066FF)"
                      : "linear-gradient(135deg,#34D399,#10B981)"
                    : "rgba(255,255,255,0.04)",
                  borderColor: done ? (active ? "#00F0FF" : "#34D399") : "rgba(255,255,255,0.1)",
                  scale: active ? 1.15 : 1,
                }}
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 z-10 relative"
                style={{ color: done ? "#081120" : "#475569" }}
              >
                {done && !active ? <CheckCircle size={14} /> : step.icon}
              </motion.div>
              <div>
                <p className={`font-medium text-sm ${done ? "text-white" : "text-slate-600"}`}>
                  {step.label}
                </p>
                {active && (
                  <p className="text-accent-cyan text-xs mt-0.5">Current status</p>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Rejected override */}
        {status === "Rejected" && (
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-8 h-8 rounded-full border-2 border-red-500/40 bg-red-500/10 flex items-center justify-center flex-shrink-0 z-10">
              <AlertTriangle size={14} className="text-red-400" />
            </div>
            <div>
              <p className="font-medium text-sm text-red-400">Complaint Rejected</p>
              <p className="text-red-400/60 text-xs mt-0.5">Contact support for details</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const ComplaintStatus = () => {
  const [caseNumber, setCaseNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Complaint | null>(null);

  const handleSearch = async () => {
    if (!caseNumber.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await apiClient.get<Complaint>(
        `/citizen/complaints/track/${caseNumber.trim().toUpperCase()}`
      );
      setResult(data);
    } catch {
      setError("Case not found. Please check the case number and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Track Complaint"
      breadcrumbs={[{ label: "Home" }, { label: "Complaints" }, { label: "Track Status" }]}
    >
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center mx-auto mb-4">
            <Search size={24} className="text-accent-cyan" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-white mb-2">Track Your Complaint</h1>
          <p className="text-slate-400 text-sm">
            Enter your case number to get real-time status updates
          </p>
        </div>

        {/* Search box */}
        <div className="glass-panel rounded-2xl p-5 border border-white/8">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. RS-2024-001234"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 text-sm font-mono focus:outline-none focus:border-accent-cyan/40 transition-all"
              />
            </div>
            <motion.button
              onClick={handleSearch}
              disabled={!caseNumber.trim() || loading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
              Track
            </motion.button>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-xs mt-3 flex items-center gap-2"
            >
              <AlertTriangle size={12} /> {error}
            </motion.p>
          )}
        </div>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="glass-panel rounded-2xl p-6 border border-white/8 space-y-5"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <code className="text-accent-cyan font-mono text-sm font-bold">{result.case_number}</code>
                  <span className="text-xs text-slate-500">
                    Filed: {new Date(result.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </span>
                </div>
                <p className="text-white font-semibold text-base">{result.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{result.complaint_type} • {result.city}, {result.state}</p>
              </div>

              <div className="h-px bg-white/5" />

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-500">Progress</span>
                  <span className="text-white font-medium">{result.progress_percentage}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-blue"
                    initial={{ width: 0 }}
                    animate={{ width: `${result.progress_percentage}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>

              <StatusStepper status={result.status} />

              {result.assigned_officer && (
                <div className="p-3 bg-white/3 rounded-xl border border-white/5 text-xs text-slate-400 flex items-center gap-2">
                  <Shield size={12} className="text-accent-blue" />
                  Assigned to: <span className="text-white">{result.assigned_officer}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help note */}
        {!result && !loading && (
          <div className="p-4 bg-accent-blue/5 border border-accent-blue/15 rounded-2xl text-xs text-slate-500">
            💡 Your case number was sent to your registered email when you filed the complaint. It follows the format <code className="text-slate-400">RS-YYYY-XXXXXX</code>.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ComplaintStatus;
