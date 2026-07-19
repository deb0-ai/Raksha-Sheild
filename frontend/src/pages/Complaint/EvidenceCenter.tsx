/**
 * EvidenceCenter.tsx — Case Evidence attachments console
 */
import { useParams } from "react-router-dom";
import { Shield, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EvidenceUploader from "@/components/complaint/EvidenceUploader";
import AttachmentGallery from "@/components/complaint/AttachmentGallery";
import { useComplaintEvidence, useUploadEvidence } from "@/hooks/useComplaintData";

const EvidenceCenter = () => {
  const { id } = useParams<{ id: string }>();
  const { data: files, isLoading, refetch } = useComplaintEvidence(id!);
  const { mutateAsync: upload } = useUploadEvidence();

  const handleUpload = async (selectedFiles: File[]) => {
    for (const file of selectedFiles) {
      await upload({ id: id!, file });
    }
  };

  return (
    <DashboardLayout
      title="Evidence Center"
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Evidence Center" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-accent-cyan" />
            <h1 className="font-heading font-bold text-2xl text-white">Digital Evidence Repository</h1>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Upload New Artifact</p>
            <EvidenceUploader onFilesSelected={handleUpload} />
          </div>

          <div className="space-y-4">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Repository Gallery</p>
            <AttachmentGallery evidence={files} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EvidenceCenter;
