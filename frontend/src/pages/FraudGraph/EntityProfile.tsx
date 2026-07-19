/**
 * EntityProfile.tsx — Detailed Node Profile View
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, ShieldAlert, Key } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import NodeInspector from "@/components/graph/NodeInspector";

const EntityProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const nodeDemo = {
    id: id || "n1",
    label: "+91-98765-43210",
    type: "Phone Number",
    risk_score: 94,
    cases_connected: 14,
  };

  return (
    <DashboardLayout
      title="Entity Profile"
      breadcrumbs={[{ label: "Fraud Graph" }, { label: "Entities" }, { label: nodeDemo.label }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to explorer
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Entity Profile Ledger</h1>
          <p className="text-slate-500 text-sm mt-0.5">Database profile details, connection counts, and risk indices.</p>
        </div>

        <NodeInspector node={nodeDemo} onClose={() => navigate(-1)} />
      </div>
    </DashboardLayout>
  );
};

export default EntityProfile;
