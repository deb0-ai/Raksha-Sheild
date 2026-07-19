/**
 * OfficerPerformance.tsx — Police Command Center
 * Officer leaderboard, performance stats, and case analytics.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, TrendingUp, Award, Clock, Target, RefreshCw, Search, ChevronRight, BarChart2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { OfficerCard } from "@/components/police/OfficerCard";
import { useAllOfficers } from "@/hooks/usePoliceData";
import type { Officer } from "@/services/policeService";

// Static officers
const STATIC_OFFICERS: Officer[] = [
  { id: "1", name: "Inspector Raj Sharma", badge_number: "DL-4521", rank: "Inspector", department: "Cyber Crime Unit", email: "raj.sharma@police.gov.in", phone: "+91-98765-43210", status: "active", active_cases: 12, resolved_cases: 87, avg_resolution_days: 4.2, efficiency_score: 94, ai_accuracy: 91, joined_at: "2018-03-12T00:00:00Z", last_active: new Date().toISOString(), specialization: ["UPI Fraud", "Digital Arrest"] },
  { id: "2", name: "Sub-Inspector Priya Mehta", badge_number: "MH-2891", rank: "Sub-Inspector", department: "Fraud Investigation Cell", email: "priya.mehta@police.gov.in", phone: "+91-87654-32109", status: "active", active_cases: 9, resolved_cases: 64, avg_resolution_days: 5.8, efficiency_score: 88, ai_accuracy: 87, joined_at: "2020-07-22T00:00:00Z", last_active: new Date().toISOString(), specialization: ["Investment Fraud", "Phishing"] },
  { id: "3", name: "Inspector Arvind Kumar", badge_number: "UP-1134", rank: "Inspector", department: "Cyber Crime Unit", email: "arvind.kumar@police.gov.in", phone: "+91-76543-21098", status: "active", active_cases: 15, resolved_cases: 102, avg_resolution_days: 3.9, efficiency_score: 97, ai_accuracy: 95, joined_at: "2016-01-05T00:00:00Z", last_active: new Date().toISOString(), specialization: ["Counterfeit", "Banking Fraud"] },
  { id: "4", name: "Assistant SI Deepa Nair", badge_number: "KA-3045", rank: "Assistant SI", department: "Digital Forensics", email: "deepa.nair@police.gov.in", phone: "+91-65432-10987", status: "active", active_cases: 7, resolved_cases: 45, avg_resolution_days: 6.1, efficiency_score: 81, ai_accuracy: 83, joined_at: "2021-11-30T00:00:00Z", last_active: new Date(Date.now() - 3600000).toISOString(), specialization: ["Social Media", "OTP Fraud"] },
  { id: "5", name: "Inspector Suresh Pillai", badge_number: "TN-0892", rank: "Inspector", department: "Cyber Crime Unit", email: "suresh.pillai@police.gov.in", phone: "+91-54321-09876", status: "on_leave", active_cases: 0, resolved_cases: 78, avg_resolution_days: 4.7, efficiency_score: 85, joined_at: "2019-05-14T00:00:00Z", last_active: new Date(Date.now() - 86400000).toISOString() },
];

// Performance bar
const MetricBar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
      <motion.div className="h-full rounded-full" style={{ background: color }}
        initial={{ width: 0 }} animate={{ width: `${(value / max) * 100}%` }} transition={{ duration: 0.8 }} />
    </div>
    <span className="text-white text-xs w-10 text-right font-semibold">{value}</span>
  </div>
);

// Officer detail panel
const OfficerDetailPanel = ({ officer }: { officer: Officer }) => (
  <div className="space-y-4">
    <div className="glass-panel rounded-2xl p-5 border border-white/5">
      <div className="flex items-center gap-4 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-blue/30 to-accent-purple/20 border border-white/10 flex items-center justify-center font-heading font-bold text-xl text-white">
          {officer.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
        </div>
        <div>
          <p className="text-white font-bold text-base">{officer.name}</p>
          <p className="text-slate-400 text-sm">{officer.rank} · {officer.department}</p>
          <p className="text-slate-500 text-xs">{officer.badge_number}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: "Efficiency", value: officer.efficiency_score, unit: "/100", color: "text-accent-cyan" },
          { label: "AI Accuracy", value: officer.ai_accuracy ?? 0, unit: "%", color: "text-accent-purple" },
          { label: "Active Cases", value: officer.active_cases, unit: "", color: "text-yellow-400" },
          { label: "Resolved", value: officer.resolved_cases, unit: "", color: "text-green-400" },
        ].map(m => (
          <div key={m.label} className="bg-white/3 rounded-xl border border-white/5 p-3 text-center">
            <p className={`font-heading font-bold text-xl ${m.color}`}>{m.value}{m.unit}</p>
            <p className="text-slate-500 text-xs mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500">Efficiency Score</span>
            <span className={`font-semibold ${officer.efficiency_score >= 90 ? "text-green-400" : officer.efficiency_score >= 75 ? "text-yellow-400" : "text-red-400"}`}>{officer.efficiency_score}/100</span>
          </div>
          <MetricBar value={officer.efficiency_score} max={100} color={officer.efficiency_score >= 90 ? "#34D399" : officer.efficiency_score >= 75 ? "#EAB308" : "#EF4444"} />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500">Avg Resolution</span>
            <span className="text-white font-semibold">{officer.avg_resolution_days} days</span>
          </div>
          <MetricBar value={10 - officer.avg_resolution_days} max={10} color="#00F0FF" />
        </div>
      </div>

      {officer.specialization && officer.specialization.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {officer.specialization.map(s => (
            <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue">{s}</span>
          ))}
        </div>
      )}
    </div>
  </div>
);

const OfficerPerformance = () => {
  const [search, setSearch] = useState("");
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);
  const { data: officers, isLoading, refetch } = useAllOfficers();

  const displayOfficers = (officers ?? STATIC_OFFICERS)
    .filter(o => !search || o.name.toLowerCase().includes(search.toLowerCase()) || o.department.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.efficiency_score - a.efficiency_score);

  const avgEfficiency = displayOfficers.reduce((sum, o) => sum + o.efficiency_score, 0) / (displayOfficers.length || 1);
  const totalActive = displayOfficers.reduce((sum, o) => sum + o.active_cases, 0);
  const totalResolved = displayOfficers.reduce((sum, o) => sum + o.resolved_cases, 0);

  return (
    <DashboardLayout
      title="Officer Analytics"
      breadcrumbs={[{ label: "Command Center" }, { label: "Officer Analytics" }]}
    >
      <div className="p-5 max-w-screen-xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">Officer Performance</h1>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Unit stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Officers", value: displayOfficers.length, icon: <Users size={16} />, color: "text-accent-cyan" },
            { label: "Avg Efficiency", value: `${avgEfficiency.toFixed(1)}%`, icon: <TrendingUp size={16} />, color: "text-green-400" },
            { label: "Total Active Cases", value: totalActive, icon: <Target size={16} />, color: "text-orange-400" },
            { label: "Total Resolved", value: totalResolved, icon: <Award size={16} />, color: "text-accent-purple" },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="glass-panel rounded-2xl p-4 border border-white/5">
              <div className={`mb-2 ${s.color}`}>{s.icon}</div>
              <p className={`font-heading font-bold text-2xl ${s.color}`}>{typeof s.value === "number" ? s.value.toLocaleString() : s.value}</p>
              <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search officers or department…"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
        </div>

        {/* 2-column: leaderboard + detail */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Leaderboard */}
          <div className="space-y-3">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Leaderboard (by efficiency)</p>
            {isLoading ? (
              [...Array(4)].map((_, i) => <div key={i} className="h-24 glass-panel rounded-2xl animate-pulse border border-white/5" />)
            ) : (
              displayOfficers.map((o, i) => (
                <OfficerCard key={o.id} officer={o} rank={i + 1} index={i} onClick={() => setSelectedOfficer(o)} />
              ))
            )}
          </div>

          {/* Detail panel */}
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Officer Detail</p>
            <AnimatePresence mode="wait">
              {selectedOfficer ? (
                <motion.div key={selectedOfficer.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <OfficerDetailPanel officer={selectedOfficer} />
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-64 glass-panel rounded-2xl border border-white/5">
                  <Users size={32} className="text-slate-600 mb-3" />
                  <p className="text-slate-500 text-sm">Select an officer to view details</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OfficerPerformance;
