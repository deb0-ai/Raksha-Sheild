/**
 * CaseNotes.tsx — Internal case notes portal
 */
import { useParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CaseNotesPanel from "../Police/CaseDetails"; // Wait, CaseDetails notes tab? Let's check how notes are loaded.

// We already have CaseNotes loaded in the CaseDetails tabs, but creating an isolated CaseNotes page:
import { getCaseNotes } from "@/services/policeService";
import { useCaseNotes } from "@/hooks/usePoliceData";

const CaseNotes = () => {
  const { id } = useParams<{ id: string }>();
  const { data: notes, isLoading } = useCaseNotes(id!);

  return (
    <DashboardLayout
      title="Internal Notes"
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Internal Notes" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Investigation Case Notes</h1>
          <p className="text-slate-500 text-sm mt-0.5">Internal notes, suspect observation points, and operational details for investigating units.</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [0,1,2].map(i => <div key={i} className="h-16 bg-white/3 rounded-xl animate-pulse" />)
          ) : notes && notes.length > 0 ? (
            notes.map((note) => (
              <div key={note.id} className="glass-panel rounded-xl border border-white/5 p-4">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-semibold text-accent-cyan">{note.officer_name}</span>
                  <span className="text-slate-600">{new Date(note.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">{note.note}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-xs text-center py-6">No internal notes added to this case.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CaseNotes;
