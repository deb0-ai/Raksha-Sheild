/**
 * ApprovalWorkflow.tsx — Electronic Report Approval
 */
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ApprovalPanel from "@/components/evidence/ApprovalPanel";

const ApprovalWorkflow = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      title="Approvals"
      breadcrumbs={[{ label: "Forensic Vault" }, { label: "Approval workflow" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to dashboard
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Report Approvals</h1>
          <p className="text-slate-500 text-sm mt-0.5">Approve generated AI reports and register supervisor digital signatures.</p>
        </div>

        <ApprovalPanel />
      </div>
    </DashboardLayout>
  );
};

export default ApprovalWorkflow;
