/**
 * CaseWorkspace.tsx — AI Forensic Case Workspace
 * Advanced digital analysis workspace linking notes, checklist, and flow charts.
 */
import { useParams, useNavigate } from "react-router-dom";
import { FolderIcon, FileText, ArrowLeft, Brain, Shield } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AIReasoningPanel from "@/components/investigation/AIReasoningPanel";
import FinancialFlowChart from "@/components/investigation/FinancialFlowChart";
import InvestigationChecklist from "@/components/investigation/InvestigationChecklist";
import { usePoliceCase } from "@/hooks/usePoliceData";

const CaseWorkspace = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: c, isLoading } = usePoliceCase(id!);

  if (isLoading) {
    return (
      <DashboardLayout title="Loading Workspace…">
        <div className="p-8 text-center text-slate-500">Retrieving case workspace logs…</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Workspace ${c?.case_number}`}
      breadcrumbs={[{ label: "AI Investigation" }, { label: "Cases", path: "/investigation/dashboard" }, { label: c?.case_number ?? "" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Navigation */}
        <button onClick={() => navigate("/investigation/dashboard")} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to dashboard
        </button>

        <div className="flex flex-col lg:flex-row gap-5 items-start justify-between">
          <div className="flex-1">
            <h1 className="font-heading font-bold text-2xl text-white">{c?.title}</h1>
            <p className="text-slate-500 text-sm mt-1">{c?.complaint_type} · Risk Index: {c?.risk_score}</p>
          </div>
        </div>

        {/* Workspace Panels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Main workspace widgets (7/12) */}
          <div className="lg:col-span-7 space-y-5">
            <FinancialFlowChart />
            <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-2 text-xs">
              <h3 className="text-white font-heading font-semibold mb-3 flex items-center gap-1.5">
                <FileText size={13} className="text-accent-cyan" /> Evidentiary Summary
              </h3>
              <p className="text-slate-300 leading-relaxed">{c?.description}</p>
            </div>
          </div>

          {/* Reasoning & checklists (5/12) */}
          <div className="lg:col-span-5 space-y-5">
            <AIReasoningPanel caseId={id!} />
            <InvestigationChecklist />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CaseWorkspace;
