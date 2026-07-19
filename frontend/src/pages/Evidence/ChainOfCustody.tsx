/**
 * ChainOfCustody.tsx — Custody Log detail listings
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ChainTimeline from "@/components/evidence/ChainTimeline";

const ChainOfCustody = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const caseId = id || "c123";

  return (
    <DashboardLayout
      title="Chain of Custody"
      breadcrumbs={[{ label: "Forensic Vault" }, { label: "Custody chain" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to vault
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Chain of Custody Ledger</h1>
          <p className="text-slate-500 text-sm mt-0.5">Chronological system events profiling transfers, modifications, and downloads.</p>
        </div>

        <ChainTimeline caseId={caseId} fileId="f1" />
      </div>
    </DashboardLayout>
  );
};

export default ChainOfCustody;
