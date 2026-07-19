/**
 * Analytics.tsx — Admin Analytics Console
 * HQ intelligence console showing state performance, fraud metrics, and resolution indices.
 */
import { useState } from "react";
import { BarChart3, TrendingUp, Download, PieChart, Users, Building } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";

const METRICS = [
  { category: "UPI Fraud", count: 18452, growth: "+24%", color: "text-accent-cyan" },
  { category: "Digital Arrest", count: 8342, growth: "+156%", color: "text-red-400" },
  { category: "Investment Scam", count: 5890, growth: "+34%", color: "text-orange-400" },
  { category: "Job Fraud", count: 3201, growth: "+12%", color: "text-yellow-400" },
  { category: "Phishing Domains", count: 2536, growth: "-8%", color: "text-green-400" },
];

const STATES = [
  { state: "Maharashtra", active: 324, resolved: 1892, rate: "85.3%" },
  { state: "Delhi", active: 412, resolved: 2102, rate: "83.6%" },
  { state: "Karnataka", active: 211, resolved: 1452, rate: "87.3%" },
  { state: "Uttar Pradesh", active: 521, resolved: 1204, rate: "69.8%" },
  { state: "Tamil Nadu", active: 189, resolved: 1102, rate: "85.3%" },
];

const Analytics = () => {
  return (
    <DashboardLayout
      title="National Analytics"
      breadcrumbs={[{ label: "Command Center" }, { label: "National Analytics" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">HQ Intelligence Analytics</h1>
            <p className="text-slate-500 text-sm mt-0.5">National cybercrime trends, category ratios, and cell efficiency rates.</p>
          </div>
          <button className="flex items-center gap-1 text-slate-400 hover:text-white px-3 py-2 border border-white/10 rounded-xl text-xs font-semibold">
            <Download size={13} /> Export Report
          </button>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Trends */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
            <h3 className="text-white font-heading font-semibold text-xs flex items-center gap-2">
              <PieChart size={14} className="text-accent-cyan" /> Crime Category Volume
            </h3>
            <div className="space-y-3 text-xs">
              {METRICS.map((m, i) => (
                <div key={m.category} className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
                  <span className="text-slate-400 font-medium">{m.category}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{m.count.toLocaleString()}</span>
                    <span className={`font-semibold ${m.growth.startsWith("-") ? "text-green-400" : "text-red-400"}`}>{m.growth}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* State Performance */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
            <h3 className="text-white font-heading font-semibold text-xs flex items-center gap-2">
              <Building size={14} className="text-accent-purple" /> State Performance Indices
            </h3>
            <div className="space-y-3 text-xs">
              {STATES.map((s, i) => (
                <div key={s.state} className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
                  <span className="text-slate-400 font-medium">{s.state}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500">{s.active} active / {s.resolved} res</span>
                    <span className="text-accent-cyan font-bold font-heading">{s.rate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
