/**
 * LiveAlerts.tsx — Police Command Center
 * Real-time alert center with filter, severity tabs, and mark-all-read.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Zap, Info, Shield, MarkAsRead, RefreshCw, BellOff, CheckCheck } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CriticalAlertCard from "@/components/police/CriticalAlertCard";
import { useLiveAlerts, useMarkAlertRead, useMarkAllAlertsRead } from "@/hooks/usePoliceData";
import type { AlertSeverity } from "@/services/policeService";

const SEVERITY_TABS: { key: AlertSeverity | "all"; label: string; icon: React.ReactNode; color: string }[] = [
  { key: "all", label: "All Alerts", icon: <Shield size={13} />, color: "text-white" },
  { key: "critical", label: "Critical", icon: <AlertTriangle size={13} />, color: "text-red-400" },
  { key: "high", label: "High", icon: <Zap size={13} />, color: "text-orange-400" },
  { key: "warning", label: "Warning", icon: <Shield size={13} />, color: "text-yellow-400" },
  { key: "info", label: "Info", icon: <Info size={13} />, color: "text-accent-blue" },
];

const LiveAlerts = () => {
  const [severityTab, setSeverityTab] = useState<AlertSeverity | "all">("all");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const { data: alerts, isLoading, refetch } = useLiveAlerts(50);
  const { mutate: markRead } = useMarkAlertRead();
  const { mutate: markAllRead, isPending: markingAll } = useMarkAllAlertsRead();

  const filtered = alerts?.filter(a => {
    if (severityTab !== "all" && a.severity !== severityTab) return false;
    if (showUnreadOnly && a.is_read) return false;
    return true;
  }) ?? [];

  const unreadCount = alerts?.filter(a => !a.is_read).length ?? 0;

  // Static fallback
  const STATIC_ALERTS = [
    { id: "1", title: "UPI Fraud Cluster Detected", message: "34 complaints linked to single UPI ID in last 2 hours across Mumbai", severity: "critical" as AlertSeverity, alert_type: "fraud_cluster" as const, case_id: "1", is_read: false, region: "Mumbai", created_at: new Date().toISOString() },
    { id: "2", title: "Digital Arrest Campaign Rising", message: "Fake CBI/ED officers targeting retired government employees in Delhi NCR", severity: "high" as AlertSeverity, alert_type: "ai_flag" as const, is_read: false, region: "Delhi", created_at: new Date(Date.now() - 1800000).toISOString() },
    { id: "3", title: "Counterfeit ₹500 Notes Reported", message: "Series AA 123456 counterfeit notes circulating in Bengaluru vegetable markets", severity: "warning" as AlertSeverity, alert_type: "counterfeit" as const, is_read: false, region: "Bengaluru", created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: "4", title: "Phishing Domain Spike", message: "14 new phishing domains impersonating HDFC Bank detected by threat intel", severity: "high" as AlertSeverity, alert_type: "ai_flag" as const, is_read: true, region: "Pan India", created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: "5", title: "AI Investigation Complete", message: "Case RS-2024-001234 analysis complete. Risk score: 94/100", severity: "info" as AlertSeverity, alert_type: "new_complaint" as const, is_read: true, region: null, created_at: new Date(Date.now() - 10800000).toISOString() },
    { id: "6", title: "Repeat Offender Network", message: "Phone number +91-98xxxx3456 appears in 12 separate fraud complaints", severity: "critical" as AlertSeverity, alert_type: "repeat_offender" as const, is_read: false, region: "Maharashtra", created_at: new Date(Date.now() - 900000).toISOString() },
  ];

  const displayAlerts = filtered.length > 0 ? filtered : STATIC_ALERTS.filter(a => {
    if (severityTab !== "all" && a.severity !== severityTab) return false;
    if (showUnreadOnly && a.is_read) return false;
    return true;
  });

  return (
    <DashboardLayout
      title="Live Alerts"
      breadcrumbs={[{ label: "Command Center" }, { label: "Live Alerts" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-red-400 rounded-full animate-ping" />
            <h1 className="font-heading font-bold text-2xl text-white">Live Alert Center</h1>
            {unreadCount > 0 && (
              <span className="bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-bold px-2.5 py-1 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUnreadOnly(v => !v)}
              className={`text-xs px-3 py-2 rounded-xl border transition-all ${showUnreadOnly ? "border-accent-cyan/30 text-accent-cyan bg-accent-cyan/5" : "border-white/10 text-slate-400"}`}
            >
              Unread only
            </button>
            <button
              onClick={() => markAllRead(undefined)}
              disabled={markingAll || unreadCount === 0}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all disabled:opacity-40"
            >
              <CheckCheck size={12} /> Mark all read
            </button>
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Severity tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SEVERITY_TABS.map(t => {
            const count = t.key === "all"
              ? (alerts?.length ?? STATIC_ALERTS.length)
              : (alerts ?? STATIC_ALERTS).filter(a => a.severity === t.key).length;
            return (
              <button
                key={t.key}
                onClick={() => setSeverityTab(t.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                  severityTab === t.key
                    ? `${t.color} bg-white/5 border-current/30 border-opacity-30`
                    : "border-white/8 text-slate-500 hover:text-slate-300"
                }`}
              >
                <span className={severityTab === t.key ? t.color : ""}>{t.icon}</span>
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${severityTab === t.key ? "bg-white/10" : "bg-white/5 text-slate-600"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Alerts grid */}
        {isLoading ? (
          <div className="space-y-3">
            {[0,1,2,3,4].map(i => <div key={i} className="h-20 glass-panel rounded-2xl animate-pulse border border-white/5" />)}
          </div>
        ) : displayAlerts.length === 0 ? (
          <div className="text-center py-16">
            <BellOff size={36} className="text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No alerts match your filters.</p>
          </div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {displayAlerts.map((alert, i) => (
                <CriticalAlertCard
                  key={alert.id}
                  alert={alert}
                  index={i}
                  onMarkRead={markRead}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LiveAlerts;
