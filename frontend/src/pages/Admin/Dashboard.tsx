/**
 * Dashboard.tsx — Executive Admin Dashboard
 * Premium cyber administrative center for National Headquarters.
 */
import { RefreshCw, Shield, AlertTriangle, Users, Database, Brain, Activity } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ExecutiveStats from "@/components/admin/ExecutiveStats";
import KPIOverview from "@/components/admin/KPIOverview";
import DepartmentStatistics from "@/components/admin/DepartmentStatistics";
import AuditTimeline from "@/components/admin/AuditTimeline";
import SystemHealthCard from "@/components/police/SystemHealthCard";
import { useAdminDashboardStats } from "@/hooks/useAdminData";

const AdminDashboard = () => {
  const { data: stats, isLoading, refetch } = useAdminDashboardStats();

  return (
    <DashboardLayout
      title="National Intelligence Command"
      breadcrumbs={[{ label: "Command Center" }, { label: "Executive Dashboard" }]}
    >
      <div className="p-5 space-y-5 max-w-screen-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-accent-purple rounded-full animate-pulse" />
              <p className="text-accent-purple text-xs font-semibold">National Command Center Node</p>
            </div>
            <h1 className="font-heading font-bold text-2xl text-white">
              HQ Executive Console
            </h1>
          </div>
          <button
            onClick={() => refetch()}
            className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-purple hover:border-accent-purple/20 transition-all"
            aria-label="Refresh stats"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Large Stats */}
        <ExecutiveStats stats={stats} />

        {/* KPI Grid */}
        <KPIOverview stats={stats} />

        {/* Main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Workload list */}
          <div className="xl:col-span-2 space-y-4">
            <DepartmentStatistics />
            <AuditTimeline />
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <SystemHealthCard />
            <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-accent-purple" />
                <h3 className="text-white font-heading font-semibold text-xs">Platform Resource Usage</h3>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Core CPU", value: "32%", color: "bg-green-400" },
                  { label: "RAM Usage", value: "54%", color: "bg-green-400" },
                  { label: "SSD Storage", value: "18%", color: "bg-green-400" },
                  { label: "Network Bandwidth", value: "7.8 GB/s", valOnly: true },
                ].map((item, i) => (
                  <div key={i} className="text-xs">
                    <div className="flex justify-between text-slate-500 mb-1">
                      <span>{item.label}</span>
                      <span className="text-white font-semibold">{item.value}</span>
                    </div>
                    {item.color && (
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: item.value }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
