/**
 * RelatedCases.tsx — Similar Cases indices
 */
import { useParams, useNavigate } from "react-router-dom";
import { FolderGit2, ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useRelatedCasesList } from "@/hooks/useInvestigationData";

const RelatedCases = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: list, isLoading } = useRelatedCasesList(id!);

  const FALLBACK_LIST = [
    { id: "rc1", case_number: "RS-2024-001198", similarity_percentage: 87, matching_indicators: ["UPI ID: cbi-arrest@sbi", "MO: Digital Arrest"] },
    { id: "rc2", case_number: "RS-2024-001156", similarity_percentage: 72, matching_indicators: ["Phone: +91-98765-43210"] },
  ];

  const items = list ?? FALLBACK_LIST;

  return (
    <DashboardLayout
      title="Related Cases"
      breadcrumbs={[{ label: "AI Investigation" }, { label: "Cases" }, { label: "Related Cases" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to workspace
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Cross-Referenced Cases</h1>
          <p className="text-slate-500 text-sm mt-0.5">Scanned entities matching matching phone lists, suspect wallets, or scam methodology cards.</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [0,1].map(i => <div key={i} className="h-20 bg-white/3 rounded-2xl animate-pulse" />)
          ) : (
            items.map((c) => (
              <div key={c.id} className="glass-panel rounded-2xl border border-white/5 p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <FolderGit2 size={13} className="text-accent-cyan" />
                    <code className="text-accent-cyan font-mono text-xs font-bold">{c.case_number}</code>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {c.matching_indicators.map((ind, i) => (
                      <span key={i} className="text-[9px] px-2 py-0.5 rounded bg-white/5 text-slate-400 font-mono">{ind}</span>
                    ))}
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-white font-bold text-sm">{c.similarity_percentage}%</p>
                  <p className="text-slate-600 text-[10px]">Similarity</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RelatedCases;
