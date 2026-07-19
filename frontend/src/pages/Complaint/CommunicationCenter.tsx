/**
 * CommunicationCenter.tsx — Case discussions hub
 */
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CommentPanel from "@/components/complaint/CommentPanel";

const CommunicationCenter = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <DashboardLayout
      title="Communication Hub"
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Discussions" }]}
    >
      <div className="p-5 max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Case Discussions</h1>
          <p className="text-slate-500 text-sm mt-0.5">Secure discussion logs between reporting citizens, assigning officers, and AI insights.</p>
        </div>

        <CommentPanel complaintId={id!} />
      </div>
    </DashboardLayout>
  );
};

export default CommunicationCenter;
