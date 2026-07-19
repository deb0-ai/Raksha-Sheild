/**
 * Dashboard.tsx — Police AI Command Center
 * Palantir-Gotham-style national cyber crime command center.
 */
import { Suspense } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LiveTicker from "@/components/police/LiveTicker";
import AlertBanner from "@/components/police/AlertBanner";
import { PoliceStatCards } from "@/components/police/PoliceStatCards";
import { QuickActionPanel } from "@/components/police/QuickActionPanel";
import { SystemHealthCard } from "@/components/police/SystemHealthCard";
import { AIRecommendationCard } from "@/components/police/AIRecommendationCard";
import { FraudClusterCard } from "@/components/police/FraudClusterCard";
import CriticalAlertCard from "@/components/police/CriticalAlertCard";
import { AIDailyBriefingCard } from "@/components/police/AIDailyBriefingCard";
import { RiskGauge } from "@/components/police/RiskGauge";
import { InvestigationCard } from "@/components/police/InvestigationCard";
import { usePoliceDashboard, useLiveAlerts, usePoliceCases, useMarkAlertRead } from "@/hooks/usePoliceData";
import { motion } from "framer-motion";
import { Shield, RefreshCw, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

// ─── Mini Kanban Preview ──────────────────────────────────────────────────────
const KanbanPreview = () => {
  const { data } = usePoliceCases({ size: 6, status: "Under Investigation" });
  const cases = data?.items ?? [];

  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
          <h3 className="font-heading font-semibold text-white text-sm">Active Investigations</h3>
          <span className="text-xs bg-orange-400/10 border border-orange-400/20 text-orange-400 px-2 py-0.5 rounded-full">
            {data?.total ?? 0}
          </span>
        </div>
        <Link
          to="/dashboard/police/investigation"
          className="text-xs text-accent-cyan hover:underline flex items-center gap-1"
        >
          Board view <ChevronRight size={11} />
        </Link>
      </div>

      {cases.length === 0 ? (
        <div className="p-8 text-center text-slate-500 text-sm">No active investigations</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
          {cases.slice(0, 4).map((c, i) => (
            <InvestigationCard key={c.id} c={c} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Alert Feed ───────────────────────────────────────────────────────────────
const AlertFeed = () => {
  const { data: alerts, isLoading, refetch } = useLiveAlerts(8);
  const { mutate: markRead } = useMarkAlertRead();

  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-400 rounded-full animate-ping" />
          <h3 className="font-heading font-semibold text-white text-sm">Live Alert Feed</h3>
          {alerts && (
            <span className="text-xs bg-red-400/10 border border-red-400/20 text-red-400 px-2 py-0.5 rounded-full">
              {alerts.filter(a => !a.is_read).length} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => refetch()} className="text-slate-600 hover:text-accent-cyan transition-colors">
            <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
          </button>
          <Link to="/dashboard/police/alerts" className="text-xs text-accent-cyan hover:underline flex items-center gap-1">
            All <ChevronRight size={11} />
          </Link>
        </div>
      </div>

      <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
        {isLoading
          ? [0,1,2,3].map(i => <div key={i} className="animate-pulse h-14 bg-white/3 rounded-xl border border-white/5" />)
          : (alerts && alerts.length > 0)
            ? alerts.slice(0, 6).map((alert, i) => (
                <CriticalAlertCard
                  key={alert.id}
                  alert={alert}
                  index={i}
                  onMarkRead={markRead}
                  compact
                />
              ))
            : (
              // Static preview when no API data
              [
                { id: "p1", title: "UPI Fraud Cluster", message: "34 complaints in last 2 hours — Mumbai", severity: "critical" as const, alert_type: "fraud_cluster" as const, is_read: false, created_at: new Date().toISOString() },
                { id: "p2", title: "Digital Arrest Wave", message: "CBI impersonation calls increasing", severity: "high" as const, alert_type: "ai_flag" as const, is_read: false, created_at: new Date(Date.now() - 1800000).toISOString() },
                { id: "p3", title: "Counterfeit Currency", message: "₹500 notes in Bengaluru markets", severity: "warning" as const, alert_type: "counterfeit" as const, is_read: true, created_at: new Date(Date.now() - 3600000).toISOString() },
              ].map((alert, i) => (
                <CriticalAlertCard key={alert.id} alert={alert} index={i} compact />
              ))
            )
        }
      </div>
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const PoliceDashboard = () => {
  const { data: stats, isLoading: statsLoading, refetch } = usePoliceDashboard();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#060D1A]">
      {/* Live ticker */}
      <LiveTicker />
      {/* Critical alert banner */}
      <AlertBanner />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <DashboardLayout
          title="Cyber Command Center"
          breadcrumbs={[{ label: "Command Center" }, { label: "Dashboard" }]}
        >
          <div className="p-5 space-y-5 max-w-screen-2xl mx-auto">
            {/* Header bar */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <p className="text-green-400 text-xs font-semibold">All Systems Operational</p>
                </div>
                <h1 className="font-heading font-bold text-2xl text-white">
                  National Cybercrime Command Center
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-slate-500 text-xs">Last Updated</p>
                  <p className="text-white text-xs">{new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>
                </div>
                <button
                  onClick={() => refetch()}
                  className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan hover:border-accent-cyan/20 transition-all"
                  aria-label="Refresh"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            {/* Stats row */}
            <PoliceStatCards stats={stats} loading={statsLoading} />

            {/* Main grid: 3 columns */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {/* Left column (3/12) */}
              <div className="xl:col-span-3 space-y-4">
                {/* Risk Gauge */}
                <div className="glass-panel rounded-2xl border border-white/5 p-5">
                  <RiskGauge value={stats?.critical_cases ? Math.min(95, (stats.critical_cases / Math.max(1, stats.total_complaints)) * 1000) : 68} />
                </div>
                <AlertFeed />
              </div>

              {/* Center column (5/12) */}
              <div className="xl:col-span-5 space-y-4">
                <KanbanPreview />
                <AIDailyBriefingCard />
                <AIRecommendationCard />
              </div>

              {/* Right column (4/12) */}
              <div className="xl:col-span-4 space-y-4">
                <QuickActionPanel />
                <FraudClusterCard />
                <SystemHealthCard />
              </div>
            </div>
          </div>
        </DashboardLayout>
      </div>
    </div>
  );
};

export default PoliceDashboard;
