/**
 * EvidenceVault.tsx — Interactive evidence files drawer and metadata inspector
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, FolderSearch } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EvidenceIntegrityCard from "@/components/evidence/EvidenceIntegrityCard";
import ChainTimeline from "@/components/evidence/ChainTimeline";
import { useEvidenceVaultQuery } from "@/hooks/useEvidenceVaultData";
import EvidenceCenter from "../Complaint/EvidenceCenter";

const EvidenceVault = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const caseId = id || "c123";

  return (
    <DashboardLayout
      title="Evidence Vault"
      breadcrumbs={[{ label: "Forensic Vault" }, { label: "Evidence Catalog" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row gap-5 items-start justify-between">
          <div className="flex-1">
            <h1 className="font-heading font-bold text-2xl text-white">Digital Evidence Repository</h1>
            <p className="text-slate-500 text-sm mt-1">Browse, download, verify SHA-256 check files, and review chain timeline metrics.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Catalog (7/12) */}
          <div className="lg:col-span-7">
            <EvidenceCenter />
          </div>

          {/* Meta & custody (5/12) */}
          <div className="lg:col-span-5 space-y-5">
            <EvidenceIntegrityCard />
            <ChainTimeline caseId={caseId} fileId="f1" />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EvidenceVault;
