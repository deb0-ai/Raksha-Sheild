/**
 * SystemHealth.tsx — Admin System Diagnostics
 * Deep system utilization stats (CPU, RAM, DB sizes, services).
 */
import { RefreshCw, Server, Activity, ArrowUpRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import SystemHealthCard from "@/components/police/SystemHealthCard";

const SystemHealth = () => {
  return (
    <DashboardLayout
      title="System Diagnostics"
      breadcrumbs={[{ label: "Command Center" }, { label: "System Health" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">System Diagnostics</h1>
          <p className="text-slate-500 text-sm mt-0.5">Real-time resource utilization, database sizes, and service health monitors.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 space-y-4">
            <SystemHealthCard />

            {/* DB sizes */}
            <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-3">
              <h3 className="text-white font-heading font-semibold text-xs">Database Stats</h3>
              {[
                { label: "PostgreSQL Database Size", value: "3.4 GB", count: "38,421 rows" },
                { label: "Neo4j Graph Database Size", value: "1.2 GB", count: "123,452 nodes / relationships" },
                { label: "Redis Keys Cached", value: "14,521", count: "100% cache hit rate" },
              ].map((db, i) => (
                <div key={i} className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0 text-xs">
                  <div>
                    <p className="text-white font-medium">{db.label}</p>
                    <p className="text-slate-500 text-[10px]">{db.count}</p>
                  </div>
                  <span className="text-accent-cyan font-bold font-heading">{db.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Resources */}
          <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity size={14} className="text-accent-purple" />
              <h3 className="text-white font-heading font-semibold text-xs">Resource Utilization</h3>
            </div>
            <div className="space-y-4 text-xs">
              {[
                { label: "CPU Usage (64 Cores)", value: "34%", progress: 34, color: "bg-green-400" },
                { label: "RAM Usage (256 GB)", value: "58%", progress: 58, color: "bg-green-400" },
                { label: "Core Storage (4 TB SSD)", value: "78%", progress: 78, color: "bg-yellow-400" },
                { label: "Swap Space", value: "2%", progress: 2, color: "bg-green-400" },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{item.label}</span>
                    <span className="text-white font-semibold">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.progress}%` }} />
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

export default SystemHealth;
