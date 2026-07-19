/**
 * DigitalForensics.tsx — EXIF diagnostics page
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DigitalForensicsCard from "@/components/investigation/DigitalForensicsCard";

const DigitalForensics = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <DashboardLayout
      title="Digital Forensics"
      breadcrumbs={[{ label: "AI Investigation" }, { label: "Cases" }, { label: "Digital Forensics" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to workspace
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Digital Forensics Center</h1>
          <p className="text-slate-500 text-sm mt-0.5">Automated image EXIF parameter analysis, GPS tracking, and integrity hashes.</p>
        </div>

        <DigitalForensicsCard caseId={id!} fileId="f1" />
      </div>
    </DashboardLayout>
  );
};

export default DigitalForensics;
