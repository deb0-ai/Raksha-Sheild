/**
 * AuditLogs.tsx — System Activity Logs
 */
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AuditTable from "@/components/evidence/AuditTable";

const AuditLogs = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      title="Audit Logs"
      breadcrumbs={[{ label: "Forensic Vault" }, { label: "Audit Logs" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to dashboard
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">System Audit Logs</h1>
          <p className="text-slate-500 text-sm mt-0.5">Automated logs recording database updates, admin actions, and sign-offs.</p>
        </div>

        <AuditTable />
      </div>
    </DashboardLayout>
  );
};

export default AuditLogs;
