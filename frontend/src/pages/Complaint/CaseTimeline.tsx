/**
 * CaseTimeline.tsx — Case progression history
 */
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import WorkflowTimeline from "@/components/police/WorkflowTimeline";

const CaseTimelinePage = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <DashboardLayout
      title="Investigation Timeline"
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Timeline" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Investigation Progress Timeline</h1>
          <p className="text-slate-500 text-sm mt-0.5">Chronological record of status changes, AI assessments, and officer operations.</p>
        </div>

        <div className="glass-panel rounded-3xl p-6 border border-white/8">
          <WorkflowTimeline currentStage="investigation_started" />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CaseTimelinePage;
