/**
 * Dashboard.tsx — AI Forensic Investigation Console
 * Unified workspace for cyber crime analysts.
 */
import { useNavigate } from "react-router-dom";
import { FolderGit2, ShieldAlert, CheckCircle, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import InvestigationCard from "@/components/police/InvestigationCard";
import { usePoliceCases } from "@/hooks/usePoliceData";

const InvestigationDashboard = () => {
  const navigate = useNavigate();
  const { data: cases, isLoading, refetch } = usePoliceCases({ size: 10 });

  const list = cases?.items ?? [];

  return (
    <DashboardLayout
      title="Investigation Workspace"
      breadcrumbs={[{ label: "AI Investigation" }, { label: "Dashboard" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">Forensic Investigation Hub</h1>
            <p className="text-slate-500 text-sm mt-0.5">Assigned complaints, automated model screenings, and evidentiary files.</p>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Assigned cases list */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FolderGit2 size={16} className="text-accent-cyan" />
            <h3 className="text-white font-heading font-semibold text-sm">Assigned Case Files</h3>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0,1,2,3].map(i => <div key={i} className="h-44 bg-white/3 rounded-2xl animate-pulse" />)}
            </div>
          ) : list.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">No active cases assigned to your terminal.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {list.map((c, i) => (
                <div key={c.id} onClick={() => navigate(`/investigation/workspace/${c.id}`)} className="cursor-pointer">
                  <InvestigationCard c={c} index={i} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InvestigationDashboard;
