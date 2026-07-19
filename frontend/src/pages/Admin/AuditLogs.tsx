/**
 * AuditLogs.tsx — Security Audit Trail
 */
import { useState } from "react";
import { Clock, Search, RefreshCw, Download } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AuditTimeline from "@/components/admin/AuditTimeline";
import { useAuditLogs } from "@/hooks/useAdminData";

const AuditLogs = () => {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const { data: logs, isLoading, refetch } = useAuditLogs({ search, module: moduleFilter || undefined });

  return (
    <DashboardLayout
      title="Audit Trail"
      breadcrumbs={[{ label: "Command Center" }, { label: "Audit Logs" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">System Security Audit Logs</h1>
          <div className="flex gap-2">
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 border border-white/10 rounded-xl text-xs text-slate-400 hover:text-white font-semibold">
              <Download size={13} /> Export Logs
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search actions, officers, IP addresses..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
          </div>
          <select value={moduleFilter} onChange={e => setModuleFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-slate-400 text-xs focus:outline-none">
            <option value="" className="bg-[#081120]">All Modules</option>
            {["users", "cases", "system", "auth", "xai"].map(m => <option key={m} value={m} className="bg-[#081120]">{m.toUpperCase()}</option>)}
          </select>
        </div>

        <AuditTimeline logs={logs} />
      </div>
    </DashboardLayout>
  );
};

export default AuditLogs;
