/**
 * AISummary.tsx — AI Reasoning explanations page
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AIReasoningPanel from "@/components/investigation/AIReasoningPanel";

const AISummary = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <DashboardLayout
      title="AI Summary"
      breadcrumbs={[{ label: "AI Investigation" }, { label: "Cases" }, { label: "AI Reasonings" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to workspace
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">AI Case Diagnostics</h1>
          <p className="text-slate-500 text-sm mt-0.5">Underpinning model parameters, evidence indicators, and proposed checks directories.</p>
        </div>

        <AIReasoningPanel caseId={id!} />
      </div>
    </DashboardLayout>
  );
};

export default AISummary;
