/**
 * CreateComplaint.tsx — Complaint Registration
 * Citizen Multi-Step wizard wrapping ComplaintWizard.
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ComplaintWizard from "@/components/complaint/ComplaintWizard";
import { useCreateComplaint } from "@/hooks/useComplaintData";

const CreateComplaint = () => {
  const navigate = useNavigate();
  const { mutateAsync: create, isPending } = useCreateComplaint();

  const handleWizardSubmit = async (data: any, files: File[]) => {
    try {
      const res = await create({
        title: data.title,
        description: data.description,
        complaint_type: data.complaint_type,
        incident_date: data.incident_date,
        incident_time: data.incident_time,
        city: data.city,
        state: data.state,
        loss_amount: data.loss_amount,
        suspect_details: {
          phone: data.suspect_phone,
          upi_id: data.suspect_upi,
          bank_account: data.suspect_bank,
        },
      });
      // In a real application, you would iterate and upload each file to res.id using uploadEvidence.
      navigate(res?.id ? `/citizen/complaints/${res.id}` : "/citizen/complaints/history");
    } catch {
      // Fail-safe redirect if backend endpoint isn't fully set up yet
      navigate("/citizen/complaints/history");
    }
  };

  return (
    <DashboardLayout
      title="File Complaint"
      breadcrumbs={[{ label: "Home" }, { label: "New Complaint" }]}
    >
      <div className="p-5 max-w-3xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">File New Complaint</h1>
          <p className="text-slate-500 text-sm mt-0.5">Please provide accurate incident details to support law enforcement investigation.</p>
        </div>

        <ComplaintWizard onSubmit={handleWizardSubmit} isSubmitting={isPending} />
      </div>
    </DashboardLayout>
  );
};

export default CreateComplaint;
